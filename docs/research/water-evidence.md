# Water works · visual record and measurements

[Current assessment](water.md) · [Local run and replay](../../experiments/water/README.md) · [Earlier station evidence](graphics-evidence.md) · [Full archive](water)

## Inspect the frames first

| Diagram · same 1.25 s sample | Spatial section · same P-101 inputs |
|---|---|
| [![Accelerated vector diagram](water/kit.png)](water/kit-2x.png) | [![Section with a CanvasKit layer](water/layer.png)](water/space-2x.png) |
| [2560 × 1440 CanvasKit](water/kit-2x.png) · [Canvas 2D](water/canvas.png) · [Three.js and browser text](water/three.png) | [2560 × 1440 with browser annotations](water/space-2x.png) · [CanvasKit annotations](water/layer.png) · [Moved outlet, reverse, orbit](water/reverse.png) |
| [Animated process](water/kit.webp) · [Edit handles](water/edit.png) · [Zero through recovery](water/states.png) | [Animated orbit](water/space.webp) · [Perspective picks](water/depth.png) · [Excessive bloom](water/bloom.png) |

The two WebPs are nine-second offline seeks, 144 images each, starting at 0.25 s. The standard stills use a 1600 × 900 viewport. High-resolution stills use 1280 × 720 CSS pixels at DPR 2. The two full-size images represent different approaches to annotation. The underlying section is always a Three.js WebGL2 scene. A 2D layer alone did not draw its depth or lighting. No imported machine mesh, texture photograph, background illustration or generated decorative artwork is involved.

![Four-times comparison of vessel edge, text and pump, valve and curve. Rows are Canvas 2D, CanvasKit and Three.js](water/details.png)

**Reading the comparison.** Top to bottom are Canvas 2D, CanvasKit with cached runs, then Three.js with browser text. Left to right are a clipped moving liquid edge, the Chinese state and rotor, the valve join and the return bend. Each crop is 456 × 368 pixels rerendered at 4×. The bend has subtly different dash placement and edge coverage. The Chinese baseline, weight and spacing deserve inspection independently of the curve. No scaling of a previously captured frame was used for these crops.

- [Capture results](water/captures.json) record full-image disagreement against Canvas 2D at 1.25 s. At least one RGB channel differed by more than 32 at 17,952 pixels for CanvasKit and 2,845 for Three.js out of 1,440,000. The warm background dominates that denominator. Browser text is shared by two routes. These counts rank neither fidelity nor font quality. A clean temporary install reproduced the high-resolution, edited, comparison and depth PNGs byte for byte. Its Canvas 2D reference varied by three pixels above the same threshold, changing the two counts to 17,949 and 2,844.
- The title measured 340 design units with the browser and 338.85 with CanvasKit at size 30, weight 730. Both used the same font bytes. Bounds, caret positions and wraps cannot be assumed interchangeable. The browser overlay would also fail a request to put text behind a foreground symbol without another ordering mechanism.
- At 4, 5 and 6 s the 91 × 92 rotor patch changed on loss at 1,500 / 1,547 / 1,523 pixels for Canvas / CanvasKit / Three, then matched the zero patch at the comparison threshold on all three. RPM, flow and valve readings have their own validity. The meter and alarm text outside the patch still need inspection. All three routes passed the same drag, size and binding assertions.
- Three's blade batch at 1.25 s mapped slots 3, 10 and 12 to P-101, P-102 and P-103. In B, the ray through (768, 450) at yaw 0 intersected impeller, shaft, casing in that order. At 0.55 radians the shaft came first. The pixel changed from RGB (225, 224, 187) to (184, 191, 168). The [paired crops](water/depth.png) center that point on each side. This tests solid geometry, with transparent flow and label layers excluded from the ray list. The output changed after editing outlet height to −0.4 and light gain to 1.3. Three's submitted triangle counter went from 185,760 to 186,528 across passes. It includes shadow and composition work.
- A failure worth keeping is the [washed-out section](water/bloom.png). Raising bloom strength from 0.05 to 0.43, radius from 0.24 to 0.48 and lowering threshold from 1.3 to 0.78 obscured vane detail in the final rig. This is a reproducible parameter stress case. It motivates bounded presets and a separate legible reading layer. It does not diagnose a library defect.

### Missing capability and missing measurement

| WebGL2 section with the flow and shaft signals lost | Independently authored Canvas 2D reading view at the same time |
|---|---|
| ![No moving filaments, unavailable shaft and flow, pressure still present](water/space-lost.png) | ![Reduced view explicitly states its limits and preserves pressure and data quality](water/reduced-lost.png) |

The [compatibility probe](water/compatibility.json) launched Chromium with WebGL disabled. The CanvasKit route reported a WebGL2 requirement. The two Three.js routes tested reported context creation failure. The full Canvas diagram and reduced instruments still opened, produced nonuniform screenshots and exposed missing flow, missing total and valid 0.27 MPa at 5.25 s. The same two modes passed those checks in Playwright Firefox 155.0. This checks input meaning and that there was drawing. It provides no cross-browser pixel guarantee. The reduced image above is a deliberate selection, also available on a capable machine. A failed advanced view reports the limitation and allows a manual switch. Switching modes reloads this fixture.

## Machine and method

One Fedora 44 workstation, i5-10400F, one GeForce GTX 1660 SUPER, nouveau, Mesa Vulkan drivers 26.2.5, Node 22.23.1, Playwright 1.63.0 and Chromium headless shell 153.0.8010.12. Three.js 0.187.0 and CanvasKit 0.42.0. All measured pages ran over loopback at 1280 × 720, DPR 1. All fonts were ready before timing. This excludes cold font download, the 7.3 MB CanvasKit Wasm transfer, application startup and initial shader compilation.

| Series | Actual observation | Archived observations and summaries |
|---|---|---|
| Default headless | ANGLE SwiftShader, no WebGPU adapter, browser GPU composition and rasterization disabled. One short pass. | [144 rows](water/default.csv) · [4 runs](water/default.json) |
| Linux Vulkan lab | GPU enabled with the [documented test flags](../../experiments/water/README.md#evidence-replay). ANGLE NVIDIA Vulkan 1.4.354, NVK TU116. WebGPU NVIDIA Turing non-fallback. Browser accelerated composition and rasterization reported enabled. | [3,060 rows](water/vulkan.csv) · [34 runs and recovery logs](water/vulkan.json) |
| Same lab, separate text intervention | Cached CanvasKit digit runs in A and in B's CanvasKit annotation layer. Same GPU checks. | [1,080 rows](water/vulkan-runs.csv) · [12 runs and recovery logs](water/vulkan-runs.json) |

The full works use WebGL2 where indicated. The WebGPU test is separate. A GL context marked GPU-backed by CanvasKit can still end up on SwiftShader. The Canvas 2D series records a separate WebGL probe along with browser feature status. It cannot assign individual Canvas operations to CPU or GPU. No field panel, fanless industrial system, Safari device or mixed-adapter laptop was available here. The earlier [Intel UHD 620 study](graphics-evidence.md#first-verify-the-backend-and-the-pixels) provides a useful hardware reference for a much smaller work. Its throughput cannot be carried over to these images.

### What a row measures

The [runner](../../experiments/water/measure.mjs) opens a fresh page for each mode and load. Pass 0 goes through Canvas, CanvasKit and Three.js in that order, then B with browser and CanvasKit annotations. Pass 1 reverses the full list. Each page warms up for 20 callbacks. The next 90 measured callbacks cover the 12-second trace by index, independent of wall time. Default software uses 36 measured callbacks. The cached-run intervention has its own forward and reverse passes. The separate text, input, recovery and rotor probes do not contribute to the 4,284 rows.

| Load | Work under test |
|---|---|
| static | Render during warm-up, then skip drawing completely. This isolates idle callback scheduling. |
| sparse | Freeze at 1.25 s. Change only P-102 pressure every tenth callback. Redraw the whole picture on those nine measured updates per hardware pass. |
| dense | Full heterogeneous station with changing liquid, rates, letterforms, states, gauges, rotors, clips and alarm. |
| edit | Same trace, with changes to both the first pump X position and the return tangent Y each draw. Excludes input dispatch and handles. |
| repeat | [48 complete pump assemblies](water/vulkan-three-repeat.png) in eight columns. Distinct placement labels and phase offsets, three telemetry sets. A repetition stress case separate from the plant. |
| effects | Entire lit section with animated fields, perspective, shadows, bloom and instruments. Fixed camera in timing runs. |

**Clocks.** CSV callbackMs is the difference between adjacent animation callback timestamps. It can include queuing and refers to the interval ending at this callback. It is neither a GPU duration nor physical presentation latency. syncMs is performance.now elapsed around evaluation, preparation, drawing and submission in that callback. It includes waits in those calls and excludes later browser work. This is a main-thread cost proxy. No CPU cycle or thread utilization trace was taken. The draw flag separates idle rows. A callback timestamp interval can be shorter than the synchronous work recorded beside it.

glMs uses [disjoint timer queries](https://developer.mozilla.org/en-US/docs/Web/API/EXT_disjoint_timer_query) on the measured WebGL2 context around the update, with asynchronous collection after the series. Missing or disjoint results are left blank. In B only the scene context is queried, even with a second GL annotation surface. A query can include gaps and contention. It cannot measure the other surface or final compositor. No screenshot is taken during the timed intervals. Values are rounded to 0.001 ms for storage. Browser clocks have more limited precision. The JSON arrays hold count, median, p95 and maximum, using nearest ranks rounded up. Sync distributions include only draws. The reporting bin over 33.5 ms follows the earlier station comparison. None of these bins defines acceptance.

### Hardware observations

Numbers are milliseconds. A range spans two per-pass statistics. The first CanvasKit series uses whole, variable-weight paragraphs, with unused paragraphs released. The cached path is the interactive default. Only B's annotations change between its three rows.

| Work | Median sync | p95 sync | Median GL elapsed |
|---|---:|---:|---:|
| Sparse · Canvas 2D | 1.8 | 2.0–2.1 | — |
| Sparse · CanvasKit whole | 8.3 | 10.3–10.5 | 3.90–3.96 |
| Sparse · CanvasKit runs | 7.1–7.3 | 10.0–10.4 | 3.90–3.94 |
| Sparse · Three | 2.5 | 3.1–3.2 | 4.08–4.15 |
| Dense · Canvas 2D | 1.4 | 1.9 | — |
| Dense · CanvasKit whole | 9.4–9.5 | 28.2–28.9 | 1.77–1.79 |
| Dense · CanvasKit runs | 5.9–6.1 | 11.1–11.4 | 1.74–3.82 |
| Dense · Three | 3.3–3.4 | 4.2–4.9 | 1.89–1.91 |
| Edit · Canvas 2D | 1.4–1.5 | 1.9–2.1 | — |
| Edit · CanvasKit whole | 9.4–9.7 | 28.5–28.9 | 1.76–1.77 |
| Edit · CanvasKit runs | 6.0–6.2 | 11.2–11.3 | 1.75–1.78 |
| Edit · Three | 4.2 | 5.7–6.1 | 1.94–1.95 |
| Repeat · Canvas 2D | 4.8 | 5.8 | — |
| Repeat · CanvasKit whole | 18.5–19.0 | 28.4–28.8 | 4.02–4.78 |
| Repeat · CanvasKit runs | 19.6–21.4 | 21.9–23.3 | 1.08–4.01 |
| Repeat · Three | 6.1–6.2 | 6.8–7.3 | 0.70–1.92 |
| Section · browser | 2.3 | 2.6–2.8 | 2.14–5.17 |
| Section · CanvasKit whole | 4.9–5.2 | 12.1–12.5 | 4.35–5.45 |
| Section · CanvasKit runs | 3.5 | 6.0–6.1 | 2.32–4.44 |

All hardware callback medians were 16.7 ms, including the idle control. Callback p95 was 16.7–16.8 ms except the CanvasKit repetition rows at 33.3–33.4 ms. No hardware interval exceeded 33.5 ms. That bin alone hides the tail. Intervals of at least 33 ms occurred 40/180 times for whole paragraphs on repetition, 47/180 with cached runs and once during whole-paragraph editing. The latter also recorded a 35.5 ms synchronous update. The section's large between-pass GL spread with the same scene is a reason to avoid GPU rankings without clock, queue and thermal traces.

The Canvas reference is competitive here. The ordinary station ended the first dense Three pass at 459 calls and 221 geometries, with 18 blade slots. The repeated scene used 288 slots but still issued 2,067 calls for all geometry. Thus the [earlier instancing gain](graphics.md#what-the-measurements-change) has a narrow interpretation. Real equipment includes many unbatched parts. The CanvasKit path did extra text work and the Three path relies on a separate browser text layer. These are the costs of these implementations. There is no controlled claim about optimal engine speed.

### Default headless observations

| Work | Callback median / p95 / max, ms | Over 33.5 ms out of 36 | Median sync, ms |
|---|---|---:|---:|
| A · Canvas 2D | 16.7 / 16.8 / 16.8 | 0 | 1.7 |
| A · CanvasKit whole | 66.6 / 83.3 / 83.4 | 36 | 10.6 |
| A · Three | 49.9 / 50.1 / 50.1 | 21 | 4.1 |
| B · browser labels | 766.6 / 783.4 / 800 | 36 | 2.7 |

B could allocate its surfaces and draw under SwiftShader. The callback and synchronous columns show why checking API presence or submission time alone would give the wrong deployment advice. These rows say nothing about industrial GPU speed. For a mandatory inspection task expose the unavailable advanced capability. For a monitoring task keep signed numbers, current quality and pressure in a lighter presentation.

## Typography changed the outcome

[CanvasKit](https://skia.org/docs/user/modules/quickstart/) requires explicit ownership of Wasm-backed objects. The fixture deletes transient path effects and builders, sweeps paths and paints, and deletes paragraphs, surfaces and GL resources on teardown. It registers one pinned variable font for the page. We tried three text policies in [an extended moving view](../../experiments/water/residence.mjs). Every 60 draws the runner collects JS garbage, reads CDP heap statistics and records the Wasm buffer length. Time advances at 1/30 s per draw. The probe stops a case after the first observation above 512 MiB as a local resource precaution.

| Text policy | First 60 frames | Final checkpoint | What changed visually |
|---|---:|---:|---|
| [Whole variable-weight strings](water/shape-whole.png) | 128 MiB | 550.69 MiB at 600 | Intended weights. Approximately 48 live cached paragraphs. |
| [Drop explicit variation](water/shape-plain.png) | 128 MiB | 128 MiB at 720 | Very light type. At 1.25 s, 20,231 pixels changed above the comparison threshold. |
| [Cached digit and non-digit runs](water/shape-runs.png) | 128 MiB | 128 MiB at 720 | Same PNG bytes as the whole-string frame at 1.25 s. Cache reached 191 entries by frame 360. |

[Raw checkpoints](water/residence.json) show capacity, **not** native live allocation or process RSS. The growable buffer can retain a high-water mark. Limited JS heap change, releasing unused paragraphs and a small cache count failed to predict capacity. Dropping the variation request and caching shaped runs both changed the outcome. These controls implicate this text path, without establishing an allocator, font, browser or engine fault. The 256-entry cache splits only the tested numeric convention. Arbitrary kerning, locale shaping, changing fonts, many colors and a churn of previously unseen labels need separate checks.

There is a real trade-off. Reusing runs improved synchronous cost during dense changes but multiplied draw operations on repeated labels. Independent remounts still grew the cached path to 221.25 MiB. A long-lived installation needs a native allocation trace, bounded sharing across work revisions and a separate static-font control before adopting this strategy.

## Input, rebuilding and earlier failures

**Interaction and data capture.** Eight automated clicks per A path select pump centers in turn on a paused page. Handler time including redraw ranged from 1.6–2.0 ms Canvas, 6.0–7.5 ms CanvasKit whole, 6.5–8.8 ms cached and 2.3–5.1 ms Three. Event timestamp to the first listener was usually below 1 ms, with one 43.2 ms Canvas outlier. The sample is too small to attribute it. For a separate data check, build references at 5 and 6 s, wait 150 ms each, then alternate eight seeks and request a PNG immediately after each. All 40 captures across A and browser-annotated B matched their respective warmed references above the comparison threshold. Host dispatch to PNG receipt medians were 71.8, 93.3, 75.0, 75.0 and 121.8 ms for Canvas, whole, cached, Three A and B respectively. This includes automation, rendering, synchronization, encoding and transfer. A display trace or camera is still needed for physical data-to-visible latency.

**Resource lifetime.** In one page retain the work and selected replay time 7.5 s, with P-101 moved to X 623 and the spatial outlet set to Y 0.8. Dispose and recreate the visible resources six times. Compare the resulting image each time. The CDP used JS heap figures below follow explicit JS collection after the screenshot. The mount interval ends at synchronous submission and excludes the original download.

| Route | Mount range, ms | JS heap first → last, MiB | Wasm capacity first → last, MiB |
|---|---:|---:|---:|
| Canvas | 3.2–4.8 | 1.54 → 1.64 | — |
| CanvasKit whole, re-register every time | 125.4–162.5 | 3.41 → 3.61 | 128 → 221.25 |
| CanvasKit whole, page provider | 116.2–135.3 | 3.42 → 3.61 | 128 → 128 |
| CanvasKit runs, page provider | 161.5–188.0 | 3.43 → 3.62 | 128 → 221.25 |
| Three A | 41.0–50.7 | 4.98 → 5.47 | — |
| Three B, browser labels | 131.7–165.4 | 8.74 → 9.33 | — |

All 36 remounts reproduced their edited reference at the stated threshold. After the six cycles for each GL case the runner also requested [context loss](https://developer.mozilla.org/en-US/docs/Web/API/WEBGL_lose_context), verified the display was withdrawn, then explicitly rebuilt using fresh canvases in the same page. All five returned to the reference including both whole-font policies. The first laboratory handler used an ineffective event property. The tested version uses an event listener. Automatic restoration, a simultaneous failure of both contexts, driver reset and an operation in flight remain untested. The browser demo stops on loss. Rebuilding is explicit in the harness. Slight upward JS drift and much larger Wasm changes warrant a longer soak.

**Station regression probe.** [Source](../../experiments/water/rotor.mjs) · [48 color checks](water/rotor.json) · [Historical corruption and stale color](graphics-evidence.md). The original disposable scene was unavailable. Reconstruct two crossed rotors, station colors and positions at 1200 × 480 and 1280 × 512. Use Three's WebGPURenderer with forced WebGL2 and separately verified WebGPU. Run mutable basic colors and explicit node uniforms in fresh pages, begin missing, wait 350 ms, then render three missing/valid-zero pairs waiting 150 ms per screenshot. Check both rotors and background against independent expected colors. First zero returned 1,124 near-green pixels on WebGL2, 1,116 on WebGPU and zero near-amber pixels on both. All checks passed, including the basic case. The four WebGPU devices reported destroyed on deliberate teardown. No in-place WebGPU recovery was tested.

The present machine has only one graphics adapter. A smaller reconstruction without the original strip, a different driver, and a headless shell cannot disprove either earlier failure. The old Intel-only discovery constraint and explicit uniform remain observed mitigations on the prior configuration. Their root causes are open. Retest the full draw sequence with matching mixed adapters and compare the very first transition independently of any warmed reference.
