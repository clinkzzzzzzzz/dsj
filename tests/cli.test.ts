import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  cli,
  cliFailure,
  delivery,
  document,
  execute,
  file,
  text,
  trace,
  traceFile,
  workFile,
} from "./support.js";
import type { Frame } from "@dsj/kit/runtime";

test("file handoff from the SDK through CLI checking, preparation and headless replay", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "dsj-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const project = join(dir, "fresh.dsj");
  const work = join(dir, "delivery.work.json");
  writeFileSync(project, execute("build/examples/create.js"));
  assert.deepEqual(cli("check", project), { file: project, valid: true });
  const inspected = cli("inspect", project);
  assert.deepEqual(inspected.document, document);
  assert.equal(inspected.locations["rotation.input"].file, project);
  cli("build", project, work);
  assert.equal(readFileSync(work, "utf8"), readFileSync(workFile, "utf8"));
  rmSync(project);
  assert.deepEqual(cli("verify", work), delivery());
  const same = join(dir, "source.work.json");
  writeFileSync(same, text);
  assert.match(cliFailure("build", same, same), /OUTPUT/);
  assert.equal(readFileSync(same, "utf8"), text);
  assert.deepEqual(
    cli("run", work, traceFile).map((f: Frame) => f.degrees),
    [0, 60, 60, 30],
  );
  writeFileSync(project, execute("build/examples/revise.js", file));
  cli("build", project, work);
  assert.deepEqual(
    cli("run", work, traceFile).map((f: Frame) => [f.input, f.degrees]),
    [
      ["reserve", 0],
      ["reserve", 30],
      ["reserve", 90],
      ["reserve", 60],
    ],
  );
});

test("the CLI fails clearly and a failed build leaves the previous artifact intact", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "dsj-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const project = join(dir, "wrong.dsj");
  const work = join(dir, "output.work.json");
  const samples = join(dir, "incomplete.json");
  writeFileSync(project, text.replace("shaft: rpm", "shaft: Hz"));
  cli("build", file, work);
  assert.match(cliFailure("check", project), /wrong\.dsj:1:14 \[UNIT\].*rpm.*Hz/);
  const { source, code, path } = JSON.parse(cliFailure("build", project, work, "--json"));
  assert.equal(code, "UNIT");
  assert.equal(path, "inputs[0].unit");
  assert.equal(source.file, project);
  assert.deepEqual(source.end, { line: 1, column: 16, offset: 15 });
  assert.deepEqual(cli("verify", work), delivery());
  const incomplete = structuredClone(trace);
  delete incomplete.samples[1].values.shaft;
  writeFileSync(samples, JSON.stringify(incomplete));
  assert.match(cliFailure("run", work, samples), /samples\[1\].values.shaft \[MISSING_INPUT\]/);
  writeFileSync(work, JSON.stringify({ ...delivery(), programs: [] }));
  assert.match(cliFailure("verify", work), /PROGRAM_COUNT.*rotor/);
  assert.match(cliFailure("run", work, traceFile), /PROGRAM_COUNT/);
  writeFileSync(work, "{");
  assert.match(cliFailure("verify", work), /\[JSON\]/);
  writeFileSync(work, '{"version":1,"version":1}');
  assert.match(cliFailure("verify", work), /DUPLICATE_KEY/);
  assert.match(cliFailure("verify", work + "-absent"), /\[IO\]/);
  assert.match(cliFailure("unrecognized"), /USAGE/);
});
