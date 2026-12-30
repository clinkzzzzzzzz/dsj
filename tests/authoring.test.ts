import assert from "node:assert/strict";
import { test } from "node:test";
import {
  checkDocument,
  editRotation,
  emit,
  openProject,
  planEdit,
  prepare,
  DsjError,
} from "@dsj/kit";
import { replay } from "@dsj/kit/runtime";
import { document, execute, file, rejects, text, trace } from "./support.js";

test("construct without source, then inspect, emit, reopen and prepare the same meaning", () => {
  const doc = checkDocument(document);
  assert.deepEqual(doc, document);
  const source = emit(doc);
  assert.equal(source, text);
  assert.equal(execute("build/examples/create.js"), source);
  const project = openProject({ file, text: source });
  assert.deepEqual(project.document, document);
  assert.deepEqual(prepare(project.document), prepare(doc));
  assert.deepEqual(
    replay(prepare(doc), trace).frames,
    replay(prepare(project.document), trace).frames,
  );
  for (const [path, expected] of Object.entries({
    "rotation.input": "shaft",
    "inputs[1].unit": "rpm",
    "mark.tip": "(200, 78)",
    "rotation.gain": "0.1",
  })) {
    const location = project.locations[path]!;
    assert.equal(location.file, file);
    assert.equal(source.slice(location.start.offset, location.end.offset), expected);
  }
});

test("a literal edit and a rebind each change the intended relationship and nothing else", () => {
  const original =
    "// shaft 0.1\r\n" +
    text
      .replace("at shaft", "at  // input\n  shaft")
      .replace("0.1", "0.1000")
      .replaceAll("\n", "\r\n") +
    "// keep this";
  const project = openProject({ file, text: original });
  const gain = { field: "gain", value: 0.2 } as const;
  const changed = planEdit(project, gain)(project);
  assert.equal(changed.text, original.replace("0.1000", "0.2"));
  const faster = editRotation(document, gain);
  assert.deepEqual(changed.document, faster);
  const binding = { field: "input", value: "reserve" } as const;
  const rebound = planEdit(changed, binding)(changed);
  assert.equal(rebound.text, changed.text.replace("shaft *", "reserve *"));
  const revised = editRotation(faster, binding);
  assert.deepEqual(rebound.document, revised);
  assert.deepEqual(openProject({ file, text: emit(revised) }).document, revised);
  assert.deepEqual(document.rotation, {
    target: "rotor",
    initial: 0,
    initialUnit: "deg",
    input: "shaft",
    gain: 0.1,
    gainUnit: "deg/s/rpm",
  });
  assert.deepEqual(
    replay(prepare(changed.document), trace).frames.map((f) => f.degrees),
    [0, 120, 120, 60],
  );
  assert.deepEqual(
    replay(prepare(rebound.document), trace).frames.map((f) => f.degrees),
    [0, 30, 90, 60],
  );
});

test("editing an initial angle keeps the keyword separate and preserves surrounding text", () => {
  for (const [before, value, after] of [
    ["from-5 deg", 10, "from 10 deg"],
    ["from-5deg", 0, "from 0deg"],
    ["from-0.000000deg", -0, "from 0deg"],
    ["from-01.250deg", 0.000001, "from 0.000001deg"],
    ["from-5deg", -12.5, "from-12.5deg"],
    ["from -5 deg", 10, "from 10 deg"],
    ["from// angle\r\n-5// unit\r\ndeg", 10, "from// angle\r\n10// unit\r\ndeg"],
  ] as const) {
    const original = "// 🛠 from-5 deg\r\n" + text.replace("from 0 deg", before);
    const project = openProject({ file, text: original });
    const edit = { field: "initial", value } as const;
    const apply = planEdit(project, edit);
    const changed = apply(project);
    assert.equal(changed.text, "// 🛠 from-5 deg\r\n" + text.replace("from 0 deg", after));
    assert.deepEqual(openProject(changed).document, editRotation(project.document, edit));
    const range = changed.locations["rotation.initial"]!;
    assert.equal(changed.text.slice(range.start.offset, range.end.offset), String(value));
    rejects("STALE_EDIT", () => apply(changed));
  }
});

test("compact rotation edits compose on the reopened ranges through preparation and replay", () => {
  const original = text.replace(
    "from 0 deg at shaft * 0.1 deg/s/rpm",
    "from-5deg at shaft*-0.1deg/s/rpm",
  );
  const project = openProject({ file, text: original });
  const tilted = planEdit(project, { field: "initial", value: 10 })(project);
  const faster = planEdit(tilted, { field: "gain", value: 0.2 })(tilted);
  const rebound = planEdit(faster, { field: "input", value: "reserve" })(faster);
  assert.equal(
    rebound.text,
    original.replace("from-5deg at shaft*-0.1", "from 10deg at reserve*0.2"),
  );
  const work = prepare(openProject(rebound).document);
  assert.deepEqual(
    replay(work, trace).frames.map((frame) => frame.degrees),
    [10, 40, 100, 70],
  );
});

test("a still-valid token at the old location cannot authorize an edit", () => {
  const apply = planEdit({ file, text }, { field: "initial", value: -60 });
  const renamed = text.replaceAll("rotor", "wheel");
  assert.equal(renamed.indexOf("0 deg"), text.indexOf("0 deg"));
  assert.equal(openProject({ file, text: renamed }).document.mark.name, "wheel");
  rejects("STALE_EDIT", () => apply({ file, text: renamed }));
  rejects("STALE_EDIT", () => apply({ file: "other.dsj", text }));
  rejects("STALE_EDIT", () => apply({ file, text: text + "// new writer" }));
  assert.equal(apply({ file, text }).document.rotation.initial, -60);
  rejects("BINDING", () => planEdit({ file, text }, { field: "input", value: "absent" }));
});

test("wrong units point to the complete offending token with a half-open range", () => {
  const invalid = "// 🛠\r\n" + text.replace("shaft: rpm", "shaft: Hz");
  assert.throws(
    () => openProject({ file, text: invalid }),
    (error: unknown) => {
      assert(error instanceof DsjError);
      const { code, source, path, message } = error.diagnostic;
      assert.equal(code, "UNIT");
      assert.equal(path, "inputs[0].unit");
      assert.match(message, /rpm.*Hz/);
      assert.deepEqual(source, {
        file,
        start: { line: 2, column: 14, offset: invalid.indexOf("Hz") },
        end: { line: 2, column: 16, offset: invalid.indexOf("Hz") + 2 },
      });
      return true;
    },
  );
});

test("the input limit points to the first excess declaration", () => {
  const prefix = Array.from({ length: 62 }, (_, i) => `input aux${i}: rpm\n`).join("");
  const full = prefix + text;
  assert.equal(openProject({ file, text: full }).document.inputs.length, 64);
  const over = full.replace("input reserve", "input extra: rpm\ninput reserve");
  const offset = over.indexOf("input reserve");
  assert.throws(
    () => openProject({ file, text: over }),
    (error: unknown) => {
      assert(error instanceof DsjError);
      assert.equal(error.diagnostic.code, "INPUTS");
      assert.deepEqual(error.diagnostic.source, {
        file,
        start: { line: 65, column: 1, offset },
        end: { line: 65, column: 6, offset: offset + 5 },
      });
      return true;
    },
  );
});

test("reject unsound quantities, unresolved names, duplicates, unsupported syntax and trailing content", () => {
  for (const [before, after, code] of [
    ["from 0 deg", "from10 deg", "SYNTAX"],
    ["0 deg", "0 rad", "UNIT"],
    ["deg/s/rpm", "deg/s/Hz", "UNIT"],
    ["0.1", "0.123456700000000001", "PRECISION"],
    ["0.1", "1000001", "NUMBER"],
    ["width 14", "width 0", "WIDTH"],
    ["200, 78", "200, 200", "LENGTH"],
    ["input reserve", "input shaft", "DUPLICATE_INPUT"],
    ["at shaft", "at nope", "BINDING"],
    ["rotate rotor", "rotate wheel", "TARGET"],
    ["mark rotor", "mark rotor }", "SYNTAX"],
    ["deg/s/rpm", "deg/s/rpm extra", "SYNTAX"],
    ["0.1 deg/s/rpm", "0.1", "SYNTAX"],
  ] as const) {
    const invalid = text.replace(before, after);
    assert.throws(
      () => openProject({ file, text: invalid }),
      (error: unknown) => {
        assert(error instanceof DsjError);
        assert.equal(error.diagnostic.code, code);
        assert.equal(error.diagnostic.source?.file, file);
        return true;
      },
    );
  }
  rejects("NUMBER", () =>
    checkDocument({ ...document, rotation: { ...document.rotation, gain: NaN } }),
  );
  rejects("UNKNOWN_FIELD", () => checkDocument({ ...document, script: "unknown" }));
  rejects("NUMBER", () => emit(editRotation(document, { field: "initial", value: 1e-7 })));
});

test("independent one-port drawing with signed decimals survives canonical emission", () => {
  const doc = checkDocument({
    inputs: [{ name: "line_B", unit: "rpm" }],
    mark: { name: "pointer", pivot: { x: -0.000001, y: 5 }, tip: { x: -22.75, y: 12 }, width: 3 },
    rotation: {
      ...document.rotation,
      target: "pointer",
      initial: -45,
      input: "line_B",
      gain: -0.5,
    },
  });
  const reopened = openProject({ file, text: emit(doc) }).document;
  assert.deepEqual(reopened, doc);
  assert.equal(
    replay(prepare(reopened), { samples: [{ at: 5, values: { line_B: -60 } }], end: 5.5 }).at(5.5)
      .degrees,
    -30,
  );
});
