import { test } from "node:test";
import assert from "node:assert/strict";
import { admit, decodeJson, Runtime, replay } from "@dsj/kit/runtime";
import { delivery, rejects, trace } from "./support.js";

test("admit the actual payload before any evaluation", () => {
  for (const [code, change] of [
    ["WORK_VERSION", (w) => (w.version = 2)],
    ["PROGRAM_COUNT", (w) => (w.programs = [])],
    ["PROGRAM_COUNT", (w) => w.programs.push({ ...w.programs[0], input: "reserve" })],
    ["MISSING_FIELD", (w) => delete w.programs],
    ["OPERATION", (w) => (w.programs[0].op = "arbitrary")],
    ["BINDING", (w) => w.inputs.shift()],
    ["TARGET", (w) => (w.programs[0].target = "missing")],
    ["MISSING_FIELD", (w) => delete w.programs[0].initialDegrees],
    ["NUMBER", (w) => (w.programs[0].degreesPerSecondPerRpm = Infinity)],
    ["UNIT", (w) => (w.inputs[1].unit = "Hz")],
    ["DUPLICATE_INPUT", (w) => w.inputs.push(w.inputs[0])],
    ["UNKNOWN_FIELD", (w) => (w.programs[0].fallback = { op: "uninstalled" })],
    ["LENGTH", (w) => (w.mark.tip = w.mark.pivot)],
    ["WIDTH", (w) => (w.mark.width = -1)],
  ] satisfies [string, (w: ReturnType<typeof delivery>) => unknown][]) {
    const candidate = delivery();
    change(candidate);
    rejects(code, () => admit(candidate));
    rejects(code, () => new Runtime(candidate));
  }
});

test("check each interval against hand-calculated values, including zero, reversal and sparse paints", () => {
  const run = replay(delivery(), trace);
  const expected = [
    [0, 0, 600, 60, 0],
    [0.25, 15, 600, 60, 0],
    [1, 60, 0, 0, 1],
    [1.5, 60, 0, 0, 1],
    [2, 60, -300, -30, 2],
    [2.5, 45, -300, -30, 2],
    [3, 30, -300, -30, 2],
  ] as const;
  for (const [at, degrees, rpm, rate, observedAt] of expected) {
    const f = run.at(at);
    assert.deepEqual(
      [f.time, f.degrees, f.rpm, f.degreesPerSecond, f.observedAt],
      [at, degrees, rpm, rate, observedAt],
    );
    assert.equal(f.input, "shaft");
  }
  const dense = new Runtime(delivery());
  const sparse = new Runtime(delivery());
  for (const observation of trace.samples) {
    dense.observe(observation);
    sparse.observe(observation);
    for (let i = 1; i < 1000; i++) dense.frame(observation.at + i / 1000);
  }
  assert.equal(sparse.frame(3).degrees, 30);
  assert.deepEqual(dense.frame(3), sparse.frame(3));
  rejects("TIME_RANGE", () => run.at(3.01));
});

test("state and admitted meaning are isolated per run, with no wrapping of accumulated degrees", () => {
  const candidate = delivery();
  const a = new Runtime(candidate);
  const b = new Runtime(candidate);
  candidate.programs.length = 0;
  candidate.inputs[0].name = "different";
  const sample = { at: 0, values: { shaft: 600, reserve: 10 } };
  a.observe(sample);
  sample.values.shaft = -60;
  b.observe(sample);
  assert.equal(a.frame(10).degrees, 600);
  assert.equal(b.frame(10).degrees, -60);
});

test("decimal intervals retain their length near the time and angle limits", () => {
  const work = delivery();
  work.programs[0].degreesPerSecondPerRpm = 1_000_000;
  const values = { shaft: 1_000_000, reserve: 0 };
  // At this rate a microsecond adds 1,000,000° and a millisecond reaches the limit.
  const sample = { at: 999999.999, values };
  const run = replay(work, { samples: [sample], end: 1_000_000 });
  assert.equal(run.at(999999.999001).degrees, 1_000_000);
  assert.equal(run.at(1_000_000).degrees, 1_000_000_000);
  const split = replay(work, {
    samples: [sample, { at: 999999.999001, values: { ...values, shaft: -1_000_000 } }],
    end: 1_000_000,
  });
  assert.equal(split.frames[1]!.degrees, 1_000_000);
  assert.equal(split.at(1_000_000).degrees, -998_000_000);

  const live = new Runtime(work);
  live.observe({ at: 0, values });
  assert.equal(live.frame(0.0000005).degrees, 500_000);
  assert.equal(live.frame(0.001).degrees, 1_000_000_000);
  rejects("ANGLE_RANGE", () => live.frame(0.001001));
});

test("zero time and stopped motion have the same sign in memory and in JSON", () => {
  const work = delivery();
  work.programs[0].degreesPerSecondPerRpm = -0.1;
  const run = replay(work, { samples: [{ at: -0, values: { shaft: 0, reserve: 1 } }], end: 1 });
  assert.equal(run.frames[0]!.degreesPerSecond, 0);
  assert.deepEqual(run.frames, JSON.parse(JSON.stringify(run.frames)));
});

test("explicit loss is unknown and holds the angle until recovery", () => {
  const runtime = new Runtime(delivery());
  runtime.observe(trace.samples[0]);
  const lost = runtime.observe({ at: 1, values: { shaft: null, reserve: 1010 } });
  assert.deepEqual(lost, {
    time: 1,
    degrees: 60,
    input: "shaft",
    observedAt: 1,
    rpm: null,
    degreesPerSecond: null,
  });
  assert.equal(runtime.frame(1.5).degrees, 60);
  assert.equal(runtime.observe(trace.samples[2]).degrees, 60);
  assert.equal(runtime.frame(3).degrees, 30);
});

test("missing evidence in a full sample cannot turn into zero or continued motion", () => {
  const runtime = new Runtime(delivery());
  rejects("NO_SAMPLE", () => runtime.frame(0));
  runtime.observe(trace.samples[0]);
  rejects(
    "MISSING_INPUT",
    () => runtime.observe({ at: 1, values: { reserve: 1010 } }),
    "samples[1].values.shaft",
  );
  rejects("STOPPED", () => runtime.frame(2));
  rejects("STOPPED", () => runtime.observe(trace.samples[2]));
  rejects("MISSING_INPUT", () =>
    new Runtime(delivery()).observe({ at: 0, values: { shaft: 600 } }),
  );
  const values = Object.assign(Object.create({ shaft: 600 }), { reserve: 100 });
  rejects("MISSING_INPUT", () => new Runtime(delivery()).observe({ at: 0, values }));
});

test("refuse invalid samples, unsupported clocks and out-of-range projections", () => {
  for (const shaft of [false, "600", undefined, NaN, Infinity, {}, []]) {
    rejects("NUMBER", () =>
      new Runtime(delivery()).observe({ at: 0, values: { shaft, reserve: 0 } }),
    );
  }
  const first = trace.samples[0];
  for (const at of [-1, Infinity, NaN, "0", null, 1e7]) {
    rejects("TIME", () => new Runtime(delivery()).observe({ ...first, at }));
  }
  for (const at of [1, 0.5]) {
    const runtime = new Runtime(delivery());
    runtime.observe({ ...first, at: 1 });
    rejects("TIME_ORDER", () => runtime.observe({ ...first, at }));
  }
  rejects("UNKNOWN_FIELD", () =>
    new Runtime(delivery()).observe({ ...first, values: { ...first.values, extra: 1 } }),
  );
  rejects("END", () => replay(delivery(), { ...trace, end: 2 }));
  rejects("SAMPLES", () => replay(delivery(), { samples: [], end: 1 }));
  const huge = delivery();
  huge.programs[0].degreesPerSecondPerRpm = 1_000_000;
  rejects("ANGLE_RANGE", () => replay(huge, { samples: [first], end: 2 }));
});

test("decode files without collapsing duplicate keys or rounding a reading to plausible zero", () => {
  rejects("PRECISION", () => decodeJson('{"shaft":1e-400}', "sample"));
  rejects("PRECISION", () => decodeJson('{"version":1.000000000000000001}', "work"));
  rejects("DUPLICATE_KEY", () =>
    decodeJson('{"values":{"shaft":null,"sha\\u0066t":600}}', "sample"),
  );
  rejects("DUPLICATE_KEY", () => decodeJson('{"programs":[],"programs":[{}]}', "work"));
  assert.deepEqual(decodeJson('[{"a":"{}:1e-8"},{"a":-0.000001}]', "example"), [
    { a: "{}:1e-8" },
    { a: -0.000001 },
  ]);
});
