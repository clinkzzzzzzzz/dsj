import { fail } from "./diagnostics.js";
import { fields, record, scalar } from "./model.js";
import { admit, type Work } from "./work.js";

export { DsjError, type Diagnostic } from "./diagnostics.js";
export { decodeJson } from "./json.js";
export { admit, type Work, type RotationProgram } from "./work.js";

export interface Sample {
  readonly at: number;
  readonly values: Readonly<Record<string, number | null>>;
}

export interface Trace {
  readonly samples: readonly Sample[];
  readonly end: number;
}

export interface Frame {
  readonly time: number;
  readonly degrees: number;
  readonly input: string;
  readonly observedAt: number;
  readonly rpm: number | null;
  readonly degreesPerSecond: number | null;
}

function time(value: unknown, path: string): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 1_000_000) {
    fail("TIME", path, "Supply a finite time in seconds between 0 and 1000000.");
  }
  return value === 0 ? 0 : value;
}

function rotationDelta(from: number, to: number, rate: number): number {
  // Trace times have up to six fractional digits. Subtract them as exact
  // integer microseconds so a large clock offset cannot distort a short interval.
  const microsPerSecond = 1_000_000;
  const start = Math.round(from * microsPerSecond);
  const end = Math.round(to * microsPerSecond);
  if (start / microsPerSecond === from && end / microsPerSecond === to) {
    return ((end - start) * rate) / microsPerSecond;
  }
  // Hosts can also supply finer clocks, including between observations.
  return (to - from) * rate;
}

function project(frame: Frame, at: number): Frame {
  if (at < frame.time) fail("TIME_ORDER", "time", "Cannot project before the latest observation.");
  const degrees =
    frame.degreesPerSecond === null
      ? frame.degrees
      : frame.degrees + rotationDelta(frame.time, at, frame.degreesPerSecond);
  if (!Number.isFinite(degrees) || Math.abs(degrees) > 1_000_000_000) {
    fail("ANGLE_RANGE", "degrees", "Accumulated angle exceeds the supported ±1000000000 degrees.");
  }
  return Object.freeze({ ...frame, time: at, degrees });
}

function readSpeed(work: Work, value: unknown, path: string): number | null {
  const values = record(value, path);
  const required = work.inputs.map((port) => port.name);
  for (const name of required) {
    if (!Object.hasOwn(values, name)) {
      fail(
        "MISSING_INPUT",
        `${path}.${name}`,
        `Complete sample is missing '${name}'. Supply rpm or null for an unavailable reading.`,
      );
    }
  }
  fields(values, path, required);
  const selected = work.programs[0].input;
  let rpm: number | null = null;
  for (const name of required) {
    const reading = values[name];
    const checked = reading === null ? null : scalar(reading, `${path}.${name}`);
    if (name === selected) rpm = checked;
  }
  return rpm;
}

// Each instance owns its observation history. Paints only project from the last
// boundary, so their number and spacing cannot change the accumulated angle.
export class Runtime {
  readonly #work: Work;
  #last?: Frame;
  #stopped = false;
  #count = 0;

  constructor(candidate: unknown) {
    this.#work = admit(candidate);
  }

  get work() {
    return this.#work;
  }

  observe(value: unknown): Frame {
    if (this.#stopped)
      fail("STOPPED", "samples", "Restart with a complete history after a rejected observation.");
    const path = `samples[${this.#count}]`;
    try {
      const sample = fields(value, path, ["at", "values"]);
      const at = time(sample.at, path + ".at");
      if (this.#last && at <= this.#last.time)
        fail("TIME_ORDER", path + ".at", "Observation times must increase strictly.");
      const rpm = readSpeed(this.#work, sample.values, path + ".values");
      const rule = this.#work.programs[0];
      const rate = rpm === null ? null : rpm * rule.degreesPerSecondPerRpm;
      const degrees = this.#last ? project(this.#last, at).degrees : rule.initialDegrees;
      this.#last = Object.freeze({
        time: at,
        degrees,
        input: rule.input,
        observedAt: at,
        rpm,
        degreesPerSecond: rate === 0 ? 0 : rate,
      });
      this.#count++;
      return this.#last;
    } catch (error) {
      // A producer cannot catch an invalid group and coast through the gap at the old speed.
      this.#stopped = true;
      throw error;
    }
  }

  frame(at: number): Frame {
    if (this.#stopped)
      fail("STOPPED", "samples", "The observation history is incomplete. Restart the Runtime.");
    if (!this.#last)
      fail("NO_SAMPLE", "samples", "Supply a complete observation before requesting a frame.");
    return project(this.#last, time(at, "time"));
  }
}

// A finite simulation records every boundary plus the final clock projection.
// Seeking uses these boundaries even when a paint skips one or more samples.
export function replay(candidate: unknown, trace: unknown) {
  const runtime = new Runtime(candidate);
  const { samples, end } = fields(trace, "trace", ["samples", "end"]);
  if (!Array.isArray(samples) || samples.length < 1 || samples.length > 10_000) {
    fail("SAMPLES", "samples", "Expected 1 to 10000 complete samples.");
  }
  const frames = Array.from(samples, (sample) => runtime.observe(sample));
  const finish = time(end, "end");
  if (finish <= frames.at(-1)!.time)
    fail("END", "end", "End time must follow the final observation.");
  frames.push(runtime.frame(finish));
  const start = frames[0]!.time;
  return {
    work: runtime.work,
    frames: Object.freeze(frames),
    start,
    end: finish,
    at(seconds: number): Frame {
      const at = time(seconds, "time");
      if (at < start || at > finish)
        fail("TIME_RANGE", "time", `Choose a time from ${start} to ${finish} seconds.`);
      return project(
        frames.findLast((frame) => frame.time <= at)!,
        at,
      );
    },
  };
}
