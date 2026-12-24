# Can the property model survive a second author?

[Follow-up report](../../../docs/research/property-composition-review.md) · [First round](../README.md) · [Station](../../language/water.dsj) · [Measurements](../../water/trace.mjs)

From the repository root, with Node 22 and npm, run the first and second rounds together.

```sh
npm ci --prefix experiments/language --ignore-scripts
node --test experiments/values/*.test.mjs experiments/values/review/*.test.mjs
```

Expect 12 original and 12 new passing tests. The new tests alone use the second glob. Only [the revision test](revision.test.mjs) in this folder uses the locked reader dependencies. Tested with Node 22.23.1 and npm 10.9.8. The fixtures stay in memory.

## Browser check

To reproduce the additional [pointer and animation check](gesture.mjs), install the existing water lab dependencies. Set `CHROMIUM` to a compatible Chromium executable. With Playwright's matching browser already installed, omit the variable.

```sh
npm ci --prefix experiments/water --ignore-scripts
CHROMIUM=/usr/bin/chromium-browser node experiments/values/review/gesture.mjs
```

Tested with Chromium 156.0.8078.47 on Linux. The probe opens a local in-memory page. It reads the source position of Station.p2, uses a rectangle in a 2× parent and pauses a Web Animation at +6. Changing scale during the first drag cancels it. A second drag moves 16 CSS pixels, changes the base from 73 to 81, reopens the source and undoes it exactly. Expect screen x 158 → 174. Writing back the displayed coordinate instead yields 186.

The second line gives local translation during replacement, after a hidden edit, after releasing replacement, after releasing both effects, and under two orders of translation and scale. Expect `200, 200, 96, 90, 10, 20`. This tests a chosen handle and controlled browser effects. It measures neither an author's preference nor live rendering performance.

## Other checks

- [Appearance](appearance.test.mjs) combines two themes including omission, two local choices including omission, three equipment states, three alarm states, three pulse results, two focus states and two service states. Inspect two hand-built organizations through the same field descriptions. Compare ranked contributions with explicit rules on one mutually exclusive fill and on separate fill, alarm, focus and service surfaces. Count suppressed **non-fill cues**, ignoring base obscuration. Independent of this comparison, exhaust eight three-state indications. Compare active and unavailable identities under reversed order and removal of one provider. Also check a badge conflict and three hypothetical rotor histories using the original shaft trace.
- [Modes](guards.test.mjs) tries all 16 pairs of rules in which each coordinate follows the other or has a constant in each of two modes. Compare the union of dependencies, one common selector, two independent selectors and observing only mode zero. Separate examples test a self-dependent guard and a solvable but divergent fixed-point iteration.
- [Evidence](evidence.test.mjs) compares copying and indexing fixed lists of 32 unsigned 32-bit source IDs for 4,096 displays. Read every ID back. Vary depth and whether the lists can be shared. Only typed array payloads are counted. Other checks vary one source's validity and compare a summary with its explanations across revisions.
- [Association](association.test.mjs) pairs simulated pressure samples with seven invented descriptions. Compare unit spelling, recognized pressure units and the stated commissioning requirement. An incorrectly labeled eighth example is indistinguishable from the desired input.
- [Concurrent edits](revision.test.mjs) applies two disjoint patches to the existing station. It compares the complete replay of A with the original and A+B with B. Then change only the running flag at sample 4. The expected source depends on whether the instruction names south or refers to the role of train C.

All checks use small, authored counterexamples. The combinations are enumerations, with no frequency assumptions about real works. No new language reader, script execution service, host connector or product code is involved.
