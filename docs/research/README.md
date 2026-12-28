# DSJ technology selection and architecture feasibility

20 December 2026 · Independent technology study

**Historical Phase I study.** The recommendations and validation order below record the original investigation. For current project status see the [project overview](../../README.md), [approved Phase III decisions](../research-directions.md#phase-iii-decisions) and [Phase IV engineering sequence](first-milestone.md#order-of-work).

**Domain language research** · [A language for declaring a working picture](domain-language.md) · [Compare three sources and replay the edits](../../experiments/language/README.md)

**Authoring research** · [What an author saves when a pump moves](authoring.md) · [Candidate documents and editing trials](../../experiments/authoring/README.md)

**Phase I graphics review** · [Two water works and the revised recommendation](water.md) · [Visual comparisons and measurements](water-evidence.md) · [Run the experiments](../../experiments/water/README.md)

## 1. Decision brief

**Validate a TypeScript browser kit with native SVG for editable 2D, a small expression compiler, and a framework-independent Player.** Use Canvas 2D as the performance challenger. Choose React for the Designer shell only if the team values its inspector and application UI ecosystem. A Vue shell would leave the important decisions intact. Keep the Player usable from a plain HTML page.

**Historical scope.** This first study used the research brief before the owner committed the [Product Vision](../product-vision.md). Its stack and delivery suggestions record the original hypotheses. The vision defines independent work updates and standalone use without a separate Player product. Read the [technical plan](technical-plan.md) and [graphics study](graphics.md) for the subsequent reassessment. No production changes, architecture approval or field qualification are implied.

| Decision worth making first | Evidence and consequence |
|---|---|
| Retain author source and exact dependencies | An innocent library edit can change a later export in the experiment. Preserve omission, comments, formulas and selected content together. |
| Separate input quality from numeric value | An unavailable level can expose a convincing default. Recovery to the same number must still change the display. |
| Establish workload and browser targets before choosing a permanent renderer | On this machine, Firefox median frame intervals for 800 SVG tanks went from about 17 to 49 ms when updates rose from 5% to 100%. Canvas stayed near 17 ms with little CPU margin. |
| Set the trust model before promising a single execution engine | Both browsers loaded a same-origin JS module under a restrictive policy and blocked dynamic function construction, blob modules and WebAssembly compilation. An editable file and an installed application have different execution privileges. |
| Make the smallest complete work portable | A text-authored tank edited visually, built offline, reopened without the author's library and replayed in two hosts exposes more risk than a gallery of built-in widgets. |

**Strongest alternative.** If representative projects continuously redraw dense fields, start with Canvas 2D and a retained scene model, using HTML for text editing and optional SVG for editor handles. If the actual visual requirement is shader effects or true depth interaction, evaluate a GPU renderer against that requirement before committing to either 2D path.

## 2. Product interpretation

DSJ should let an illustrator define how a pump looks, a developer express how it reacts, and a scene author connect that definition to real resources. An integrator should be able to substitute a simulator for a site adapter without redrawing the pump. A text-only author should be able to ship the same work.

Three conflicts dominate feasibility.

* **A visual edit has to be a source edit.** Dragging a formula-driven edge could destroy the formula. Showing the computed value is safe. Replacing the expression needs explicit intent.
* **A plausible picture can be wrong.** A good reading of zero, a missing reading, a configured fallback, a rejected operation and a stopped pump can all look identical in a naive design. Their origin must survive to pixels and diagnostics.
* **Creative freedom competes with portability.** A custom shader, system font, linked SVG or host script can make a work attractive on one machine and impossible to reproduce elsewhere. Make such dependencies visible at build time.

Keep device protocols, authority to operate, automation, reporting, fleet management and hosting outside DSJ. Browser authoring and playback take priority. Mobile layout, native desktop, unattended control and a distribution service add no useful evidence to this selection.

## 3. What the previous experiment established

The snapshot is [yushun1990/dsj at 62ec8d9](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/README.md). “Implemented” below means a production code path exists. “Measured” refers to §4. Reported historical tests have a separate label.

### Two PRs with different decision states

[PR 239](https://github.com/yushun1990/dsj/pull/239) merged 12 documentation files on December 15. The [composition example](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/docs/architecture/adr-component-authoring-model.md#o4-两座站里的四台完整泵) traces two Stations, each containing two complete Pumps. A station consumes a view intent and explicitly routes an operation. The example demands correct read provenance, routing and local drafts through two levels. It is an excellent counterexample to copying layers or indexing state by station ID alone.

[PR 240](https://github.com/yushun1990/dsj/pull/240) merged 13 documentation files the same day. Its [final scope page](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/docs/reviews/cam-t/README.md) records CAM-ARCH as accepted **in the old project**, tank scope review active and implementation unstarted. The [first review](https://github.com/yushun1990/dsj/pull/240#pullrequestreview-6347775806) and [follow-up](https://github.com/yushun1990/dsj/pull/240#pullrequestreview-6349355401) sharpened four acceptance cases. Approval to proceed, implemented behavior and product acceptance remain separate. Neither PR establishes a new DSJ commitment.

### Code and workflow audit

| Path inspected | What exists and where it breaks | Transfer judgment |
|---|---|---|
| [Palette](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/src/features/component-library/layers/ComponentAuthoringPalette.tsx#L263), [history](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/src/editor/use-document-history.ts), [viewport](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/src/renderer/SceneRenderer.tsx) | A user can draw, copy geometry, transform selections and group changes into transactions. The palette computes bounds and copies visual layers. A copied layer carries no live child contract. | Adapt gesture tests and one-gesture undo. Give “detach copy” and “place instance” separate meanings. |
| [Tank](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/src/persistence/sample-tank.ts#L162), [overlay](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/src/component-system/visualRuntime.ts), [paint](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/src/component-system/CompositeComponentVisualRenderer.tsx#L39) | Scale 0.65 and label 65.0% are authored constants. The comparison uses literal 85. Transform contributions add or multiply and visibility gates. Gradient selection can override a new solid fill. | A sample picture proves little about continuous authoring. Resolve a complete paint value and a bottom-anchored extent, with explicit zero and missing cases. |
| [Text](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/src/scene/scada-dsl.ts#L14), [evaluator](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/src/scene/scada-dsl-semantics.ts#L557), [compiler](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/src/scene/scada-dsl-runtime.ts#L164), [propagation](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/src/scene/scada-dsl-propagation-session.ts#L83) | Source spans, short-circuit logic, finite arithmetic, dependency indexes and cycle checks exist. Text roots are self and device. Underlying references also support external members. “Compile” builds lookup plans and still evaluates expressions. | Preserve semantic tests. Avoid parallel writable plans, privileged primary-device syntax and device assumptions in reusable components. |
| [Value resolution](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/src/runtime/effective-component-props.ts), [override deletion](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/src/runtime/component-property-store.ts#L118), [source diffs](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/src/runtime/preview-scada-semantics.ts#L92) | Source disappearance is detectable. Removing a derived override can expose a legacy binding, authored fallback or default. The [historical audit](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/docs/reviews/cam-t/source-audit.md) reports a missed final notification on equal-value recovery. | Compare quality as well as value at the consumer. Omission is a source fact. Loss of a connected input is a runtime fact. |
| [Preview](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/src/renderer/SceneNodeRenderer.tsx#L80), [standalone](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/src/features/runtime/standalone-work-runtime-core.ts#L138), [startup](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/src/runtime/preview-runtime.ts#L281) | The editor node takes a preview lease. Standalone explicitly attaches compiled semantics and supports optional sources, primary resolution and dispatch. Acquisition unwinds on failure. The editor lease alone cannot demonstrate semantic parity. | Share one activation path with replaceable capabilities. Preserve reference-counted release where readers really share a resource. |
| [Transfer](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/src/packages/scada-work-transfer.ts#L67), [work admission](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/src/packages/scada-work-package.ts#L30), [portable capability](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/src/packages/portable-user-component-capability.ts) | Direct scene types resolve from inventory, missing or ambiguous choices fail, and a scoped registry helps isolate work. Validation supplies a placeholder renderer. Portable user definitions with actions or events fail activation. | Traverse transitive references from pinned content. Validate without display code. No evidence that the four-pump interaction can ship through this path. |
| [Layer method execution](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/src/runtime/controlled-layer-method-engine.ts#L211), [3D spike](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/spikes/m10a-rendering/README.md) | QuickJS limits stack, memory and execution time for layer-method trials. Three/R3F experiments are isolated from production. | Reuse adversarial fixtures, cleanup cases and measurement discipline. Neither proves portable scripting or production 3D. |

The historical [source audit](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/docs/reviews/cam-t/source-audit.md) also reports a changed label after repacking against a modified library and identical blue pixels after several fill changes under a gradient. I verified the corresponding lookup and paint precedence in source. I did not rerun those two historical browser/export tests. The authoring lessons apply across languages. Reuse examples, fixtures and algorithms selectively after checking rights. I found no root license in the old snapshot. The new repository's MIT license alone does not establish permission to redistribute earlier files.

## 4. Disposable experiments

### Workload and methodology

Fedora 44 x86-64, Core i7-8550U, Node 22.23.2, Playwright 1.63.0 matching cached headless Chromium 153.0.8010.12 and Firefox 155.0. Chromium WebGL reported ANGLE SwiftShader. Firefox reported a generic Intel string, insufficient to confirm hardware acceleration. None of these observations qualifies industrial PCs.

A 1200 × 800 viewport at device pixel ratio 1 held 100 or 800 tanks in 40 columns. Each had a rounded background, clipped moving liquid, threshold color and percentage text. Each changing tank advanced one point per animation callback with a different starting phase. Dense changed every tank. Sparse changed 40 of 800, one column. SVG mutated selected attributes and text. Canvas redrew the whole surface. Konva 10.14.0 explicitly drew one non-listening layer with native clipping through its internal context. No React, selection, data transport or DSL cost was included.

Two passes reversed renderer order. Each discarded 10 intervals and sorted the next 60. Values below are **median / 95th percentile frame intervals in ms**, rounded, showing both runs as ranges where useful. The median uses the upper middle sample. These are animation callback timestamps, independent of the synchronous mutation/draw timer. They do not measure GPU completion, display delivery or input latency. [Browser timing behavior](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame).

| Browser and change load | SVG | Canvas 2D | Konva |
|---|---:|---:|---:|
| Chromium, 100 dense | 16.7 / 16.7 | 16.7 / 16.8 | 16.7 / 16.7 |
| Chromium, 800 sparse | 16.7 / 16.7 | 16.7 / 16.7 | 16.7 / 33.4 |
| Chromium, 800 dense | 16.7 / 33.4 | 16.7 / 16.7 | 33.3 / 33.4 |
| Firefox, 100 dense | 16.5–17.1 / 17.2–17.4 | 16.6 / 17.2–17.4 | 16.5–16.6 / 17.3–17.4 |
| Firefox, 800 sparse | 17.1 / 33.0–33.2 | 17.1 / 17.2 | 33.3 / 34.2 |
| Firefox, 800 dense | 49.4 / 50.5–50.6 | 17.1 / 17.1 | 33.3 / 50.4 |

Firefox dense SVG spent about 7 ms synchronously updating attributes and text, yet intervals reached 49 ms. Canvas took about 16 ms synchronously at a 17 ms interval. In sparse Chromium, SVG mutation took 0.2–0.4 ms median against 3.6–3.8 ms for full Canvas redraw. An update-loop timer alone would mislead. Test text cadence separately from fluid motion. Static layer caching, partial redraw, optimized text, hit regions, high DPI and filters could change the ranking. Different text metrics and clip implementations make these comparable workloads, not identical pixel output. PixiJS 8.24.0 initialized and submitted a circle in both browsers. This smoke test supplies no comparative speed or fidelity claim.

### Additional checks

* **Author manipulation.** At DPR 2 in a shadow root, a nested SVG with viewBox scaling, rotation, translation and unequal scales passed center hit tests before and after a simulated 40 × 30 CSS-pixel move in both engines. Inverse parent screen matrices yielded bounding-center error below 0.004 CSS pixels. One rectangle proves coordinate feasibility only. Real pointer capture, singular matrices, text composition and multi-select remain open.
* **Observation lifecycle.** I invoked the old PreviewRuntime directly with an empty node array and two instrumented sources. Both started. Double release stopped high then level once each. Throwing on high startup stopped level and left the runtime inactive. This reproduces R2 and the R1 coupling with synthetic sources. Partial allocation inside a provider still needs its own cleanup test.
* **Numerical boundary.** I called the old semantic evaluator's multiplication on 8,500 ratios formed as integer × 10⁻⁴ for integers 1501…10000 and compared with the same integer × 10⁻². There were 2,101 unequal results, 1,053 below. Moving the decimal exponent of the ratio's shortest decimal representation gave zero differences on this set. This reproduces R3. It gives no general guarantee for rounded telemetry, arbitrary conversions or near-boundary noise.
* **Text preservation.** One jsonc-parser 3.3.1 edit replaced four characters at offset 16. The result exactly matched replacing `1.00` with `42` while preserving CRLF, comments, formula, trailing comma and vendor field. Restoring the lexeme recovered the source. A duplicate-key object returned zero parse errors. Add an explicit duplicate check. This was a token test, not a Designer round trip.
* **Execution policy.** With a loopback page serving `default-src 'none'; script-src 'self'`, both engines returned 6 from an external module, EvalError from Function, TypeError from a blob import and CompileError from compiling a minimal Wasm module. An initial automation evaluation could construct a function, so I discarded it and ran the actual test from a page-loaded script. This establishes a deployment constraint, not a security assessment of a sandbox.

The [experimental evidence](evidence.md) includes raw measurements, setup details and reproduction instructions. Disposable probe code is excluded. Reproduce on target hardware before setting budgets. No full Designer, nested product runtime, AI quality trial, operator test, Safari pass or production deployment was conducted.

## 5. Rendering and visual growth

### Capability map

N = native to the browser API or named library. E = established companion/tooling. C = bounded custom work. H = substantial engineering with ongoing fidelity or performance cost. X = this surface cannot supply the requested behavior alone. Entries assess a practical implementation, not guaranteed performance. Combined labels separate distinct parts of the row.

| Capability | Native SVG | Canvas 2D | Konva | Fabric | PixiJS | CanvasKit |
|---|---|---|---|---|---|---|
| Paths, Béziers, affine transforms | N | N | N | N | N | N |
| Nested objects and hit targets | N | C hierarchy, N path tests | N | N | N | C hierarchy and picking |
| Manipulation handles / snapping | C / C | H / C | N / C | N / C | H / C | H / C |
| Render text / edit with IME | N / C overlay | N / C overlay | N / C overlay | N / N IText | N / C overlay | N paragraph / H |
| Clip / soft alpha mask | N / N | N / C offscreen | N / C | N / C | N / N with backend caveats | N / C |
| Gradients, shadows, blending | N, CSS blend | N | N | N, object controls vary | N plus E filters | N |
| Filter chains / arbitrary GPU shader | N / X | C–H / X | N cache / X on 2D | N image filters / H | N / N GPU backends | N / N runtime effects |
| Import common SVG as editable parts | C mapping | H | H | N parser + C mapping | H | H |
| Lossless arbitrary SVG editing | H even here | X alone | X alone | X alone | X alone | X alone |
| Many changing paths and labels | C updates, H at scale | C redraw, H indexing | C layers, H churn | C caching, H churn | C batching, H changing geometry | H integration |
| Shared depth with real 3D | X | X | X | X | H custom GPU integration | X on ordinary 2D surface |

**Evidence for the map.** [SVG elements](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element), [filter primitives](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/filter), [pointer events](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/pointer-events) and [screen transforms](https://developer.mozilla.org/en-US/docs/Web/API/SVGGraphicsElement/getScreenCTM) describe SVG's retained objects. [Canvas 2D](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D), [path tests](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/isPointInPath), [compositing](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/globalCompositeOperation) and [filter support](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/filter) distinguish drawing from object management. Check filter compatibility per target.

[Konva Transformer](https://konvajs.org/docs/select_and_transform/Basic_demo.html), [text overlay](https://konvajs.org/docs/sandbox/Editable_Text.html), [filter caching](https://konvajs.org/docs/filters/Multiple_Filters.html) and [performance guidance](https://konvajs.org/docs/performance/All_Performance_Tips.html) explain its editor advantage and redraw costs. [Fabric features](https://github.com/fabricjs/fabric.js), [object model](https://fabricjs.com/docs/core-concepts/) and [SVG loader](https://fabricjs.com/api/functions/loadsvgfromstring/) make it a serious contender if rich text and imported artwork dominate. Test grouped editing, text selection after zoom and cache invalidation before adopting its object semantics.

[Pixi graphics](https://pixijs.com/8.x/guides/components/scene-objects/graphics), [text options](https://pixijs.com/8.x/guides/components/scene-objects/text), [filters](https://pixijs.com/8.x/guides/components/filters), [events](https://pixijs.com/8.x/guides/components/events) and [performance guidance](https://pixijs.com/8.x/guides/concepts/performance-tips) support an effects-first challenger. Its [8.24.0 renderer selection source](https://unpkg.com/pixi.js@8.24.0/lib/rendering/renderers/autoDetectRenderer.mjs) tries WebGL, WebGPU and Canvas by default. A Canvas fallback cannot be assumed to reproduce a shader. [CanvasKit](https://skia.org/docs/user/modules/canvaskit/) exposes Skia via Wasm. It merits a trial for demanding path operations, typography or cross-surface fidelity. Font packaging, manual native resource lifetime, loading, Wasm policy and a hand-built editor weigh heavily here.

### Selection logic

**Start with SVG** because editable paths, nested transforms, inspectable events, scalable typography, local clipping and a useful filter vocabulary share one browser surface. A small team can spend its time on source fidelity and interaction. Keep document identifiers independent of DOM IDs. Prefix every definition reference, mask, gradient and filter per mounted work and appropriate instance. Repeated content may share immutable geometry. Avoid relying on deep mutation inside SVG use-element shadow trees.

Use local design coordinates and one explicit parent-to-child transform convention. Invert screen matrices for picking. Keep handle size and snap tolerance in CSS pixels, distinguish stroke hits from fills and visual bounds from snap anchors, and reject singular inverse operations. Put transient guides outside exported geometry. For large scenes index visible bounds and snap candidates, then perform precise path tests. For keyboard access expose focusable actions, names and states even if the eventual renderer is Canvas.

Use a positioned HTML input for text and IME composition. Resolve fonts before measuring, define wrapping and baseline policy, then test Chinese labels, mixed units, bidi text, rotation and font substitution. An editable text block and imported text outlines have different semantics. [SVG image mode](https://developer.mozilla.org/en-US/docs/Web/SVG/Guides/SVG_as_an_image) is useful for inert artwork. Offer two explicit imports.

1. Preserve a reviewed asset as a placed image with provenance and bounds. Keep raw input separate from any live DOM. Deny scripts, event attributes, foreign content and unapproved URLs. Limit resource sizes, nesting, reference cycles and expensive effects.
2. Convert a declared subset into editable paths, transforms, paint and text. Resolve viewBox, inherited styles and local references. Report unsupported features by element and offer an explicit flatten or keep-as-image choice. Verify pixels against a reference at multiple scales. Do not promise round-trip authoring of arbitrary CSS, filters or external fonts.

**Advanced visuals.** Test a pipe with stroke dashes driven by signed path distance, an inset gradient, a soft masked specular band and a shadow clipped at the correct group. Separate a stable pipe from moving highlights. Use a replaceable paint value such as solid, gradient or none. Define layer opacity, blend isolation, filter padding and color space in a small fixture before claiming parity. A custom render extension should declare bounds, input types, picking behavior, required backend, fallback and disposal. Keep arbitrary plugin code out of ordinary project data.

For dense particle flow, distortion or lighting, compare Pixi/WebGL with a bounded effect rendered in a separate surface. Layering works for a panel or background. Arbitrary z-interleaving, masking across canvases, occlusion and common picking can force one GPU scene. A [Three.js WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html) viewport with projected SVG labels is a credible first 3D trial. True depth-tested pipes and labels need a shared camera, depth and selection design. Direct WebGL2 or WebGPU becomes attractive only then. Check [WebGPU availability](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API), context loss, resource limits and [WebGL practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices). Never infer hardware acceleration from an API name.

**Designer and Player measure different failures.** Measure pointer-to-paint during drag, marquee selection, snapping, resize, zoom, text input and undo with guides visible. Separately replay time-stamped telemetry and profile input-to-pixel latency, idle cost, long frames, memory after reopen, animation under load and recovery after backgrounding. Compare identical work and images, count changed labels independently, include high DPI, integrated graphics and GPU-disabled environments. [OffscreenCanvas](https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas) can move selected Canvas work to a worker at the price of message latency and split input ownership. Profile before moving it.

## 6. Authoring and the source of truth

### Technical candidates for a small team

| Candidate | Authoring and integration | Execution and maintenance | When it wins |
|---|---|---|---|
| TypeScript with browser APIs and Node CLI | Direct DOM, editor and host APIs. Plain JS entry points and declaration files. | Shared diagnostics and tests. Requires runtime validation and discipline around mutable objects. | Default for browser-first, source-driven work. |
| Plain JavaScript with checked JSDoc | Same reach and fewer build requirements for hosts. | Attractive examples. More friction maintaining a growing typed syntax tree and external contracts. | Public examples and very small adapters. |
| Rust core via [wasm-bindgen](https://github.com/wasm-bindgen/wasm-bindgen) plus TS | Useful for an existing geometry engine or native tooling. DOM, IME and host bridges remain. | Extra builds, cross-boundary diagnostics, data conversion and Wasm policy. Rust cannot fix DOM paint latency. | A profile isolates a large batch of geometry, parsing or simulation and the full bridge wins. |
| C# with [Blazor](https://github.com/dotnet/aspnetcore) or another managed Wasm UI | Makes existing .NET assets useful. An unrelated page must still integrate the runtime or an iframe. | Additional browser runtime and JS interop. Little leverage without an existing managed domain library. | A host estate or reusable library changes the cost. |
| Elm application or functional TS | Explicit transitions simplify interaction tests. A full Elm application needs JS boundaries for editors, host extensions and scripts. | Pure transition functions in TS capture most of the local benefit. | Full Elm only if the team and application already fit its interop model. |

**UI is independent.** React has [external store snapshots](https://react.dev/reference/react/useSyncExternalStore) and is a practical shell for panels, dialogs and inspector transactions. Keep high-rate marks out of global component reconciliation. [Vue](https://vuejs.org/guide/extras/reactivity-in-depth.html) offers fine-grained reactive state and a comparable shell. Avoid making either framework's proxies the document format. [Lit](https://lit.dev/docs/components/overview/) is appealing for individually distributed controls. Svelte is credible for compact compiled panels but adds a compiler convention to extension development. Neither makes a full Designer easier to integrate than a well-defined mount interface by itself. Choose one shell, driven by team fluency. Vite is a reasonable [development and packaging tool](https://vite.dev/guide/build.html), with no role in the public file semantics.

### What authors edit

| Source choice | Advantage | Failure to manage |
|---|---|---|
| JSON with comments, expressions as strings or named sidecar formulas | Easy generation and structural schemas, straightforward resource references and range edits. | Quoting, duplicate keys and long strings. A raw parse/stringify cycle loses trivia. |
| Purpose-built textual scene language | Compact, direct formulas, better hand-authored hierarchy. | Own formatting, error recovery, grammar evolution, tooling and round-trip editing from day one. |
| SVG plus custom attributes | Strong artwork interchange and familiar visual structure. | Behavior scoping, version selection and external contracts spread through CSS, XML and references. |
| TS/JS builders as canonical input | Comfortable for programmers and code reuse. | Executing arbitrary code to inspect a project undermines safe tooling and reliable visual edits. |

**First candidate:** a small versioned JSONC document per logical definition with stable local IDs, short expression fields and separate JS files. Test a compact textual alternative on the same hand-written station before freezing syntax. Keep long logic out of escaped strings. A CLI or AI can generate the same sources with no UI. Publish structural schemas, expression grammar, examples, diagnostics with ranges, and a command returning machine-readable errors. Validate provenance, cycles and units beyond schema. If using [Ajv](https://github.com/ajv-validator/ajv), pre-generate trusted validators for restrictive hosts.

Illustrative notation only, showing the intended division of labor.

```text
Tank input level       measured liquidLevel in %
Tank input high        number in % with default 85
liquid.extent          132 * clamp(level / 100%, 0, 1)
liquid.paint           level >= high ? warning : normal
label.text             format(level, 1)
site.tankA.level       waterMain.level
site.tankA.high        limits.high
```

The display can clamp geometry while retaining an out-of-range reading and diagnostic. A missing high limit disables comparison and gives neutral paint with an indicator, leaving valid height and text intact. A missing level cannot show a configured 65%. For a 50% reading display height 66. A good 0% has zero fill and a valid label. Explicitly unavailable and omitted high limits differ.

**Source transactions.** Use [jsonc-parser](https://github.com/microsoft/node-jsonc-parser) for offsets and edits, [CodeMirror](https://github.com/codemirror/view) for direct editing and one small expression parser shared by browser and CLI. Consider [Lezer](https://github.com/lezer-parser/generator) where incremental recovery justifies it. Keep the raw buffer and span mapping through string escapes. A visual command addresses definition ID, node ID and field against a revision. Apply the smallest patch, reparse, compare semantic changes, and store inverse text and selection in one undo entry. A drag is transient until commit. Undo must restore omitted fields and exact numeric spelling. Synchronize keyboard and visual history.

If text is incomplete, preserve it and mark preview as last valid. Suspend conflicting edits and effects. Preserve supported opaque extensions byte for byte outside the edit. An unsupported meaningful construct needs read-only handling or a precise failure. Renames must update resolved references across files atomically. Surface stale AI patches as conflicts. A resource picker should show identity, units, sample quality, permissions and use sites, then insert an ordinary expression. Test with and without Designer by comparing built dependency graphs and replay traces.

## 7. DSL, scripting and runtime

### Test compilation to JavaScript first

Parse and type-check in the CLI or Designer. Resolve lexical names and source spans, verify quantities and permitted conversions, classify measured provenance, find read dependencies and single writers, and reject unresolved references and cycles. Lower to a small, versioned internal expression plan. Generate a module of functions over explicit slots and trusted helpers. Keep generated identifiers independent of author text, encode literals, and map each diagnostic to the original file and expression. [ECMA-426 source maps](https://tc39.es/ecma426/) help JS debuggers. Operators also need a plain explanation such as “Tank A paint cannot compare because high is unavailable.”

Do not emit raw JS truthiness, division or unrestricted property access for DSL operations. Preserve unknown, finite results, lazy conditional branches and short circuit. Track both branches statically for validation. Recompute only affected targets per snapshot. A static dependency superset is acceptable for declared reads if explained. Never enumerate or subscribe to the entire host catalog as a shortcut.

| Execution choice | Benefits | Costs and decision |
|---|---|---|
| Build-time JS modules plus separate authored JS modules | One language engine, mature debugging, possible optimization on repeated evaluations. | Good for trusted installed works delivered under an allowed origin. Edits need regeneration and loading. Imported code gains the privileges of its realm. |
| Live JS compilation via Function or blob import | Fast edit cycle under permissive policies. | Blocked in both page tests. Never require weaker host CSP. Reject as universal delivery. |
| Prevalidated operations bound to fixed JS functions | Can execute data-only projects without loading new code. Same behavior for preview, file opening, CLI and Player. | Carries a small evaluator, dispatch cost and its own source diagnostics. Favor as baseline if file loading or strict hosts matter. |
| Generate JS and run it with custom JS in QuickJS/Wasm | A single guest engine for live edits, explicit host bridge, interrupt and heap controls. | Wasm policy, startup, guest resources, marshaling and debugging. Batch over the boundary. Trial when constrained user scripting is essential. |
| Custom bytecode VM or native compiler | Precise metering and portable execution if widely deployed. | A second language runtime, verifier and debugger. Defer until demonstrated necessity. |

**Recommendation.** The single-engine motivation is valid for controlled publication. For arbitrary portable works, favor a data-only evaluation plan using a finite set of JS operations. This explicitly pays for a small DSL evaluator. It avoids having to authorize executable files simply to change a color. If the owner guarantees a trusted build-and-serve pipeline, choose ahead-of-time JS instead. Compare both against one conformance corpus and retain one ordinary path. No measured DSL throughput advantage is claimed. Benchmark compile latency, cold activation, changed-target evaluation, garbage collection and diagnostics separately from drawing.

The DSL needs references, literals, arithmetic, comparisons, conditionals, a few visual helpers and named interaction intents. Exclude general loops, network calls, arbitrary mutation and workflow sequencing. Compile-time checks cannot determine live permission or sensor health. **The compiler determines meaning, the script engine executes code, and the runtime owns time, data, effects and cleanup.**

### Script trust is a product decision

Separate project data, approved application extensions and imported code. For a first release, allow explicitly installed, trusted JS extensions through a narrow typed interface. Opening or validating a project must never execute arbitrary scripts. Mark required but unavailable extensions clearly. Prefer a versioned import ID over arbitrary URLs. No direct DOM, device, credentials or renderer handle belongs in the portable behavior contract. Trusted same-realm JS can bypass an API convention, so it needs application-level trust.

For third-party code, test a separately hosted isolated origin and a terminable worker with a constrained guest engine, bounded messages, heap/time limits, no ambient guest APIs, explicit capability grants and fresh session identity. A worker alone still has network APIs. Limit imports and egress by policy. Stop runaway work, dispose guest handles, ignore late messages and audit host operations. Confirm CSP, storage isolation, dependency patching and message validation before enabling it. Node's vm is unsuitable as a security boundary. A trusted renderer extension necessarily has a different risk profile from a pure formula.

See [CSP script policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/script-src), [worker environment](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers), [QuickJS bindings and lifetime controls](https://github.com/justjake/quickjs-emscripten) and [Node vm guidance](https://nodejs.org/api/vm.html).

### One behavior path

```text
Text / CLI / AI edits  <---- source transactions ---->  Designer
                              |
                parse, check, resolve, pin
                              |
                  prepared definitions
                              |
                instantiate per placement
                              |
host readings ---> snapshot ---> affected expressions ---> visual properties
                       |                                      |
gestures --------> local transitions                     frame + renderer
                       |
                 named intent ---> host decision ---> correlated receipt
```

This is a responsibility diagram. It prescribes no packages or service topology.

* **Definition and placement.** A shape has geometry and paint. A reusable definition additionally owns ports, child placements and behavior. A scene adds entry viewport and site connections. Share transforms, ordering and traversal. Keep distinct validation rules. Promote a scene region to a component by exposing external dependencies and viewport assumptions. A site-bound scene embedded unchanged carries those explicit dependencies. Reject recursive containment and excessive expansion.
* **Identity.** Cache immutable definitions and prepared functions. Key mutable state by session generation and ordered placement IDs, including child placement. Display names, component type, array position or source identity are insufficient. Share a host subscription only when identity, security context and semantics agree. Dispose it after the final reader.
* **State.** Configured literals/defaults belong to source. A fact carries member identity, value, unit, quality, freshness and ordering information. Derived display values depend on the current snapshot. Local hover, draft, selection and animation phase have separate lifetimes. Pending, accepted, refused, timed out and observed equipment change are different outcomes. A receipt may never overwrite a measurement.
* **Composition.** A pump knows speed and set-frequency intent, with units. A station wires two pump inputs and consumes or forwards named outputs. Require declared measurement lineage through every forwarding step and only meaning-preserving conversions. A computed estimate or simulator is valuable with explicit origin. Neither proves a live measurement. Reject multiple writers, implicit broadcast and unbound operational controls presented as enabled.
* **Ordering.** Validate an input batch, settle dependent formulas in topological order, publish a consistent snapshot, then deliver explicit effects. Queue reentrant host notifications for the next turn. Coalesce replaceable display samples, preserve meaningful events and operation results. A host contract must define sampling, freshness, gaps and ordering. A local frame clock cannot guarantee observation of a transient field event.
* **Motion.** Accumulate signed distance with monotonic elapsed time and the prior rate before changing speed. Direction reversals remain continuous. Derive rotor angle and dash phase from distance. Stop ticking static or hidden work. Define freeze, resync and unavailable policy before resuming. Keep phase out of authored history.
* **Lifecycle.** Validate the candidate before touching live resources. Start only resolved members. Buffer synchronous callbacks during setup. Treat a failed member as unavailable while independent members progress. The provider cleans up anything it failed to return. The runtime owns delivered handles. On internal failure revoke candidate callbacks and release acquired resources, preserving the prior work. On swap invalidate old callbacks before releasing handles. Continue cleanup even if one disposer throws.

Use [Elm-style transitions](https://guide.elm-lang.org/architecture/) locally for confirmation, cancellation and racing replies. A pure transition returns new state and optional intent. A simple gauge only needs a formula. Direct event handlers suffice for a basic gesture with cleanup. A global event log or statechart library becomes worthwhile only if users need coordinated multi-control replay or complex modes. Framework reactivity is convenient for inspectors but cannot establish causality for host operations.

**Four-pump falsification test.** Give East/right a 32.5 Hz draft and West/right 24 Hz. Submit East/right once. Verify precisely one call to `E/PLC2.setHz`, a matching refusal visible only there, unchanged West/right and no synthetic speed reading. Repeat after reordering, duplicating the station, replacing the work while pending and delivering the old receipt twice. Match work generation, placement, operation and request ID. Host-side authority and idempotence are still necessary. This is a proposed test, not a passing result.

## 8. SDK, host boundaries and headless use

The SDK should expose parse, inspect, edit, validate, resolve, build, load, mount and dispose capabilities without loading Designer. A CLI should call those same operations with documented exit outcomes and structured diagnostics. A plain HTML example is the minimum integration proof. Keep a full editor, scripts and optional GPU dependencies out of a simple Player download.

| Integration | Host obligation | Cost and fit |
|---|---|---|
| JS [ES module](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules) with mount and dispose | Supply element, work, callbacks and capabilities. | Lowest overhead for trusted Player and same-origin Designer. Coordinate CSS, focus, assets and lifecycle. |
| [Custom element](https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements) wrapper | Set rich objects via properties, consume DOM events. | Convenient across frameworks. Shadow styles help containment. Test fonts, portals, keyboard focus, duplicate registration and reconnect behavior. No privilege separation. |
| Separate-origin [iframe](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe) | Agree on sandbox flags, origin, resizing, protocol versions and save ownership. | Good default for a full embedded Designer or independently deployed work. Higher overhead for clipboard, files, selection, authentication and live data. |
| Framework-specific wrapper | Translate lifecycle and input conventions. | Thin optional convenience after real demand. Avoid separate Player implementations. |

For cross-origin embedding, authenticate the frame and handshake, check source and exact origin, validate schemas and capability grants, then use a scoped channel with cancellation and sequence IDs. Avoid wildcard destinations for sensitive data. Opaque sandbox origins complicate identity. Choose a dedicated trusted origin for privileged exchanges. Batch telemetry and transfer asset buffers rather than sending a message per mark. See [postMessage](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage).

Designer hosts need load, dirty, save with revision checks, diagnostics, asset picking, close and read-only mode. The host owns persistence and conflict policy. Preview defaults to simulated operations. Runtime hosts supply resource descriptions, observations and optional operations. A flat industrial tag, API value, WoT property, stream and simulation can all identify a readable member with kind, unit, quality and source. Optional operations declare typed parameters, result and permission. Separate discovery from subscription. A dynamic picker cannot silently create reads merely by opening a work.

**Portability.** Keep editable sources, resolved definition content, assets, font rights, version requirements and logical external requirements together. Build a deterministic transitive closure, including nested components, scripts and indirect images. Resolve local aliases to immutable content with a digest, reject conflicts and cycles, and require explicit upgrades with a diff. Two local aliases can identify different revisions if justified. Avoid global “latest” lookups. Rebuild in an empty environment and verify identical normalized content. Never include credentials, live drafts or mutable device state.

Offer a data work opened by an installed Player and, where permitted, a self-contained static directory with a pinned Player for HTTP serving. An offline file picker and a double-clicked file URL have different module and origin constraints. Cache no hidden remote dependency. Validate archive paths, decompression limits, media types, hashes, schema and required capabilities before activation. Hashes identify content. Publisher trust needs a separate policy. A missing mandatory asset should block a misleading rendering. A temporarily unavailable measurement should produce a visible unavailable state.

| Headless need | First environment | What it establishes |
|---|---|---|
| Inspect, validate, package | Node, deterministic resolver, no DOM or live device | Syntax, resource contracts, dependency closure and reproducibility. Font shaping and graphics require a separate pass. |
| Behavioral verification | Same portable functions with virtual monotonic clock and recorded host | Isolation, stale data, transitions, effects, disposal and preview equivalence. Trusted scripts only under explicit policy. |
| Image generation and interaction | Pinned headless browsers running the real Player | Text layout, clipping, blend, keyboard and screenshot regression. Pin fonts, DPR, locale, assets, clock and readiness. Compare semantic values and selected pixels too. |

[Playwright visual comparisons](https://playwright.dev/docs/test-snapshots) depend on the environment. [Canvas export](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob) can fail for non-origin-clean content. Browser screenshots capture mixed surfaces more faithfully than rebuilding them in a second renderer. Consider a non-browser rasterizer only for demonstrated throughput or deployment constraints, with an explicit parity suite.

## 9. Sustainability and decision sequence

### Version and maintenance evidence

I queried the npm registry's `latest` metadata on 20 December 2026. These are observations, not a compatibility-tested bill of materials. The [registry snapshot](evidence.md#registry-snapshot) records the package metadata used for comparison. Sources include the npm records for [TypeScript](https://registry.npmjs.org/typescript/7.1.2), [Vite](https://registry.npmjs.org/vite/8.4.4), [Pixi](https://registry.npmjs.org/pixi.js/8.24.0), [Fabric](https://registry.npmjs.org/fabric/7.4.0), [Konva](https://registry.npmjs.org/konva/10.14.0) and [CanvasKit](https://registry.npmjs.org/canvaskit-wasm/0.42.0).

| Area | Observed versions and direct license declarations |
|---|---|
| Language and tools | TypeScript 7.1.2 Apache-2.0, Vite 8.4.4 MIT, Playwright 1.66.1 Apache-2.0. Probes used Playwright 1.63.0. |
| UI options | React 19.3.1, Vue 3.5.48, Svelte 5.62.0 MIT. Lit 3.3.3 BSD-3-Clause. |
| Drawing | Konva 10.14.0, Fabric 7.4.0, PixiJS 8.24.0, Three 0.187.0 MIT. CanvasKit 0.42.0 BSD-3-Clause. |
| Text and behavior | jsonc-parser 3.3.1, CodeMirror view 6.44.3, Lezer generator 1.8.1, Ajv 8.20.0 and quickjs-emscripten 0.32.0 MIT. |

Check exact shipped licenses, transitive notices, fonts, codecs and third-party artwork separately. Pin compatible versions, record browser revisions, and retest graphics and host embedding before upgrades. The Konva probe uses a private clipping detail for the test. Avoid depending on that interface in a product. Do not confuse package releases with a support guarantee. A TypeScript-only path still needs browser tests, runtime input checks and a maintained build environment.

For diagnosis, expose a selected mark's source range, resolved instance, input quality and age, last formula error, active clock, and host receipt independently. Log redacted request IDs and lifecycle events. Count active subscriptions, pending operations, timers, frame intervals and changed targets. Compare these after repeated mounting. Prefer replayable fixtures over collecting customer telemetry by default.

### Cost of changing direction

| Decision | Why reversal hurts | Keep the option open |
|---|---|---|
| Source grammar, missing-value semantics, identity and operation authority | Published works and author expectations depend on them. | Test text examples, counterexamples, version rejection and explicit upgrades first. |
| Geometry, font metrics, clipping, gradients and z-order | These leak into selection, layout and screenshots even behind an adapter. | Specify only used semantics with visual fixtures. Avoid persisting renderer objects or shipping multiple engines prematurely. |
| Script privileges and portable executable format | Hosts may prohibit the required policy or reject untrusted packages. | Decide who may publish executable work. Keep inert data usable without elevated permissions. |
| Renderer choice | Replacing drawing is feasible. Replacing serialized renderer behavior, text layout and picking is costly. | Test one representative scene on two surfaces before scaling the library. |
| UI shell and bundler | Lower migration cost if separated from authoring commands and Player. | Prove a plain HTML host and CLI first. |

### Proposed validation order

These are invitations to test specific uncertainties. No repository structure, delivery schedule or production authorization follows.

1. **Resolve the deployment envelope.** Review the [Product Vision](../product-vision.md), two actual host policies, representative artwork, local language fonts, a telemetry trace and one minimum machine. Agree on acceptable interaction latency, frame tails, memory and degradation. Without those inputs, there is no defensible maximum scene size.
2. **Prove one source survives two authors.** Write a tank without Designer, drag an unrelated part, edit a formula, undo, reopen, then build and load offline. Check comments, omission, unknown fields, duplicate rejection, escaped spans and precise invalid-edit diagnostics. If common edits require reserialization, revisit the grammar.
3. **Compare SVG and Canvas on the same demanding work.** Include curving pipes, masks, gradients, live labels, rotated text, high DPI, sparse and dense replay, concurrent pan and snapping. Record image differences and pointer latency on the owner's machines. If SVG misses targets after narrowing changes and Canvas passes, choose Canvas. If neither passes or shaders are mandatory, challenge with Pixi and a real custom effect.
4. **Resolve execution policy.** Compare generated JS and fixed operations for the same small corpus under actual host headers. Include missing values, decimal thresholds, conditional reads and cyclic definitions. Test malformed or over-budget scripts separately. If no trusted code channel exists, keep portable works inert until isolation is demonstrated.
5. **Prove composition and delivery.** Run the four-pump counterexample, independent source startup failures, late callbacks, no-read static art, same-value recovery and change-of-library export through CLI, Designer, standalone and a foreign framework host. Check cleanup and revision conflicts. Reject a path that only works with the original Designer inventory.
6. **Only after owner authorization**, deliver a small end-to-end vector and text kit, then reusable behaviors, additional editing tools, richer effects and optional 3D according to measured demand. Preserve the same examples as regression tests.

**Subsequent decision.** The owner authorized the [scoped engineering milestone](../research-directions.md#first-engineering-milestone). The broader possibilities in this Phase I sequence remain research context.

### Questions for the owner

| Decision | Suggested working assumption | What changes the recommendation |
|---|---|---|
| Which browser, hardware, scene density and interaction targets define success? | Browser desktop, modest simultaneous changes, with dense replay as a stress case. | Sustained hundreds of changing labels per frame or weak integrated graphics can change the renderer. |
| Who can author, distribute and execute scripts? | Inert imported works, explicitly installed trusted JS. | Untrusted offline scripting requires a separate isolation study. Controlled publishing makes AOT JS attractive. |
| Must standalone mean opening a project file, serving a static folder, or double-clicking one HTML file? | Installed Player opens files and an optional static folder supports hosting. | Single-file execution changes asset loading, CSP and packaging. |
| How much textual and imported artwork fidelity is mandatory? | Preserve untouched source and offer an explicit editable SVG subset. | Full professional SVG or rich text round trips warrant a dedicated import and text-engine comparison. |
| What is the policy for stale values, measurement provenance, unit precision and operation feedback? | Show quality explicitly, keep commands distinct from readings, let the host declare freshness. | Last-known display, alarm thresholds and command confirmation require approved examples. |
| Which effects or 3D combinations must eventually be possible? | Rich 2D and bounded 3D views first. | Cross-layer occlusion, arbitrary shader materials or camera-linked selection justify early GPU validation. |

**Bottom line.** Protect the meaning of the work, its instance boundaries and its authority to act first. Validate SVG against a real workload while replacement is cheap. The most consequential unanswered questions are the deployment trust model and the fraction of the picture that must change at once.
