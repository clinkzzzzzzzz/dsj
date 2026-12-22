# Water studies · disposable graphics lab

Two original works for [DSJ PR #1](https://github.com/clinkzzzzzzzz/dsj/pull/1). See the [architecture assessment](../../docs/research/water.md), [captured evidence](../../docs/research/water-evidence.md) and [owner-approved vision](../../docs/product-vision.md). These experiments are separate from product code. The controls, paths, trace, APIs and dependencies are research fixtures. There is no connection to equipment.

## Run locally

Use Node 22.23.1 or a compatible recent Node 22, npm and curl. From the repository root run

```sh
cd experiments/water
npm ci
npm test
npm start
```

Open [the diagram](http://127.0.0.1:4173/) or [the cutaway](http://127.0.0.1:4173/?mode=space). Stop with Ctrl+C. No build or browser extension is needed. The first launch downloads a 17.8 MB [Noto Sans SC variable font](https://github.com/google/fonts/tree/a85815a42757630ce188fdad368c2dfc444d4773/ofl/notosanssc) under the [OFL](https://github.com/google/fonts/blob/a85815a42757630ce188fdad368c2dfc444d4773/ofl/notosanssc/OFL.txt). The loopback server checks its pinned SHA-256 and caches it in ignored `output/`. For an offline demo, prepare dependencies and the same font file in advance. All browser requests then stay local. All graphics, including the machinery, light rig and textures, are procedural.

Use a desktop browser. The render targets are sized at mount. Reload after a device scale or window size change. The work picker reloads the page and resets edits. Optional `&t=1.25` opens a paused frame with the controls below the picture. Omit the time for interactive sizing and playback.

| Link | What executes |
|---|---|
| [A · kit](http://127.0.0.1:4173/?mode=kit) | CanvasKit 0.42.0, Wasm, WebGL2, paragraphs with cached digit runs |
| [A · three](http://127.0.0.1:4173/?mode=three) | Three.js 0.187.0, WebGL2 and stencil, orthographic paths and instanced blades, browser text layer |
| [A · canvas](http://127.0.0.1:4173/?mode=canvas) | Canvas 2D with Path2D and browser text. Try this without WebGL. |
| [B · space](http://127.0.0.1:4173/?mode=space) | Three.js WebGL2, float color buffers, shadows and bloom with Canvas 2D annotations |
| [B · layer](http://127.0.0.1:4173/?mode=layer) | Same Three.js viewport, CanvasKit WebGL2 annotation surface |
| [B · reduced](http://127.0.0.1:4173/?mode=reduced) | Readings, direction and quality on Canvas 2D. No spatial interaction or WebGL. |

### Five things to try

1. Pause and scrub to 1.25, 4, 5, 6, 8 and 9 seconds. Compare the P-102 alarm, P-101 zero, missing and recovered zero, the reversal, and the separate TK-02 outage. The trace repeats every 12 seconds while accumulated motion continues. Scrubbing seeks within the first period.
2. Select P-101 in A. Enable **Edit handles**. Drag the pump a little to the right, change **Size**, pull the lower orange handle up to edit the cubic, then move the handle on TK-02. Port connections follow within deliberately narrow bounds. Reset restores the initial work. Pump hit regions include the label area. In Three.js the blade ray test runs first.
3. While paused at 1.25 s change **Flow** from A to C. The branch now shows a valid zero. The shaft still sees 1380 rpm and the total still comes from the three original meters. This intentionally inconsistent authoring preview exposes independent bindings. Use the inspector below the picture. The default edit target without selection is P-101.
4. In B drag horizontally to orbit, click a solid part, adjust **Light** and **Tint**, then release **Outlet Y** to rebuild the route. Reverse flow has its own blue palette. Try the same edit at 5 s. Always read the signed instruments. The animation is stylized and can alias at low frame rates.
5. To compare a static frame across modes, add `&t=1.25`. In the browser console try `lab.zoom(1272,677,4)` in A and `lab.zoom()` to return. Try `lab.turn(0.55)` and `lab.pick(0.48,0.5)` in B. The zoom hook is for image probes. Edit at normal scale. The probe object is local to this page.

## Evidence replay

Run commands in this directory. Playwright 1.63.0 and pngjs 7.0.0 are locked. The scripts start their own temporary loopback server. Use the binaries installed by Playwright or set `CHROMIUM` and optionally `FIREFOX` to matching executables. For example, the recorded Chromium was the Playwright headless shell. Allow time for the browser downloads.

```sh
npx playwright install chromium --only-shell
npx playwright install firefox
node compatibility.mjs --firefox
node measure.mjs
node capture.mjs
node rotor.mjs
```

These are default browser settings except the deliberate Chromium WebGL-disabled check in `compatibility.mjs`. Omit `--firefox` for Chromium alone. Check the actual renderer, support and captures before interpreting a run. Scripts requiring a missing backend can fail explicitly. On software paths B can be very slow. The focused rotor probe records a missing WebGPU adapter as unavailable.

For the separate Linux lab configuration below, use a suitable dedicated test environment. The `--vulkan` switch passes `--enable-gpu --use-angle=vulkan --enable-features=Vulkan --ignore-gpu-blocklist` to a fresh headless test browser. This overrides normal browser safeguards and is solely for the local experiment. It is neither a deployment recipe nor evidence of default hardware support. The measurement runner rejects known software renderer strings for this series. Check the device details yourself on other drivers.

```sh
node capture.mjs --vulkan
node capture.mjs --vulkan --movies
node measure.mjs --vulkan
node measure.mjs --vulkan --runs
node residence.mjs --vulkan
node rotor.mjs --vulkan
node check.mjs
```

- Capture writes full views, zoom crops, edits, state comparisons, depth checks and diagnostics. The optional movie pass needs FFmpeg with libwebp_anim. It seeks 144 samples at 16 frames/s from 0.25 s, leaving temporary PNGs and two animated WebPs. These are offline sequences. Look at live motion for responsiveness.
- Measurement writes CSV observations, JSON summaries and first-pass end frames. Run one job at a time. The original comparison uses `text=whole` for CanvasKit. The second run with `--runs` isolates the revised cached text path used in the interactive demo. The longer memory probe additionally uses `text=plain`, which drops explicit variation settings and loses the intended weights. `freshFont=1` forces per-mount registration. Limit long sessions with these diagnostic modes. Wasm capacity grew significantly in some cases.
- The rotor probe is a separate reconstruction of the earlier transition, using Three.js WebGPURenderer on WebGL2 and WebGPU. It saves a PNG on a failed color check. Use the Vulkan run last to reproduce the archived rotor log.
- `node check.mjs` recomputes the committed summaries and checks their recorded outcomes. `node check.mjs output` checks a complete local series against the same invariants. Device-specific differences are findings to investigate. Timing magnitudes have no pass threshold.
- See the [measurement protocol](../../docs/research/water-evidence.md) for the exact clocks, sequence, exclusions and file meanings. Generated outputs and dependencies are ignored. Only selected evidence is copied into the research archive.

## Scope of the source

[trace.mjs](trace.mjs) holds data, configuration and derived behavior. [study.test.mjs](study.test.mjs) checks it against small fixed property recipes. [plant.mjs](plant.mjs) combines reusable assemblies and hand-authored site geometry. [drawing.mjs](drawing.mjs), [skia.mjs](skia.mjs), [planar.mjs](planar.mjs) and [curves.mjs](curves.mjs) expose differences in drawing cost and responsibility. [spatial.mjs](spatial.mjs), [flow.mjs](flow.mjs) and [instruments.mjs](instruments.mjs) separate solid geometry, specialist effects and operational readings. [lab.mjs](lab.mjs) ties them to the controls and replay hooks.

This is a trusted local sketch. Templates and artwork are functions. No generic document loader, imported artwork, multi-user editing, expression parser, live provider, command path, automatic session migration or production fault policy is supplied.

### Review corrections

The archived measurements and movies are from 53ba395. For the original replay use that revision. In the corrected trace, XV-04 stays open at 4 s and closes at 5 s with the same zero flow. At 9 s valve feedback is unknown despite a valid reverse flow. P-101 independently loses pressure at 9 s. The needle disappears, the pressure beacon turns off and the flow field uses fixed brightness while signed flow and RPM continue. At 10 s pressure is a measured zero.
