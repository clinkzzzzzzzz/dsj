# What does the next input reveal?

[Behavior report](../../docs/research/behavior.md) · [Approved Behavior directions](../../docs/research-directions.md#phase-ii-behavior) · [Open questions](../../docs/research/behavior-open-questions.md)

These disposable probes compare histories, decisions and observable results. The examples use invented requirements, existing station fixtures and local callbacks. They neither connect to equipment nor implement a general behavior engine.

**[Follow-up experiments](review/README.md)** add the extraction exercise, overlapping pump contributions and nested selection. The original event tests now use the revised inspection example. The [earlier function](review/before.mjs) is preserved for comparison.

**[Third investigation](cooperation/README.md)** reproduces the delayed competition case on that revised example, builds a pump response from an empty rule list and changes a running composition. The [new guide](cooperation/README.md#repeat-the-checks) includes a combined check for all three rounds.

## Repeat the checks

From the repository root with Node 22 and npm, run

```sh
npm ci --prefix experiments/language --ignore-scripts
node --test --experimental-test-isolation=none --test-reporter=spec experiments/behavior/*.test.mjs
```

Expect **14 passing tests**. Only [the edit test](edit.test.mjs) needs the [locked reader dependencies](../language/package-lock.json). Run any individual file with `node` to see its own checks. Tested with Node 22.23.1 and npm 10.9.8.

For the separate [browser trial](press.mjs), use the [existing Playwright dependency](../water/package-lock.json) and a compatible Chromium executable. Omit `CHROMIUM` if Playwright's browser is already installed.

```sh
npm ci --prefix experiments/water --ignore-scripts
CHROMIUM=/usr/bin/chromium-browser node experiments/behavior/press.mjs
```

Expect six sets of counters and a successful exit. Tested with Chromium 156.0.8078.47 on Linux. The page is created in memory. No host receives an operation.

## What to look for

### Reversal and lifetime

![Three observations of a belt moving forward and back, with the right-hand version losing spot a.](belt.svg)

[Four belt tests](belt.test.mjs) · [Chart source](belt-chart.mjs) · [Interpretation](../../docs/research/behavior.md#the-mark-that-came-back)

- An arrival occurs after the preceding interval. Positions 0 through 4 are visible, including both ends. Distinct spots c and d coincide. An unknown displacement invalidates all earlier positions. The first test also compares the [committed chart](belt.svg) byte for byte. To regenerate it deliberately, run `node experiments/behavior/belt.test.mjs --write`.
- Enumerate five displacements, each −2, 0, +2 or unknown, with a, b and the pair c and d arriving at 0, 1 and 2 s respectively. At each of six boundaries compare a query over the preceding intervals with incremental travel minus each origin. A variant that removes spots outside the window loses a visible identity later on **273 of 1,024 paths**. Count each such path once, ignoring differences in the list of unknown positions for that count.
- Two runs finish with the same rate and travel yet different positions for b. A separate subscription trial changes the lifetime of the movement listener while keeping the two readers' local zero controls independent. Inspect the readings after reopening and check listener counts on the in-memory source.

### Paint, time and edits

[Three time tests](time.test.mjs) · [One edit test](edit.test.mjs) · [Shaft trace](../water/trace.mjs) · [Two-station fixture](../composition/twins.dsj)

- Retain paints at 0 and 12 s and enumerate every subset of intermediate integer seconds. Compare accumulated tenths of a displayed degree with the existing archive query. Reading rates only at paints diverges at some paint on **2,044** schedules and ends wrong on **2,036**. Timing is simulated. No browser scheduling or throughput is measured.
- Expire a sample with no new arrival, then deliver equal recovery, a late report and uncertain evidence. Compare three linear interruptions of a local reveal. These checks illustrate policies selected for the examples.
- Modify the [water source](../language/water.dsj) in memory with the old reader and replay. Compare an edit of a named option with direct text replacement. Reopen, undo and compare every mark and route across 48 frames. Only two right rotors change. At 3 s each has **94.5°** less accumulated motion. Inject a missing guard separately. The field edit stands in for a visual control.

### Delivery and feedback

[Three event tests](events.test.mjs) · [Three request tests](requests.test.mjs) · [Browser trial](press.mjs)

- Compare grouped and sequential updates for all 14 directed changes between normal pairs with both numbers changing. Ten depend on installation order if an intermediate comparison can start a highlight. Compare three ways of counting deliveries to one panel. Replace a manual lookup while deliberately invoking obsolete callbacks. The test controls completion order and does not execute third-party code.
- Give four simulated controls independent drafts and one outstanding submission each at most. Try rejection, immediate feedback, a later edit, acceptance, a matching measurement, completion, an obsolete reply and close. Interleave press, release and dispatch with A → B → A in all ten possible orders. Seven span a route change. Three of those even match by name. The simulation uses local object identity and callback closures. No network protocol is exercised.
- In Chromium compare acting on pointer release and click, click alone and a check of the original association with a release-inside rule. Try ordinary input, rebinding during mouse and Space presses, rebinding away and back, and release outside after pointer capture. See the [counter table](../../docs/research/behavior.md#from-a-press-to-external-feedback). The guard is specific to those cases. It omits other input methods, accessibility handling and general gesture arbitration.

The counts are finite comparisons under the stated assumptions. They estimate no real-world error rates. The tests leave syntax, scheduling, provider trust, deployment and production implementation open.
