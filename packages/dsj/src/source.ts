import { DsjError, fail, type SourceRange } from "./diagnostics.js";
import { checkDocument, editRotation, type Document, type RotationEdit } from "./document.js";
import { checkDecimal, type Point } from "./model.js";

export interface Source {
  readonly file: string;
  readonly text: string;
}

export interface Project extends Source {
  readonly document: Document;
  readonly locations: Readonly<Record<string, SourceRange>>;
}

export function emit(document: Document): string {
  const { inputs, mark, rotation: r } = checkDocument(document);
  const point = ({ x, y }: Point) => `(${x}, ${y})`;
  return [
    ...inputs.map(({ name, unit }) => `input ${name}: ${unit}`),
    "",
    `mark ${mark.name} {`,
    `  pivot ${point(mark.pivot)}`,
    `  tip ${point(mark.tip)}`,
    `  width ${mark.width}`,
    "}",
    "",
    `rotate ${r.target} from ${r.initial} ${r.initialUnit} at ${r.input} * ${r.gain} ${r.gainUnit}`,
    "",
  ].join("\n");
}

export function openProject({ file, text }: Source): Project {
  const position = (offset: number) => {
    const lines = text.slice(0, offset).split(/\r\n?|\n/);
    return { offset, line: lines.length, column: lines.at(-1)!.length + 1 };
  };
  const range = (start: number, end: number): SourceRange => ({
    file,
    start: position(start),
    end: position(end),
  });
  const locations: Record<string, SourceRange> = {};
  // Scan only as far as the next expected token. Trivia stays in the editable revision.
  const token = /\s+|\/\/[^\r\n]*|[a-zA-Z_]\w*(?:\/\w+)*|-?\d+(?:\.\d+)?|./gy;
  function next() {
    for (;;) {
      const match = token.exec(text);
      if (!match) return { value: "", start: text.length, end: text.length };
      if (!/^(?:\s|\/\/)/.test(match[0])) {
        return { value: match[0], start: match.index, end: token.lastIndex };
      }
    }
  }
  let current = next();
  function unexpected(expected: string): never {
    throw new DsjError({
      code: "SYNTAX",
      path: "source",
      source: range(current.start, current.end),
      message: `Expected ${expected}, received ${current.value ? JSON.stringify(current.value) : "end of file"}.`,
    });
  }
  function take() {
    const value = current.value;
    current = next();
    return value;
  }
  function expect(value: string) {
    if (current.value !== value) unexpected(`'${value}'`);
    take();
  }
  function word(path: string) {
    if (!/^[a-zA-Z_]/.test(current.value)) unexpected(path);
    locations[path] = range(current.start, current.end);
    return take();
  }
  function number(path: string) {
    if (!/^-?\d/.test(current.value)) unexpected("a number");
    locations[path] = range(current.start, current.end);
    // Check the spelling before conversion so rounding cannot hide unsupported precision.
    checkDecimal(current.value, path);
    return Number(take());
  }
  function point(path: string) {
    const start = current.start;
    expect("(");
    const x = number(path + ".x");
    expect(",");
    const y = number(path + ".y");
    locations[path] = range(start, current.end);
    expect(")");
    return { x, y };
  }
  try {
    const inputs: { name: string; unit: string }[] = [];
    locations.inputs = range(current.start, current.end);
    while (current.value === "input") {
      if (inputs.length === 64) {
        locations.inputs = range(current.start, current.end);
        fail("INPUTS", "inputs", "At most 64 inputs are supported.");
      }
      take();
      const path = `inputs[${inputs.length}]`;
      const name = word(path + ".name");
      expect(":");
      inputs.push({ name, unit: word(path + ".unit") });
    }
    expect("mark");
    const name = word("mark.name");
    expect("{");
    expect("pivot");
    const pivot = point("mark.pivot");
    expect("tip");
    const tip = point("mark.tip");
    expect("width");
    const width = number("mark.width");
    expect("}");
    expect("rotate");
    const target = word("rotation.target");
    expect("from");
    const initial = number("rotation.initial");
    const initialUnit = word("rotation.initialUnit");
    expect("at");
    const input = word("rotation.input");
    expect("*");
    const gain = number("rotation.gain");
    const gainUnit = word("rotation.gainUnit");
    if (current.value) unexpected("end of file");
    const document = checkDocument({
      inputs,
      mark: { name, pivot, tip, width },
      rotation: { target, initial, initialUnit, input, gain, gainUnit },
    });
    return Object.freeze({ file, text, document, locations: Object.freeze(locations) });
  } catch (error) {
    if (error instanceof DsjError && !error.diagnostic.source) {
      const source = locations[error.diagnostic.path];
      if (source) throw new DsjError({ ...error.diagnostic, source });
    }
    throw error;
  }
}

// Bind the change to the whole file and the checked relationship. A caller owns
// the storage transaction and supplies its actual current revision at application.
export function planEdit(base: Source, edit: RotationEdit) {
  const project = openProject(base);
  const intended = editRotation(project.document, edit);
  const { start, end } = project.locations["rotation." + edit.field]!;
  const before = project.text.slice(0, start.offset);
  const replacement = String(intended.rotation[edit.field]);
  // A minus can delimit a number in `from-5deg`. Without it, the scanner
  // would consume the new digits as part of the preceding word.
  const separator = /\w$/.test(before) && /^\d/.test(replacement) ? " " : "";
  return (current: Source): Project => {
    if (current.file !== project.file || current.text !== project.text) {
      fail(
        "STALE_EDIT",
        "source",
        `Reopen '${project.file}' and review the rotation of '${project.document.mark.name}' before editing.`,
      );
    }
    const text = before + separator + replacement + project.text.slice(end.offset);
    const updated = openProject({ file: project.file, text });
    if (emit(updated.document) !== emit(intended)) {
      fail("EDIT_MISMATCH", "rotation", "Reopening the patch changed the intended meaning.");
    }
    return updated;
  };
}
