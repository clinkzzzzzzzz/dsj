import { fail } from "./diagnostics.js";

export interface Input {
  readonly name: string;
  readonly unit: "rpm";
}

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Mark {
  readonly name: string;
  readonly pivot: Point;
  readonly tip: Point;
  readonly width: number;
}

// Decode external data into fresh values. Never retain a caller's object as checked state.
export function record(value: unknown, path: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    fail("EXPECTED_RECORD", path, "Expected an object.");
  }
  return value as Record<string, unknown>;
}

export function fields(value: unknown, path: string, keys: readonly string[]) {
  const obj = record(value, path);
  for (const key of keys) {
    if (!Object.hasOwn(obj, key))
      fail("MISSING_FIELD", `${path}.${key}`, `Missing required field '${key}'.`);
  }
  for (const key of Object.keys(obj)) {
    if (!keys.includes(key)) fail("UNKNOWN_FIELD", `${path}.${key}`, `Unexpected field '${key}'.`);
  }
  return obj;
}

export function identifier(value: unknown, path: string) {
  if (typeof value !== "string" || !/^[a-zA-Z_][a-zA-Z_0-9]{0,63}$/.test(value)) {
    fail(
      "NAME",
      path,
      "Expected an identifier of 1–64 letters, digits or underscores, beginning with a letter or underscore.",
    );
  }
  return value;
}

export function unit<U extends string>(value: unknown, expected: U, path: string): U {
  if (value !== expected) {
    fail(
      "UNIT",
      path,
      `Expected '${expected}', received ${JSON.stringify(value)}. No implicit conversion is available.`,
    );
  }
  return expected;
}

const decimal = /^-?\d+(?:\.\d{1,6})?$/;

export function checkDecimal(spelling: string, path: string) {
  if (!decimal.test(spelling))
    fail("PRECISION", path, "Use decimal notation with at most six decimal places.");
}

export function scalar(value: unknown, path: string) {
  if (typeof value !== "number" || Math.abs(value) > 1_000_000 || !decimal.test(String(value))) {
    fail(
      "NUMBER",
      path,
      "Expected a finite number within ±1000000 with at most six decimal places.",
    );
  }
  return value === 0 ? 0 : value;
}

export function readInputs(value: unknown): readonly Input[] {
  if (!Array.isArray(value) || value.length < 1 || value.length > 64) {
    fail("INPUTS", "inputs", "Declare between 1 and 64 speed inputs.");
  }
  const names = new Set<string>();
  return Object.freeze(
    Array.from(value, (item, index) => {
      const path = `inputs[${index}]`;
      const obj = fields(item, path, ["name", "unit"]);
      const name = identifier(obj.name, `${path}.name`);
      if (names.has(name))
        fail("DUPLICATE_INPUT", `${path}.name`, `Input '${name}' is already declared.`);
      names.add(name);
      return Object.freeze({ name, unit: unit(obj.unit, "rpm", `${path}.unit`) });
    }),
  );
}

function readPoint(value: unknown, path: string): Point {
  const point = fields(value, path, ["x", "y"]);
  return Object.freeze({ x: scalar(point.x, `${path}.x`), y: scalar(point.y, `${path}.y`) });
}

export function readMark(value: unknown): Mark {
  const obj = fields(value, "mark", ["name", "pivot", "tip", "width"]);
  const name = identifier(obj.name, "mark.name");
  const pivot = readPoint(obj.pivot, "mark.pivot");
  const tip = readPoint(obj.tip, "mark.tip");
  const width = scalar(obj.width, "mark.width");
  if (width <= 0) fail("WIDTH", "mark.width", "A mark needs positive width.");
  if (tip.x === pivot.x && tip.y === pivot.y)
    fail("LENGTH", "mark.tip", "Move the tip away from the pivot.");
  return Object.freeze({ name, pivot, tip, width });
}

export function resolve(
  target: unknown,
  input: unknown,
  path: string,
  mark: Mark,
  inputs: readonly Input[],
) {
  if (target !== mark.name)
    fail("TARGET", `${path}.target`, `Expected rotation of '${mark.name}'.`);
  if (typeof input !== "string" || !inputs.some((port) => port.name === input)) {
    fail(
      "BINDING",
      `${path}.input`,
      `Expected a declared speed input for '${mark.name}', received ${JSON.stringify(input)}.`,
    );
  }
  return { target, input };
}
