# Station experiments and reproduction notes

[Graphics analysis](graphics.md) · [Owner-approved direction](../product-vision.md) · [Per-run statistics](station/runs.csv) · [Individual samples](station/samples.csv)

These disposable probes tested a narrow graphics decision. No DSJ implementation, complete authoring application, host SDK, DSL compiler or field equipment was used. A deterministic function supplied flow. The renderer names below identify the tested mechanisms, not guaranteed product support.

## First verify the backend and the pixels

Fedora 44 x86-64, Intel Core i7-8550U, Intel UHD Graphics 620 and NVIDIA GeForce MX150. Node 22.23.2, Playwright 1.63.0 full Chromium 153.0.8010.12 in headless mode, 1280 × 512 CSS pixels, device pixel ratio 1, local HTTP. Dependencies were Three.js 0.187.0 and CanvasKit 0.42.0. Browser and library versions are pinned to the experiment.

| Configuration observed | Result and treatment |
|---|---|
| Default full headless Chromium | ANGLE SwiftShader. No WebGPU adapter returned. Excluded from hardware results. |
| Enable GPU and ANGLE GL | Intel Mesa GL, no WebGPU adapter returned in this check. |
| Also enable Vulkan, normal device discovery | WebGL reported Intel. WebGPU reported NVIDIA Pascal, non-fallback. At 1200 × 480 WebGPU produced a blank frame and the validation error below. At 1280 × 512 the output was corrupted. Excluded from comparisons, including timing. |
| Constrain Vulkan discovery to the Intel driver, same GPU flags | ANGLE Intel UHD 620, OpenGL ES 3.2 Mesa 26.2.8. WebGPU reported Intel gen-9 with isFallbackAdapter false. Verified the expected image and depth pixels. This is the configuration used throughout the measured series. |

```text
Requested allocation size (2334720) is smaller than the image requires (2457600).
```

| Normal discovery, mixed adapters | Intel-only Vulkan discovery |
|---|---|
| ![Corrupted WebGPU surface despite valid geometry](station/mixed-adapters.png) | ![Expected WebGPU image](station/gpubase.png) |

This isolates a configuration difference. It does not identify a fault in a particular driver, engine or browser. A non-fallback adapter and plausible ray hits did not guarantee a usable surface. Do not require customers to set testing flags. Verify normal deployment settings and report missing or unusable capabilities.

**Replication environment.** Use a temporary directory. Install the listed versions and matching Chromium, serve the page and local dependencies on loopback, and do not load external data. Launch the full Chromium channel with the following test configuration on a matching Linux machine. The driver file is system-specific.

```text
VK_DRIVER_FILES=/usr/share/vulkan/icd.d/intel_icd.x86_64.json
--enable-gpu --use-angle=gl --enable-features=Vulkan
```

For another machine, record operating system, physical adapters and drivers, browser version, actual backend and device limits before comparisons. Run the default configuration first. Check Chromium SystemInfo.getInfo, WebGL debug renderer string, CanvasKit surface reportBackendTypeIsGPU, and the actual Three.js backend device adapterInfo. Abort a WebGPU measurement if it silently switched to WebGL. Exclude blank or visibly wrong frames. Browser GPU compositing and rasterization were enabled. The exact hardware split for SVG and Canvas 2D operations is browser-controlled and was not traced.

## Reconstruct the test

1. Use a 300 × 120 local cell, dark background #0b192a. Place the two cells at (0,60) and (300,60) and scale by 2. For 64 and 256 cells use 8 and 16 columns starting at (0,0), with scale 0.5 and 0.25 respectively. The dense cases fill the same viewport with smaller symbols.
2. Draw cubic M48 60 C130 −35 185 155 270 60 with butt ends. Rim width 20 in #60839a, inner width 16 in #163449, highlight width 8 with 14 on and 18 off. Draw housing circles of radii 24 and 21 at (38,60) over the pipe start. Rotate two centered 28 × 6 crossbars 90° apart about that pivot. Use #67fbd2 forward and stopped, #4ec4ff reverse and #f1b454 for the unavailable rotor. Hide the associated bands by matching the inner paint.
3. Bind cell i to flow i. Flow 0 repeats the one-second samples 1, 2, −1, 0, missing, 1.5. Other flows use (1 + (i mod 7)) × 0.25 with negative sign for odd i. Thus they move independently but share a limited set of rates. Multiply by 32 for local units per second. Integrate piecewise constant rates from zero, freezing through loss. Rotate by 3° per unit of accumulated travel. Use absolute replay time, so a slow renderer cannot change the logical result.
4. For SVG change path dash offset to negative travel and update rotor transform and fill. For Canvas 2D clear and redraw each frame with Path2D and equivalent offset. For CanvasKit create a WebGL2 surface, antialiased paths and a fresh dash effect per placement with negative travel reduced modulo 32. Release effects after drawing and flush the surface. Browser stroke paths and the CanvasKit path use the original cubic.
5. For Three.js use an orthographic camera looking down −Z, convert design Y to scene Y, enable antialiasing and use double-sided unlit materials. Sample the cubic at j/96 for j = 0…96. Sum chord lengths. At each sample use the normal to the line between neighboring samples, clamped to the endpoints. Emit the two vertices at ±10 and two triangles per interval. Store length and transverse coordinate ±1. In the node material use the rim beyond absolute transverse 0.8. Inside 0.4 show bright color when the fractional part of (length − travel)/32 is below 14/32. Otherwise use inner paint. Use 64-segment circles and two planes for the rotor. Test WebGL2 and WebGPU separately.
6. For the soft material use the sixth power of the absolute sine of (length − travel) × π/32, scaled by one minus absolute transverse distance. Interpolate from inner paint to flow color. Three.js uses the same strip. The additional SkSL trial draws a 20-unit path rim and an inner indexed strip with offsets ±8 and transverse coordinates ±0.8. Pass distance and transverse value as texture coordinates and supply travel and tint as uniforms. These test comparable controls, not color-managed pixel equivalence.
7. For the batching comparison replace per-placement objects with five repeated meshes for the pipe, two disks and two bars. The shared pipe has per-instance travel and tint attributes. Update instance matrices and colors for the two rotating bars. The comparator uses the same engine, camera, material calculation and hardware with individual objects and a shared pipe geometry. Static matrices need no per-frame rebuild.

## Timings

Use fresh page loads for each count. The **intel** series runs SVG, Canvas, CanvasKit (skia), Three WebGL2 (gl), Three WebGPU (gpu), then WebGPU soft material (gpuSoft). Reverse renderer order in pass 1. Each goes through 2, 64, 256 placements in order. A separate **batch** series compares instanced WebGPU (inst) and ordinary WebGPU in both orders. **effect** repeats the CanvasKit soft case twice. These are short exploratory runs without thermal controls.

Begin at an animation callback. Run 110 updates and discard the first 20. For measured index k from 0 through 89 use logical time k/15 seconds. Warm-up uses indices 70 through 89. This covers all six trace states. It advances simulation by a fixed step per callback, not wall time. Record the difference between consecutive animation callback timestamps and the synchronous duration of evaluation plus draw or submission using performance.now. No screenshots during timed intervals. Capture the last frame after pass 0 for inspection. Timing data are rounded to 0.1 ms. Sort each 90-value series. Use zero-based positions 44 and 85 for median and p95.

| 256 placements | Median interval, ms | p95 interval, ms | Intervals over 33.5 ms out of 180 | Median synchronous work, ms |
|---|---:|---:|---:|---:|
| SVG | 33.3 | 33.4 | 2 | 1.1–1.2 |
| Canvas 2D | 33.3 | 50.0–50.1 | 29 | 1.2 |
| CanvasKit WebGL2 dashes | 16.7 | 16.7 | 0 | 13.2–14.3 |
| Three WebGL2 | 16.7 | 16.7–16.8 | 0 | 12.4–13.0 |
| Three WebGPU | 16.7 | 16.8 | 0 | 9.7–10.1 |
| Three WebGPU soft | 16.7 | 16.7–16.8 | 0 | 10.3–12.2 |
| CanvasKit SkSL soft, separate series | 16.7 | 16.8 | 0 | 10.6–10.7 |
| Three WebGPU ordinary, paired rerun | 16.7 | 16.7–16.8 | 0 | 9.7–10.1 |
| Three WebGPU instanced, paired rerun | 16.7 | 16.8 | 0 | 1.0 |

The threshold is a reporting bin just above two nominal 60 Hz intervals. It is not a product budget. Synchronous work can exceed the corresponding timestamp interval. For example, one SkSL sample took 48.7 ms synchronously. Callback timestamps, CPU execution and the compositor are different clocks and queues. No GPU completion fence, display scanout or photographed input-to-pixel measurement was used. Low synchronous times for SVG and Canvas do not include all subsequent browser work. Longer tests, device traces and real input cadence are needed before setting performance targets.

**Memory.** Chromium Runtime.getHeapUsage after the 256-placement paired runs reported 17.4–17.5 MiB of used JS heap for instancing versus 22.9–23.5 MiB ordinary. These are snapshots with no forced collection. The CSV also records backing storage. Neither is total process, Wasm, driver or GPU memory. Large variation between runs precludes a memory ranking. No longevity test was performed.

## Image and interaction checks

| SVG | Canvas 2D |
|---|---|
| ![SVG baseline](station/svgbase.png) | ![Canvas baseline](station/canvasbase.png) |
| **CanvasKit** | **Three WebGPU** |
| ![CanvasKit baseline](station/skiabase.png) | ![WebGPU baseline](station/gpubase.png) |

At 1.25 seconds compare RGB screenshots with the SVG sample. Count pixels within the union of the two drawn regions, defined by a maximum channel difference from background greater than 12. Report the fraction differing between images by more than 32 in any channel. Canvas 2D differed on 0.02%, CanvasKit 0.58%, Three WebGL2 3.85% and Three WebGPU 3.92%. This is a disagreement detector for this one scale. SVG is a comparator, not ground truth. Mesh sampling, shader edges, antialiasing and color handling differ. No fonts, shadows, arbitrary imported paths, masks, intersecting joins or filters are covered by those numbers.

- **Editing.** Hit-test the two original bends at (316,240) and (916,240). Both resolve to sample 48 and distinct placements. Use four pointer moves from (260,50) to (212,128) on the first control. Rebuild shared geometry at each move, keeping time fixed. Verify the saved control is (106,4) and both placements change. Observed synchronous handler ranges were 0.2–0.7 ms SVG, 0.2–0.8 ms Canvas, 1.1–2.6 ms CanvasKit, 1.5–4.4 ms Three WebGL2 and 1.9–4.1 ms Three WebGPU. The four-event smoke check overlapped a separate exploratory load. It says little about perceived latency or full editor cost.
- **Work-only change.** Serialize the edited fixture, exchange flow0 and flow1, reload the serialized data in memory and verify the first rate becomes −0.5 and the painted colors exchange sides. Reject a second revision with an unknown material before changing the active data. Swap back. Replay 2.5, 3, 4 and 5.5 seconds. Inspect both sides for loss and recovery. The pivot was fixed in the probe. No complete project parser or script extension loader was tested.
- **Spatial check.** At 5.5 seconds on the edited curve, center 28 × 28 × 4 boxes at samples 24 and 72 with Z values +6 and −6. Project both centers, ray-test the pipe and boxes and inspect the pixels. WebGL2 and WebGPU returned the front box then the pipe as nearest objects respectively. Pixels at (190,219) and (415,304) were #db6890 and #163449 on both hard-band paths. A pick alone is insufficient when the surface is corrupted.
- **Batch identity.** In the separate instancing run ray-test each edited midpoint. Instance IDs 0 and 1 map to S0 and S1. Face indices 96 and 95 map to adjacent intervals 48 and 47 at the shared boundary. The ordinary and batched WebGPU screenshots matched byte for byte for base, edit, swap, 2.5, 3, 4, 5.5 and restart. The paired pass-0 end images also matched at 2, 64 and 256 placements.
- **Cold reconstruction.** Request context loss via [WEBGL_lose_context](https://developer.mozilla.org/en-US/docs/Web/API/WEBGL_lose_context) or destroy the WebGPU device, wait 250 ms, load a fresh page and render the original work at 1.25 seconds. The recreated baseline images matched at the comparison threshold. This tests rebuilding from content. It does not prove in-session recovery, cancellation of stale callbacks, or preservation of edits and drafts.

### A stale color that the frame timings missed

In a separate two-placement check, alternate the unedited work between 4 seconds (missing) and 3 seconds (valid zero). On both ordinary Three.js paths the first return to zero restored green bands but left the rotor amber. The first WebGPU zero frame contained 1,124 near-amber pixels on the left. Subsequent returns contained zero. The first WebGL2 count was 1,116. The right placement was independent.

| First return to valid zero | Subsequent return to the same zero |
|---|---|
| ![Amber rotor with green pipe](station/gpuwarm2ref3.png) | ![Green rotor and green pipe](station/gpuwarm4ref3.png) |

Repeat from a fresh page, wait 350 ms, alternate those times three times and wait 150 ms before each reference capture. Replace the rotor’s mutable basic material color with an explicit node color uniform, leaving the pipe logic unchanged. The three zero captures then matched the previously correct zero image byte for byte on both paths. Instance color also passed. This is an observed mitigation. It does not establish an engine defect or a root cause. Include initial transitions as well as steady-state replay in acceptance work.

**Capture latency proxy.** Across 12 alternating updates per baseline and instanced route, request a screenshot immediately after evaluation. Host-side request through PNG receipt took 46–55 ms in the first series, including automation, browser synchronization, encoding and transfer. For ordinary Three.js the first zero reference itself was wrong, so image equality against that reference was misleading. After the explicit uniform change both paths matched their warmed references for 12/12. This experiment cannot resolve actual sensor-to-visible latency. A display trace or hardware measurement is needed.

## Limits of inference

All motion used repeated simple geometry and only a few distinct rate values. Dense tests changed scale with count. They do not establish a general component limit. No Safari or Firefox hardware comparison, long session, low-power mode, operator trial, closed-loop device control, real deployment policies or shared host depth buffer was tested. Keep the earlier [tank measurements](evidence.md#browser-rendering) separate. They exercised text and clipping under different conditions. The probe code and dependencies were kept in temporary research directories outside the repository. The CSV data, captures and procedures here preserve the observations independently of production code.
