# From an empty drawing to several live responses

[Research and assessment](../../../docs/research/behavior-authoring-and-cooperation.md) · [Owner decisions](../../../docs/research/behavior-authoring-and-cooperation.md#eight-proposals-for-owner-review) · [Previous experiments](../review/README.md)

Disposable comparisons for PR #6. All sources are simulated. No plant connection, command sender or production code is involved. The table, test policies, timing arithmetic and example interfaces are local to the experiments.

## Build the pump response

Open [workbench.html](workbench.html) from a checkout beside [workbench.js](workbench.js) and [rules.js](rules.js). No server or installation is needed. The two drawings, input descriptions, sample times, output mappings, fault text and four operations are supplied. Both drawings start still, with no rules. The browser checks use the same controls.

1. Select **Add rule**. With Run on and Fault `*`, make travel approach 1 in 2 seconds. Add the remaining seven rows below. `*` accepts all observations including `?`. The latter represents unavailable evidence. Leave missing arguments empty where the control disappears.
2. Before fixing row 1, read the two overlaps under the table. Scrub to 6 s. Even with both inputs known again, travel cannot be reconstructed past the first conflicting sample at 3 s. Light can still be inspected. Narrow row 1 to Fault off.
3. Inspect 2, 2.25 and 3 s. The travel rates should be 0.5, 0.25 and 0 turns/s. A full-scale ramp can reverse partway. The fault stops the illustration immediately at 0.671875 turns. At 3.75 s the light is low, the fault remains indicated and Run is unknown.
4. At 5 s Run is on but the fault observation is missing. At 7 s expect rate 0.5 after recovery. Change Run at 6 s to off. The same 7 s now shows zero. Restore the sample. Narrow row 4 to Run on. The checks also find an uncovered off/on pair absent from this recording. Undo.
5. In the text, change the last number of row 6 to 2. Apply. At 3.75 s the light is now high. The rotor pose is unchanged. Try replacing `pulse` with an unsupported action. The rejected draft leaves the last preview in place. Discard the draft.
6. Copy the original text into another window. Choose **Belt** and apply. At 9 s expect 2.1719 illustrated pitches. The mapping assumes one pitch per unit of accumulated travel. Check the suitability of that assumption before reusing the response.

| Row | Run | Fault | Output | Action | Level | Seconds |
|---|---|---|---|---|---|---|
| 1 | on | * then off | travel | approach | 1 | 2 |
| 2 | off | off | travel | approach | 0 | 1 |
| 3 | ? | off | travel | unknown | | |
| 4 | * | on | travel | set | 0 | |
| 5 | * | ? | travel | unknown | | |
| 6 | * | on | light | pulse | 1 | 1 |
| 7 | * | off | light | set | 0 | |
| 8 | * | ? | light | unknown | | |

![The pump at 3.25 seconds after building the eight rows](workbench.png)

### A change to try after the repair

Replace the entire line for row 6 in the text, including its trailing comma, with these three lines. Apply and move to 3.75 s with the default recording.

```text
  ["on","on","light","pulse",1,1],
  ["off","on","light","pulse",1,1],
  ["?","on","light","pulse",1,1],
```

The coverage check still passes. The light restarts high. In this trial entering a different row starts its own pulse. Undo and check the original phase. This dependence on row identity is intentional evidence against treating these two edits as equivalent.

**Limits.** The editor covers only paired observations at fixed times, one rate, one intensity and a small numeric range. It replays from zero. An unconnected output has a static zero. An unknown response shows missing evidence and loses its level, with no inferred travel across the gap. The editor normalizes its own text. It cannot edit arbitrary DSJ content, preserve comments or migrate a live session. Undo covers applied rule edits. Input changes and drawing choice are preview controls.

## Repeat the checks

Run from the repository root with Node 22. The first command needs no packages. The combined check also uses the earlier language lab.

```sh
node --test --experimental-test-isolation=none --test-reporter=spec experiments/behavior/cooperation/*.test.mjs
npm ci --prefix experiments/language --ignore-scripts
node --test --experimental-test-isolation=none --test-reporter=spec experiments/behavior/*.test.mjs experiments/behavior/review/*.test.mjs experiments/behavior/cooperation/*.test.mjs
```

Expect **22 new tests** and **52 across all three rounds**. Several checks require reproducing a counterexample. A passing run includes the order-dependent result.

For the [browser trial](create.mjs), reuse the water lab's locked Playwright dependency. Set `CHROMIUM` to your executable or omit it for an installed Playwright browser. Optionally supply `CAPTURE` with a PNG destination. Tested with Node 22.23.1, npm 10.9.8 and Chromium 156.0.8078.47 on Linux.

```sh
npm ci --prefix experiments/water --ignore-scripts
CHROMIUM=/usr/bin/chromium-browser node experiments/behavior/cooperation/create.mjs
```

## What each comparison measures

- [Competition](competition.test.mjs) calls the [unchanged earlier fixture](../review/inspection.mjs). Check both registrations and both delivery modes ten times each. Separate delivery from registration in eight further runs. Vary a throw after proposing, returning an annotation first and a finite twelve-step chain. The second half compares two small decision rules with the same two memberships and five timings each. Include explicit declines, duplicate replies, ineligible participants, gaps, withdrawal, failure, two local owners and a stale reply to a new selection of the same name. The recorder is an array. It models an outward commitment only.
- [Creation](author.test.mjs) compares all nine observations and 81 ordered pairs around a rule split. Check travel across 729 three-snapshot histories against a quarter-second reference. The rates and boundaries in those histories align exactly with those steps. Also use pulse for travel and approach for light. The browser exercise creates all eight rules through the controls, changes sample data and text, and tries the result on a belt in a fresh context.
- [Panel](panel.test.mjs) compares draft retention, receipt loss, access changes and reopening. Vary the order of four events during absence in all 24 ways. Assume a station can keep a living use and a simulated host can identify a receipt. The [first-round press and dispatch cases](../requests.test.mjs) cover the separate interval before submission.
- [Live composition](live.test.mjs) compares an evolving screen offset with a reference station across four editing opportunities and four choices each. Sample 25 times per run. Simulate a hit through changed geometry, selective replacement, an obsolete finish and withdrawal. A separate two-space display checks every half-second boundary through one full 30-second period after an upgrade at 7 s. No real picking, painting or third-party isolation is exercised.
