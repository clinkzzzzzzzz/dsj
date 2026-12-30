import { fail } from "./diagnostics.js";
import {
  fields,
  readInputs,
  readMark,
  resolve,
  scalar,
  unit,
  type Input,
  type Mark,
} from "./model.js";
import { admit, type Work } from "./work.js";

export interface Document {
  readonly inputs: readonly Input[];
  readonly mark: Mark;
  readonly rotation: {
    readonly target: string;
    readonly initial: number;
    readonly initialUnit: "deg";
    readonly input: string;
    readonly gain: number;
    readonly gainUnit: "deg/s/rpm";
  };
}

export function checkDocument(value: unknown): Document {
  const doc = fields(value, "document", ["inputs", "mark", "rotation"]);
  const inputs = readInputs(doc.inputs);
  const mark = readMark(doc.mark);
  const rule = fields(doc.rotation, "rotation", [
    "target",
    "initial",
    "initialUnit",
    "input",
    "gain",
    "gainUnit",
  ]);
  const rotation = Object.freeze({
    ...resolve(rule.target, rule.input, "rotation", mark, inputs),
    initial: scalar(rule.initial, "rotation.initial"),
    initialUnit: unit(rule.initialUnit, "deg", "rotation.initialUnit"),
    gain: scalar(rule.gain, "rotation.gain"),
    gainUnit: unit(rule.gainUnit, "deg/s/rpm", "rotation.gainUnit"),
  });
  return Object.freeze({ inputs, mark, rotation });
}

export type RotationEdit =
  | { readonly field: "gain" | "initial"; readonly value: number }
  | { readonly field: "input"; readonly value: string };

export function editRotation(document: Document, edit: RotationEdit): Document {
  const doc = checkDocument(document);
  if (edit.field !== "initial" && edit.field !== "input" && edit.field !== "gain") {
    fail("EDIT", "rotation", "Only initial angle, gain and input can be patched.");
  }
  return checkDocument({ ...doc, rotation: { ...doc.rotation, [edit.field]: edit.value } });
}

export function prepare(document: Document): Work {
  const { inputs, mark, rotation } = checkDocument(document);
  return admit({
    version: 1,
    inputs,
    mark,
    programs: [
      {
        op: "integrate-rpm",
        target: rotation.target,
        input: rotation.input,
        initialDegrees: rotation.initial,
        degreesPerSecondPerRpm: rotation.gain,
      },
    ],
  });
}
