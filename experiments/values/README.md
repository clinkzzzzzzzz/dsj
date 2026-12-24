# When equal readings mean different things

[Research report](../../docs/research/values-properties-bindings-dependencies.md) · [Station source](../language/water.dsj) · [Water trace](../water/trace.mjs)

The [follow-up checks](review/README.md) add 12 tests and a separate Chromium probe. The commands below reproduce the original round.

From the repository root with Node 22 and npm, run

```sh
npm ci --prefix experiments/language --ignore-scripts
node --test experiments/values/*.test.mjs
```

Expect 12 passing tests. Node 22.23.1 and npm 10.9.8 were used. Only [edits](edits.test.mjs) needs the [older reader's locked dependencies](../language/package-lock.json). The other three files can run individually with `node --test experiments/values/water.test.mjs` and the corresponding filenames. All changes are in memory. No installation data, graphics device or connection to a plant is involved.

## What to inspect

### [Water, presence and authority](water.test.mjs)

- Resolve the same limit by ordered contributions and by forwarding presence through three callers to a single default. Try defaults of 68 and 75 with omission, explicit 68, explicit zero, lost, invalid and stale results. Only omission follows the new default. This **variant** makes the high limit configurable. The [original Tank](../language/water.dsj#L11) requires it.
- Cross three tints, three alarm states and three pulse results. Compare an alarm layer that can explicitly withdraw with a conditional selecting a single fill. Both honor a failed active source and read the same inputs. A deliberately different policy that removes a failed layer exposes a usable base in 8 of 27 cases. These are illustrative policies, independent of animation timing.
- At 9 s [the earlier sample adapter](../language/replay.mjs) supplies volume 64.8 m³ and no limit. Compare the extent, comparison, omitted default and a zero divisor. Compare all 12 delivery samples with a strict three-meter sum. Then lose each meter in turn at 4 s. The original fixture anticipates only A going missing. Reapplying its arithmetic with B missing gives 32 instead of identifying the gap.
- At 4, 5 and 6 s shaft A is 0, lost, 0. A synthetic variant retains the zero payload with bad quality. Counting payload changes misses both transitions.

### A dryer heat recovery display

The [dryer fixture](heat.test.mjs) chooses either a meter or an estimate. The inputs and thresholds are invented to challenge the semantics. The estimate uses 4.2 kJ/(kg K) × 2 kg/s × (80 − 60) K. Switch to another circuit with the same flow, lose the meter, reverse flow, reject changed units, change quality or remove a timestamp. The named clock is an assumption of comparable sample times. The test records the actual reads until the first failure.

Hold the evaluation time at 100 s. Enumerate every combination of three integer sample times from 90 through 100 s. All meet the assumed maximum age. Require every pair to be within two seconds. Compare that independent oracle with the span across all three inputs, then keep only the newest temperature time before joining with flow. The span agrees in all 1,331 cases. The latter shortcut accepts 360 additional triples beyond the 179 allowed. There is no simulation of clocks, message delivery or sensor accuracy.

For the separate precision test, vary a threshold from −20.0 to 120.0 °C by tenths. For each integer `d` in tenths, test `3200 + 18d` hundredths of a degree Fahrenheit and its two neighbors one hundredth away. Check `≥` using direct binary conversion at equality, rounding to one decimal just below, and integer cross multiplication at all three positions. The counts apply only to those inputs and arithmetic. No recovery of precision from already rounded inputs is assumed.

### [A binding change and a radius edit](edits.test.mjs)

Check two in-memory edits of `Station.p2.drive` and their exact undo with the [unchanged checker](../language/check.mjs) and [editing helpers](../language/edits.mjs). Compare all replay frames, including mark fields, scopes and routes. Record accessed fields for true, false and unavailable conditions. Then change only the middle running flag in sample 4. Observe 1010 versus 0 rpm and the same 55 m³/h meter. This tests a particular intended change with a hand-built counterexample. No AI inference, pixel comparison or general equivalence checker runs.

For the separate handle trial compare changing gain, adding an offset and replacing a relationship with a literal. Change the reading after the gesture. Check stale, read-only, singular and out-of-range cases. The inverse is handwritten and no pointer or text editor runs.

### [A pipe and a label](layout.test.mjs)

Read both arms of two coordinate rules, then select each value of one external Boolean. Both pairs have a cycle in the union. Only one can actually recurse. Compare the mutually exclusive pair with a common driver in both modes. The traversal covers two simple equations in one frame. It says nothing about a general constraint solver.

All four probes are disposable. The small functions and the earlier notation stand in for alternatives under study. They establish no new language, Runtime or module design.
