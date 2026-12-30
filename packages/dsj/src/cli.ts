import { readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { randomUUID } from "node:crypto";
import { DsjError, openProject, prepare } from "./sdk.js";
import { fail } from "./diagnostics.js";
import { admit, decodeJson, replay } from "./runtime.js";

const usage = `dsj check   PROJECT.dsj
dsj inspect PROJECT.dsj
dsj build   PROJECT.dsj OUTPUT.work.json
dsj verify  WORK.json
dsj run     WORK.json TRACE.json

Outputs JSON. Add --json for machine-readable errors on stderr.`;

function readJson(file: string): unknown {
  return decodeJson(readFileSync(file, "utf8"), file);
}

function writeWork(file: string, work: unknown) {
  if (!file.endsWith(".work.json")) fail("OUTPUT", file, "Choose a .work.json delivery path.");
  const stage = join(dirname(file), `.${basename(file)}.${randomUUID()}`);
  try {
    writeFileSync(stage, JSON.stringify(work, null, 2) + "\n", { flag: "wx" });
    renameSync(stage, file);
  } finally {
    rmSync(stage, { force: true });
  }
}

function run(args: string[]) {
  const [command, file, other] = args;
  if (file && args.length === 2) {
    if (command === "verify") return admit(readJson(file));
    if (command === "check" || command === "inspect") {
      const { document, locations } = openProject({ file, text: readFileSync(file, "utf8") });
      return command === "check" ? { file, valid: true } : { document, locations };
    }
  }
  if (file && other && args.length === 3) {
    if (command === "run") return replay(readJson(file), readJson(other)).frames;
    if (command === "build") {
      const project = openProject({ file, text: readFileSync(file, "utf8") });
      const work = prepare(project.document);
      const source = statSync(file);
      const output = statSync(other, { throwIfNoEntry: false });
      if (output && output.dev === source.dev && output.ino === source.ino) {
        fail("OUTPUT", other, "Choose a delivery path separate from the editable project.");
      }
      writeWork(other, work);
      return { file: other, version: work.version, entry: work.mark.name };
    }
  }
  fail("USAGE", "cli", usage);
}

const args = process.argv.slice(2);
try {
  if (args.length === 0 || args.includes("--help")) console.log(usage);
  else console.log(JSON.stringify(run(args.filter((arg) => arg !== "--json")), null, 2));
} catch (error) {
  const diagnostic =
    error instanceof DsjError
      ? error.diagnostic
      : { code: "IO", message: String(error), path: "cli" };
  const { source, path, message, code } = diagnostic;
  const where = source ? `${source.file}:${source.start.line}:${source.start.column}` : path;
  console.error(
    args.includes("--json") ? JSON.stringify(diagnostic) : `${where} [${code}] ${message}`,
  );
  process.exitCode = 1;
}
