import { fail } from "./diagnostics.js";
import { fields, readInputs, readMark, resolve, scalar, type Input, type Mark } from "./model.js";

export interface RotationProgram {
  readonly op: "integrate-rpm";
  readonly target: string;
  readonly input: string;
  readonly initialDegrees: number;
  readonly degreesPerSecondPerRpm: number;
}

export interface Work {
  readonly version: 1;
  readonly inputs: readonly Input[];
  readonly mark: Mark;
  readonly programs: readonly [RotationProgram];
}

// Work 1 has exactly one drawable entry. Its rotation is mandatory and exclusive.
export function admit(value: unknown): Work {
  const work = fields(value, "work", ["version", "inputs", "mark", "programs"]);
  if (work.version !== 1)
    fail("WORK_VERSION", "version", "This Runtime only supports Work version 1.");
  const inputs = readInputs(work.inputs);
  const mark = readMark(work.mark);
  if (!Array.isArray(work.programs) || work.programs.length !== 1) {
    fail("PROGRAM_COUNT", "programs", `Expected exactly one rotation program for '${mark.name}'.`);
  }
  const path = "programs[0]";
  const program = fields(work.programs[0], path, [
    "op",
    "target",
    "input",
    "initialDegrees",
    "degreesPerSecondPerRpm",
  ]);
  if (program.op !== "integrate-rpm")
    fail("OPERATION", path + ".op", "Only the 'integrate-rpm' operation is installed.");
  const rotation: RotationProgram = Object.freeze({
    op: program.op,
    ...resolve(program.target, program.input, path, mark, inputs),
    initialDegrees: scalar(program.initialDegrees, path + ".initialDegrees"),
    degreesPerSecondPerRpm: scalar(
      program.degreesPerSecondPerRpm,
      path + ".degreesPerSecondPerRpm",
    ),
  });
  return Object.freeze({ version: 1, inputs, mark, programs: Object.freeze([rotation] as const) });
}
