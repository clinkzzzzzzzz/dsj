# What the successful station handoff missed

[Architecture review](../../../docs/research/architecture-review.md) · [Original handoff](../README.md) · [Approved decisions](../../../docs/research-directions.md#phase-iii-decisions) · [Product checks](../../../docs/research/first-milestone.md#recheck-the-review-failures-in-the-product)

**These checks pass when the failures reproduce.** They characterize [409ac7d](https://github.com/clinkzzzzzzzz/dsj/commit/409ac7de3ee0bad4f19b2515dc811795aaa114b8). The only change to the existing driver is an optional call after its normal checks on each host. The tested [panel](../panel.mjs), [projector](../projection.mjs), [preparation](../handoff.mjs), earlier tests and host bundles are unchanged. The added cases run in fresh pages served by the same driver. No devices, production code or exchanged executable extensions are involved.

## Repeat from the repository root

```sh
npm ci --prefix experiments/language --ignore-scripts
npm ci --prefix experiments/water --ignore-scripts
npm ci --prefix experiments/transition --ignore-scripts
node --test experiments/transition/*.test.mjs experiments/transition/review/*.test.mjs
export CHROMIUM=/usr/bin/chromium-browser
node experiments/transition/browser.mjs --review
node experiments/transition/review/graphics.mjs
```

Use your Chromium path or omit the export for an installed Playwright browser. Tested on Linux with Node 22.23.1, npm 10.9.8 and Chromium 156.0.8078.47. Expect nine original and twelve additional Node tests. The browser programs use assertions and exit unsuccessfully on a mismatch. The driver starts a loopback server. Review pages go offline after initial load.

## Reproductions

| Check | Method | Result at the reviewed behavior |
|---|---|---|
| [File reads](hosts.mjs) | Let the browser read A's real file. Hold its Promise just before returning its text. Wait for B to install or fail, then release A. Use the actual file input, status, session generation and pump controls. | In plain HTML and React separately, A replaced B in 5/5 successful selections. A also replaced the retained work in 5/5 failed selections. East changed from 600 to 1010 rpm in all 20 trials. These are controlled schedules, with no estimate of field frequency. |
| [Feedback](hosts.mjs) | Click east, then west. Answer west first. Repeat with east, west, east and answer the two east requests newest first. | Both hosts showed West then East. Both also replaced East new with East old. The session generation stayed constant. |
| [Incomplete work](hosts.mjs) | Remove only `TreatmentPlant.east.rightSpeed` from the program list. Confirm a new generation before the first sample. | Both hosts accepted the file. The first evaluation threw `TypeError: Cannot read properties of undefined (reading 'get')`. Zero controls and one observer remained. Explicit reloading restored the panel. |
| [Undo](changes.test.mjs) | Move east from 20 to 44. Reorder east and west with their north and south bindings, leaving `[44,20]` in place. Use the earlier inverse. | The checker accepts west at 20 and east at 460. The original inverse works on the original edit. |
| [Three histories](streams.test.mjs) | Feed the complete selector at seconds 0 and 2. At second 1 supply true, null or no field directly. Test both the old replay and the data projection. | The middle reading is 600, unknown or 1010 rpm. Final readings agree at 600 rpm, with illustrated angles 120°, 60° and 161°. These are display angles, never physical position. |

### Close during a file read

The owner reproduced this further failure on [`82ff7c1`](https://github.com/clinkzzzzzzzz/dsj/commit/82ff7c1251524bfef8085f3900a9536b237482ec). During Phase III finalization a separate run on Linux with Chromium 156.0.8078.47 confirmed all four cases below. It used the unchanged host bundles and a temporary variant of the [review driver](hosts.mjs). The standard `--review` command above covers the earlier cases only.

To repeat, use a fresh page for each host and candidate. In a temporary copy of the review, replace the trial loop and subsequent cases with this sequence using its existing helpers.

1. Run `await load('Start', current)` and `await check(600)`. Confirm four pump controls and one active observer.
2. Run `await hold(old)` for a supported candidate or `await hold(unsupported)` for the rejection case. The file input has started reading A and its text is waiting to be returned.
3. Run `await page.evaluate(() => window.trial.unmount())`. Verify `(await state()).observers` and `await page.locator('button').count()` are both zero.
4. Release A with `await finish(expected)` using the observed status in the table as `expected`. Check the observer count again. If it returned to one, send a sample with `await check(1010)`. Inspect the controls and status, then close the page.

| Host and late candidate | Observed status | Result after closure |
|---|---|---|
| Plain HTML, supported | `A.json` | Reopened with one observer. Four controls reappeared on the next sample. |
| React, supported | `Previous panel retained · Cannot update an unmounted root.` | Stayed unmounted with zero observers, but published an obsolete error. |
| Both hosts, unsupported | `Previous panel retained · Unsupported panel requirements` | Zero observers and no controls. Neither host had a panel to retain. |

These strings identify the failure. In the [integrated product](../../../docs/research/first-milestone.md#recheck-the-review-failures-in-the-product), obsolete successes and failures must leave the closed view, its status, resources and any later mount alone.

## Additional contrasts

- **Load versus status.** Reverse which candidate is unsupported. An old rejection overwrites the B filename with “Previous panel retained” even as B continues to run. This case needs no obsolete successful activation.
- **Completeness.** A duplicate program at the same path yields 600 or 1010 depending on list order. An unknown operation in the unselected arm escapes a successful first frame and throws when selected. The work is deliberately changed after checking. The upstream checker never saw those bytes.
- **Editing.** Split the earlier source into library and client strings. Renaming a public input in only one fails checking. Adding a caller leaves the old patch ranges intact but the old plan incomplete. Recomputing includes the new caller. This is an in-memory split and join, with no filesystem transactions.
- **Range of works.** A third station with a nested choice shows 600, 0, 1010 and unavailable under four input combinations, with six controls and a working new inspection route. Both hosts then accept [two sorting slots](bins.dsj). Replay computes both text marks correctly against a hand-written table across 27 triples. Neither host displays them. The preparation helper always labels the delivery `shaft-panel/1`. The surface only projects pumps with routes. The fixed entry name is another fixture constraint.
- **History.** Two slot histories end with identical text marks but differ in the number of hold entries. In a separate comparison, the [earlier rule evaluator](../../behavior/cooperation/rules.js) can compose a four-second fade after a hold with existing operations. One second after release the light is 0.75 versus 0 without a hold. This evaluator is absent from the delivery path.
- **Actual partial inputs.** The [adapter example](streams.test.mjs) receives raw changes, maintains one selector per binding and compares eight steps with complete observations. Positions are consecutive within a binding. Full samples can reestablish a baseline. Bad quality clears the bit and good quality alone cannot recreate it. Tests introduce gaps, duplicates, late arrivals, invalid data and a return to the same named source. These choices apply to this example only. The two-port ordering example uses constructed histories. It measures no clock skew.
- **Graphics.** The [geometry comparison](graphics.mjs) uses a translated, rotated, nonuniformly scaled rectangle and two clip widths. At four interior or exterior probes per width, the expected hit, SVG target, Canvas pixel and explicit Canvas path-plus-clip hit agree. A path-only test also accepts clipped points. With two inline SVGs deliberately reusing a clip identifier, removing the first changes the second's hit at one probe. Distinct IDs avoid the interference. Setting opacity to zero still leaves SVG hits. Duplicate IDs violate [SVG's uniqueness rule](https://www.w3.org/TR/SVG2/struct.html#Core.attrib). This is a failure to avoid, with no promise about other browsers' handling of that input.

The host trials share the same simulated resource model. React changes how the panel mounts. It supplies no second industrial protocol. The graphics trial uses no text layout, boundary pixels, masks, complex effects, depth or assistive technology. None of the experiments measures throughput, usability or deployment readiness.
