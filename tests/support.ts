import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { DsjError, type Document } from "@dsj/kit";

export const document: Document = {
  inputs: [
    { name: "shaft", unit: "rpm" },
    { name: "reserve", unit: "rpm" },
  ],
  mark: { name: "rotor", pivot: { x: 200, y: 200 }, tip: { x: 200, y: 78 }, width: 14 },
  rotation: {
    target: "rotor",
    initial: 0,
    initialUnit: "deg",
    input: "shaft",
    gain: 0.1,
    gainUnit: "deg/s/rpm",
  },
};
export const file = "examples/rotor.dsj";
export const text = readFileSync(file, "utf8");
export const workFile = "build/site/mark.work.json";
export const traceFile = "examples/trace.json";
export const trace = JSON.parse(readFileSync(traceFile, "utf8"));
export function delivery() {
  return JSON.parse(readFileSync(workFile, "utf8"));
}

export function rejects(code: string, action: () => unknown, path?: string) {
  assert.throws(action, (error: unknown) => {
    assert(error instanceof DsjError);
    assert.equal(error.diagnostic.code, code);
    if (path) assert.equal(error.diagnostic.path, path);
    return true;
  });
}

export function execute(...args: string[]) {
  return execFileSync(process.execPath, args, { encoding: "utf8" });
}

export function cli(...args: string[]) {
  return JSON.parse(execute("packages/dsj/bin/dsj.js", ...args));
}

export function cliFailure(...args: string[]) {
  const result = spawnSync(process.execPath, ["packages/dsj/bin/dsj.js", ...args], {
    encoding: "utf8",
  });
  assert.equal(result.status, 1);
  assert.equal(result.stdout, "");
  return result.stderr.trim();
}
