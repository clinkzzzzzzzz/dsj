# Can the host stay installed when the work changes?

[Phase III assessment](../../docs/research/engineering-readiness.md) · [Approved engineering milestone](../../docs/research/first-milestone.md) · [Approved decisions](../../docs/research-directions.md#phase-iii-decisions)

**Phase III is complete.** The owner approved the revised engineering direction. These fixtures remain disposable. The [later closure failure](review/README.md#close-during-a-file-read) shows how the observer count can return to zero and then rise again. The [product checks](../../docs/research/first-milestone.md#recheck-the-review-failures-in-the-product) require verification through the actual Phase IV integrations.

**Follow-up to [409ac7d](https://github.com/clinkzzzzzzzz/dsj/commit/409ac7de3ee0bad4f19b2515dc811795aaa114b8).** The [independent review trials](review/README.md) reproduce five failures or evidence gaps. The original browser loads below are sequential. The separate selection model never governed the file picker. The original delta assertion supplies an already combined value. Use the new tests for actual partial updates, overlapping loads and repeated interactions.

This disposable experiment links two earlier fixtures, sends their checked meaning across a process boundary and deliberately tries an incomplete input. It uses trusted local examples. It has no equipment access, general work loader or production API.

![Reduced shaft panel in the React host. The two right meters agree on flow but read different shaft speeds.](panel.png)

The panel deliberately shows only shaft and flow information plus an inspection action. It retains the original pump paths and pivot, with fixed diagnostic cards in place of station layout. The full mark comparison below checks the layout change separately.

## Repeat from the repository root

Use Node 22, npm and Chromium. The first two installs supply the earlier reader and Playwright. Only this directory adds experimental dependencies for the second host, bundling and reading the small checked expression subset.

```sh
npm ci --prefix experiments/language --ignore-scripts
npm ci --prefix experiments/water --ignore-scripts
npm ci --prefix experiments/transition --ignore-scripts
npm test --prefix experiments/transition
CHROMIUM=/usr/bin/chromium-browser npm run browser --prefix experiments/transition
```

Use a local Chromium path or omit `CHROMIUM` if Playwright's browser is installed. Optionally set `CAPTURE` to a PNG path. Tested on Linux with Node 22.23.1, npm 10.9.8 and Chromium 156.0.8078.47. The browser test serves two generated bundles on loopback and goes offline before opening the work files. The server stops after the test. Node writes generated modules to a temporary directory and removes it. No device, font or external service is needed during the trials.

Expect nine passing tests, including assertions of counterexamples, and these two browser results.

```text
plain · same URL 1010, new URL 600 · offline data 1010 → 600 · 48 frames · 5 mounts / 5 stops
react · same URL 1010, new URL 600 · offline data 1010 → 600 · 48 frames · 10 mounts / 10 stops
```

## What travels

[The preparation script](handoff.mjs) joins [the language study](../language/water.dsj) and [the twin stations](../composition/twins.dsj). It adds a simulated Boolean input to the entry. Both right pumps initially use the middle shaft. A source edit gives east an alternate shaft on `useBackup`. Another edit moves the east station from x = 20 to 44. The test reopens the source, checks the expression range, undoes the movement and rejects a stale inverse and an invalid alternative unit.

The original check result contains functions and a Map. Structured cloning fails. Ordinary JSON loses the programs. For this known entry we keep six reachable definitions, 28 expressions and their source locations. We compare two ways to deliver those expressions.

- **Generated JavaScript.** Generate a trusted ES module before deployment. Each expression becomes a function over explicit read, choice and operation helpers.
- **Data.** Send JSON with a small tree per expression. [Fixed JavaScript operations](projection.mjs) interpret those trees. No compiler or work-supplied executable is loaded for a file change.

Both reuse the earlier replay for placement, motion and event forwarding. [Node](handoff.test.mjs) checks two revisions × three selector states × 48 quarter-second observations × two deliveries against the earlier checked replay. Each comparison covers 40 marks and four routes. The two deliveries also agree on the selector's actual reads. This is 576 comparisons with shared dependencies. Shared mistakes are possible.

[The browser driver](browser.mjs) first serves a generated module with `Cache-Control: no-store`. After changing the server's bytes at the same URL it imports again in the same page. Only one request reaches that URL. A distinct installed URL obtains the revised module. Both hosts then open the original and revised JSON as local files while offline. Each compares 48 sets of four projected pump records with the earlier replay. The tests check selected DOM readouts, keyboard and pointer activations, a reply after replacement and refusal of an unsupported requirement while the previous panel remains mounted.

Both hosts call the same [mount function](panel.mjs). React development [Strict Mode](https://react.dev/reference/react/StrictMode) exercises extra effect setup and cleanup. The counts cover observer ownership. They cannot establish absence of memory leaks. The browser compares records and selected controls, with one captured image. It makes no claim about equivalent rendering of the entire station, sustained performance or all host policies.

## Three failures worth keeping

1. **Agreement on the wrong input.** The fixture expects explicit `null` for unavailable evidence. Omitting the selector entirely from a full sample makes both the old replay and the new data projection choose 1010 rpm. Explicit unknown yields no reading. After one second both see 600 rpm but the accumulated difference is 101°. The old producer cannot silently satisfy the new input contract. An omitted delta field with a valid baseline is a separate case.
2. **Agreement on the wrong revision.** In [six completion orders](lifetime.test.mjs) for three pending choices, letting each success replace the view ends on the wrong choice in four orders. With the newest choice failing, all six end on an older pending choice. The test's intended policy keeps the original until the latest explicit choice succeeds. Tracking that choice prevents both failures. The browser loads sequentially. The permutation trial is separate.
3. **A replacement that cannot start.** With four open subscriptions and room for four, starting a complete replacement first fails. With eight it succeeds. Stopping first fits four but loses the live session on startup failure. The trial injects failure at each acquisition, buffers synchronous initial values, retires callbacks before closing and checks handle counts. It assumes synchronous, successful cleanup and no sharing between sessions.

[Eight hand-calculated rows](shaft-cases.json) provide an independent expected result for the revised east rotor. Time is in seconds. Advance with the previous illustrated rate of 0.1 degrees per second per rpm, hold through a gap and never infer physical angle. The active input switches at equal values. Zero, loss, recovery and reversal are distinct. The last two cases exercise an unknown selector and recovery. West stays at 600 rpm and east flow stays at 55 m³/h. This is test data, with no proposed file or telemetry format.

**Limits.** The code re-reads a narrow subset of expressions after the old checker. The capability check covers a single synthetic requirement. The tests supply known files, ordered inputs and a local inspection sink. They do not validate arbitrary packages, isolate code, handle every overlapping request or implement an operation channel. The old source ranges and array indexes are local to one revision. Reuse these examples as tests of future code. The helper functions are disposable.
