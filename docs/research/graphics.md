# A pipe that stays editable as its behavior grows

**Graphics, authoring and data-driven behavior · Independent research for PR #1**

**Historical Phase I recommendation.** The [water study](water.md) revisited the scene-engine proposal. The [approved planar starting point](../research-directions.md#4-initial-graphics-direction) uses SVG and HTML provisionally. The depth and material trials below inform future graphics decisions.

[Owner-approved Product Vision](../product-vision.md) · [Overall technical plan](technical-plan.md) · [Measurements and reproduction](graphics-evidence.md) · [First study](README.md)

## Decision in brief

**Yes, for the operations tested.** The same editable cubic, local rotor pivot and two signal bindings produced moving industrial symbols in four graphics architectures. Reshaping the pipe changed both placements. Rebinding exchanged their visual responses without rebuilding the page. A programmable material and depth-tested crossings worked on the same curve in a scene engine. The trials did not establish a complete text round trip, professional drawing fidelity, reliable GPU deployment across devices or a finished interaction model.

**Recommendation for the next decision.** Keep author-editable geometry and named visual relationships as the durable content. Prepare replaceable drawing data with a way back to the source. Give accelerated vector drawing and a depth-capable material renderer the same high-priority authoring trial. For a first integrated experiment I would lead with a **vector-first work rendered through a scene engine**, using the engine for display, with a separate path editor and explicit 2D ordering. This puts the least proven combination under pressure early. The strongest alternative is an accelerated vector compositor with bounded spatial views. Neither choice commits DSJ to a library or language.

The decisive difference is what must share a surface. A label over an independently hosted 3D view does not justify owning a 3D scene engine. A data-driven pipe that must pass through that view, accept a procedural material, disappear behind equipment and still be selectable makes a common scene valuable. The [reversal criteria](#what-would-change-the-recommendation) spell out when to prefer the simpler arrangement.

## One work, five responsibilities

```text
 text / AI / SDK edits       Designer curve handles and inspector
           \                       /
            work revision with source IDs and definitions
             |          |                        |
             |          +-- placements ----------+-- site bindings
             |                                      |
   prepare curves, pivots,                     check member descriptions,
   materials, clips, bounds                    L1 expressions and capabilities
             |                                      |
             |                           samples, quality and local time
             |                                      |
             |                         L2 relationships per placement
             |                             phase, ink, visibility
             +--------------------+-----------------+
                                  v
                     ordered drawing / depth / effects
                                  |
                      frame and inspectable hit targets
                                  |
   author selection <--- placement + feature + source reference
   operator intent  ---> local state ---> permitted host request
```

| Concern | Required behavior | Keep replaceable |
|---|---|---|
| Author tools | Edit anchors, tangents, pivot, bindings and timing. Show selection scope, units and computed values. Preserve valid text the inspector cannot express. | Native handles, a separate overlay, text editor, snapping index and UI framework. |
| Work content | Preserve editable curve semantics, transforms, ordering, component inputs and outputs, material parameters, dependencies and identities. Distinguish shared definitions and their placements. | Syntax and serialization. A cached triangle strip, engine object or last reading cannot be the only record. |
| Preparation | Resolve content and requirements, diagnose missing capabilities, check bindings and units, determine dependencies, derive geometry and pick correspondence. | Load-time tables, an offline build or cached results keyed to the relevant revision. |
| Runtime evaluation | Turn observations and elapsed time into local visual values. Keep sensor quality, draft, intent, receipt and measurement separate. | Generated functions, checked expression evaluation and scheduling policy. |
| Frame execution | Apply paint, clip, transform, time and depth consistently. Return sufficient information to identify a target. | Native nodes, explicit commands, vector rasterization, instance buffers and material programs. |

An author can inspect or build a work without a browser surface. A behavioral replay additionally needs a clock, observations and a place to record intents. Final image verification needs the actual renderer and fonts. The same Runtime capability should support preview, standalone and host use under equivalent inputs. A project catalog may come from point descriptions, APIs, WoT, SWEEM or a simulator. The host retains authority over connections, operations and policy.

## Follow the station

### Draw, bind, edit and reload

The fixture uses a pump and pipe assembly twice. This is deliberately smaller than the vision’s two-station, four-pump interaction scenario. Both placements reference one local curve called **feed** and a rotor centered at **(38, 60)**. A start anchor at (48, 60) lies under the housing. The end is (270, 60). The two tangent controls are (130, −35) and (185, 155). Each placement has a separate logical flow input. Sample data suffices to preview the definition.

In Designer the author should enter the definition, expose the anchors, drag the first tangent and save one undoable edit. The probe moved it to (106, 4). Both pipes changed. The two placements still had their original bindings, pivot, period and color rules. Editing just one route instead requires an explicit route parameter, local override or detached definition. A control point is not an instance ID.

| Before the drag · native SVG | After the same drag · native SVG |
|---|---|
| ![Original curves and independent directions](station/svgbase.png) | ![Both placements inherit the first control change](station/svgedit.png) |

The controlled drag used a known handle coordinate, four pointer moves and a shared geometry edit. No full handle UI, keyboard interaction, snapping or undo was implemented. A text-only tool then swapped the source names in a serialized in-memory work and loaded that content into the same page. It subsequently tried an unknown material. The fixture reported the missing material and retained the previous drawing. It only checks that specific requirement. The library of available materials, scene topology and page code were held fixed.

**Why the edit survives.** The behavior controls travel along the current path. It does not contain a list of absolute highlight positions. Moving a handle invalidates derived distances, bounds, mesh and pick data. An ordinary signal update can reuse them. Changing the pivot alters a local transform. Moving a station only changes its placement transform. For connected pipes, preserve a named endpoint relation separately from the curve. Physical flow direction comes from data and the authored orientation, never from how close shapes appear.

### From a reading to the frame

The illustration uses a normalized signed flow and an intentionally simple conversion. In a real work **L1** references the host member, checks validity and converts its unit. **L2** binds the signed rate, color and missing indication. A frame advances travel by the integral of the rate over elapsed time. The specialist drawing code consumes the resulting parameters. The probe used ordinary functions to test these semantics, without implementing a DSL compiler.

| Time, seconds | First flow | Signed speed in local units/s | Accumulated travel | Observable result |
|---|---:|---:|---:|---|
| 0 | 1 | 32 | 0 | Green bands start forward |
| 1 | 2 | 64 | 32 | Speed doubles without a jump |
| 1.25 | 2 held | 64 | 48 | The highlight advances by 16 between readings |
| 2 | −1 | −32 | 96 | Reverse from the existing phase, switch to blue |
| 2.5 | −1 held | −32 | 80 | Travel recedes by 16 |
| 3 | 0 | 0 | 64 | Valid stopped state with bands visible |
| 4 | unavailable | unavailable | 64 held | Withdraw bands and mark the rotor amber |
| 5 | 1.5 | 48 | 64 | Resume without inventing movement during the gap |
| 5.5 | 1.5 held | 48 | 88 | Forward motion continues |

For example, at 1.25 seconds the first placement resolves **flow0 → 2 → 64 units/s → 48 units traveled**. A 32-unit repeating pattern uses offset 16. A stroked path shifts its dash origin. The strip material compares distance along the curve minus travel against the same period. The fixture also rotates the cross by three degrees per traveled unit about its own pivot. In a real pump, bind measured rotor speed independently if shaft speed matters. A simulated flow animation is not evidence of shaft motion.

The second placement receives a constant −0.5. It keeps moving through the first signal’s loss. During the missing interval the accumulator holds, while the quality state remains missing. That differs from inserting a measured zero. Amber is an experiment cue. Operational graphics should also expose a readable quality indicator and the reason for the missing result.

| Good zero | Missing | Recovered |
|---|---|---|
| ![First pipe stopped but painted](station/gpu3.png) | ![No first-pipe bands, amber rotor, second pipe unaffected](station/gpu4.png) | ![First pipe resumes forward flow](station/gpu5.5.png) |

A display should integrate the previous rate up to each sample boundary, even when several samples arrive before the next draw. Replacing all intervening rates by the last rate can change position and erase a reversal. Define time origin, sample order and stale-data policy with the host. A paused view cannot reconstruct motion from missing history. Freeze, seek to a known phase or visibly resynchronize according to the authored policy. No clock in a graphic should implement equipment recovery.

### From a selection back to its source

At the original bend, view position (916, 240) selects **S1 → feed → sample 48 of 96 intervals → cubic parameter 0.5**. Invert the placement transform, then find the closest curve feature. Position (316, 240) selects S0 on the same definition. The inspector can follow S1 to its own binding, or enter the shared curve to change geometry. The common probe used the nearest sample within a ten-unit radius. For production, refine distance to the curve or stroke outline with a screen-space tolerance, and account for clipping, joins, transparency and occlusion.

An optimized result still needs correspondence. For a strip, retain the authored segment and parameter interval represented by each triangle range. Combine that with the placement identity from the draw instance and the revision that produced the hit. Reject stale hits after replacement. A simplifier can merge several source segments into one draw, so correspondence may require ranges and a second local search. Do not persist a GPU instance slot or face number as an author identity.

When an author clicks a glowing band, a sensible default is to select its pipe. Editing the material requires a distinct action. Operators may instead open the placement’s own panel. A rejected setpoint request updates matching local feedback only. The four-pump request and late-feedback scenarios from the [vision](../product-vision.md#5-a-scenario-for-reviewing-the-vision) remain separate behavior tests.

## Give authors richer visual controls

| Who | What they can change | What should stay outside their task |
|---|---|---|
| Industrial engineer | Choose the pipe style, units, input, normal and reverse tint, repeat spacing, speed scale, missing indication and limits. Inspect a simulated trace. | Shader source, mesh layout and equipment protocol implementation. |
| Component author | Define anchors, pivot, ports, parameter ranges, animated presets, clock response, quality behavior and a readable simpler style. Share the material across components. | Physical site identities and host privileges. |
| Graphics specialist | Implement a new sampling function or compositing pass, define its inputs, bounds, precision, resource limits, picking and supported backends. | Authorizing plant operations or silently interpreting unavailable data. |

The second material replaces the hard 14-unit band with a smooth periodic intensity across and along the pipe. The same curve, motion and drag work with it. This is a specialist-defined preset in the test, not a user-authored shader editor. The probe selected the preset at page setup. It did not demonstrate dynamic installation of shader code.

| Hard bands after reshaping | Soft material after reshaping |
|---|---|
| ![Hard bands on an edited WebGPU strip](station/gpuedit.png) | ![Soft traveling highlights on the edited strip](station/gpuSoftedit.png) |

**Extension costs.** Animated gradients can use moving stops or a coordinate transform. A gradient aligned to a curve needs longitudinal distance and a transverse coordinate. A glow can use an expanded blur region and additive composition. The soft test above stays inside the pipe and does not establish outer glow. Distortion needs access to the underlying image, correct pass order and limits on affected pixels. Particles need emission, deterministic seeds for replay and a lifetime budget. Trails introduce history that must reset on seek, rebind and device loss. A path-aligned texture, a background-dependent effect and persistent particles represent three different engineering commitments.

A public material should expose named parameters, supported ranges and requirements. Preserve a clear non-effect indication for missing data. General logic in L3 is subject to runtime permissions and lifetime. A GPU material is a drawing capability with separate deployment and resource constraints. Accepting one should not imply permission to execute the other.

## Projected labels and real depth

A label attached to a 3D object can project an anchor through the camera and position an editable 2D label above the viewport. Clip points outside the view, define who owns keyboard and pointer input, and decide whether an obstruction hides the label. An ordinary overlay cannot infer occlusion without a visibility query. This is a design comparison. The probe projected points for picking but did not build a label editor.

A crossing pipe is different. One edited strip lies at depth zero. Two opaque boxes are placed at different depths. The first hides the pipe. The pipe covers the second. The same orthographic view and two rays returned the corresponding nearest objects on WebGL2 and WebGPU. At the first crossing a user selecting only visible surfaces should get the box, at the second the pipe. An author can still choose a hidden object through a hierarchy inspector.

![Edited pipe behind the left pink box and in front of the right box](station/gpudepth.png)

A fixed stack of one overlay and one 3D surface cannot express both orderings generally. It needs segmented masks, shared depth or a common compositing pass. Keep the designer’s original curve editable on a named plane. If a route actually bends through space, an extra spatial path or constraints are needed. Preserve the association to the source path. Avoid inferring a unique depth from a screen click. The trial establishes opaque orthographic crossings only. Perspective deformation, transparent effects, alpha-tested picking and depth sharing with a foreign engine remain open.

## Compare the four directions

**Evidence key.** “Observed” refers to the [station probes](graphics-evidence.md). Links to library and browser documentation describe available facilities. Integration cost, growth potential and replacement judgments are architectural assessments. The public facilities below still require DSJ to supply source correspondence, signal semantics, accessible interaction targets, resource ownership and an editor. No candidate supplies those product guarantees as a unit.

| Author task | SVG | Explicit Canvas 2D | CanvasKit | Three.js |
|---|---|---|---|---|
| Editable Bézier, local pivot | Browser path and transform | Browser path and transform | Library path and transform | Library transforms, custom stroke geometry in this test |
| Manipulation, text entry and snapping | Browser event targets, custom controls | Custom controls or editor extension | Custom overlay and picking | Engine rays, custom path and text UI |
| Flow over a curved stroke | Browser dash offset | Browser dash offset | Library path effect | Custom distance attribute and engine material |
| Masks, clips, blends | Browser elements and styles | Browser clips and blending, extra surfaces for masks | Library clips, layers and paint | Engine materials and passes, custom ordered vector masks |
| Custom moving highlight | Compose browser effects within their vocabulary | Draw repeated samples or composite temporary surfaces | Public runtime shader facility plus custom strip | Public node material facility plus custom strip |
| Joint opaque depth and selection | Needs another rendering mechanism | Needs another rendering mechanism | A 2D surface alone lacks shared scene depth | Engine depth and picking plus DSJ source mapping |

Only the cases described as observed below were exercised. In particular, this table does not claim mask or text parity.

### Native vector document or display · SVG

**Observed.** One group per placement used a cubic path, changing [dash offset](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/stroke-dashoffset), circles and a rotated rotor. A shared source edit updated the individual paths. The browser owns curve rasterization. Designer could use [screen matrices](https://developer.mozilla.org/en-US/docs/Web/API/SVGGraphicsElement/getScreenCTM) and element events. The common probe deliberately picked from the editable centerline so this advantage did not determine the result.

**Investment and ceiling.** Native paths, text, gradients, clips, masks and [filter chains](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/filter) make a strong authoring and display option for detailed, sparse equipment. Styling, ID isolation across mounted definitions, references, snapping and precise text layout still need work. A moving gradient in bounding-box coordinates does not automatically follow a curve. Programmable background sampling or shared spatial depth needs another surface or another renderer. Costs rise sharply if arbitrary browser style inheritance becomes a promise of the work format. Replacing an SVG projection is cheaper than reproducing an entire document engine.

### Explicit drawing · Canvas 2D and Path2D

**Observed.** Retained paths in the probe were redrawn through a 2D context using transforms, stroke widths and [dash offset](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/lineDashOffset). The screenshot closely matched SVG. This path gives the authoring team direct control over redraw strategy with few dependencies. The browser decides how to accelerate a 2D context.

**Investment and ceiling.** The browser supplies path filling, clips, gradients, image composition and [stroke tests](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/isPointInStroke). DSJ must organize display order, indexing, hit candidates, text entry and selection. A retained helper such as [Konva](https://konvajs.org/docs/select_and_transform/Basic_demo.html) offers manipulation controls. It was not used here. Cached layers and offscreen masks can support rich instruments. General programmable passes and common depth require a different graphics path. A renderer change is manageable if the source holds curves and effects. A saved sequence of context mutations would be costly to reverse into editable objects.

### GPU vector drawing and composition · Skia CanvasKit

**Observed.** The WebAssembly binding supplied an accelerated WebGL2 surface, vector paths, paint and dash effects. The richer trial used a custom [SkSL runtime effect](https://skia.org/docs/user/sksl/) over a strip with longitudinal and transverse coordinates. The vector engine still drew the pipe rim and pump. The effect required new geometry preparation and specialist code. It did not require a separate 3D world.

| CanvasKit with custom paint | WebGPU with node material |
|---|---|
| ![CanvasKit soft bands](station/skia-soft.png) | ![Three.js soft bands](station/gpuSoftedit.png) |

The center of each highlight follows the same curve. Color interpolation and edge treatment differ. A shared material vocabulary would need reference images, color-space rules and parameter semantics before promising equivalence.

**Investment and ceiling.** [CanvasKit](https://skia.org/docs/user/modules/canvaskit/) brings a mature drawing vocabulary to a custom surface. The host must load compatible Wasm and binding assets, permit their execution, and manage fonts, surface loss and native object disposal. DSJ still owns interactive geometry and text editing. This route can keep complex paths, masks, blending and bespoke 2D paints close together. Crossing into another engine’s depth buffer requires new integration. Renderer replacement is expensive once works depend on unrestricted SkSL, text metrics or particular filter behavior.

[Vello](https://github.com/linebender/vello#readme) illustrates a different allocation of work between CPU path preparation, GPU rasterization and compute. It is an interesting challenger for changing vector geometry, particularly if a portable geometry core is justified. The experimental compute path and more conventional GPU path have different requirements. CanvasKit results say nothing about Vello performance. A second vector engine trial is useful when representative artwork exposes a specific bottleneck.

### Real-time scene with deliberate 2D semantics · Three.js

**Observed.** An [orthographic camera](https://threejs.org/docs/pages/OrthographicCamera.html) gave design-unit coordinates. A [node material](https://threejs.org/docs/pages/TSL.html) evaluated color from distance and phase. [WebGPURenderer](https://threejs.org/docs/pages/WebGPURenderer.html) ran with the WebGL2 backend forced and separately with an identified WebGPU device. The probe verified which backend actually ran. [Raycaster](https://threejs.org/docs/pages/Raycaster.html) and [InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html) allowed a shared strip to be traced through a draw instance to the authored pipe.

**Investment and ceiling.** Shared surface, material controls, camera transforms, instance buffers and depth give this direction the strongest demonstrated path to spatial interaction. The engine did not build a precision vector strip for us. The prototype sampled 96 intervals and estimated normals. At sharp bends, cusps, joins or large zoom factors a fixed strip can overlap, crack or miss the requested tolerance. Professional results demand adaptive subdivision, caps, joins, fill rules, stroke scaling, clipping and text shaping. Intentional front-to-back order for translucent layers, offscreen effects and accurate alpha picking need explicit design. Draw order in a diagram cannot simply become physical depth.

Avoid serializing engine objects, node graphs, camera IDs or material classes as DSJ’s only representation. Replacing the engine is expensive if every effect assumes its shading language or every input depends on its object tree. A named parameterized material with a known visual reference is more portable, though another renderer still needs an implementation.

### SVG interchange is a separate decision

1. **Place artwork.** Keep reviewed input as an asset with dimensions, provenance and dependency requirements. [SVG image mode](https://developer.mozilla.org/en-US/docs/Web/SVG/Guides/SVG_as_an_image) has different behavior from active inline content. Reject unapproved executable content and external references. An inert picture has no individually editable rotor.
2. **Convert supported elements.** Resolve units, viewBox, nested transforms, style inheritance, clip and paint references. Preserve editable cubics and group identity. Ask the author to name a pivot, anchors and behavior ports. Report each unsupported filter, text feature or external font. A deliberate flattening choice should make lost editability visible.
3. **Edit or render natively.** An SVG overlay can expose path handles while a GPU surface draws the final appearance. Conversely a custom editor can emit SVG. Test text, hit regions, bounds and clips at multiple zooms against the actual final preview. No arbitrary SVG round trip was demonstrated.

A hybrid works well for overlays, keyboard-accessible controls, a separate material inspector or an independent spatial viewport. Alternating opaque and translucent marks across unrelated canvases can force transfers, duplicated masks and contradictory picking. Use a single compositor for objects that genuinely sample or occlude each other. Do not duplicate an entire drawing engine just for handles.

### Lessons beyond industrial editors

- [Figma’s renderer migration](https://www.figma.com/blog/figma-rendering-powered-by-webgpu/) shows why an interface shaped around implicit state can remain tied to its first backend. Preserve explicit paint inputs and ordering. Avoid publishing graphics API calls as author data.
- [Rive’s animation renderer](https://rive.app/blog/rive-renderer-now-open-source-and-available-on-all-platforms) makes a case for owning specialized visual capabilities. [p5 shader authoring](https://p5js.org/reference/p5/createShader/) illustrates how specialists can expose programmable appearance. For DSJ the useful product is a library of adjustable visual behaviors whose signal dependencies remain explainable.
- [Godot viewports](https://docs.godotengine.org/en/stable/tutorials/viewports/viewports.html) illustrate the bounded-view alternative. [Unreal’s render dependency graph](https://dev.epicgames.com/documentation/en-us/unreal-engine/render-dependency-graph-in-unreal-engine) illustrates why backdrop effects need explicit inputs and intermediate lifetimes. Neither implies a graph editor for ordinary symbols.

**Language implications.** Browser scripting is convenient for pointer input, host integration and direct graphics calls. Wasm is plausible for batched geometry, text or reusable native libraries. The [earlier policy check](evidence.md#source-editing-and-script-loading) blocked Wasm under one restrictive policy. Test actual hosts. A compiled kernel with per-point bridge calls can cost more than a browser-language batch. WebGL2 supports the material without compute. [WebGPU](https://www.w3.org/TR/webgpu/) warrants further work for large particle systems, coverage or instance preparation that can remain on-device. No compute acceleration was measured. Investigate generating checked L1/L2 functions in the scripting language first, as the vision requests. Compare against fixed operations with identical source traces and host permissions. Graphics timing alone cannot select that language.

## What the measurements change

At 2 and 64 placements all baseline routes had about 16.7 ms median callback intervals. At 256 the SVG and explicit 2D medians reached 33.3 ms, while CanvasKit and Three.js stayed near 16.7 ms in the two short passes. **These are callback intervals.** They do not establish actual presentation rate. The [full evidence](graphics-evidence.md) includes the controls, unsuccessful renders, tails, memory limitations and screenshots.

The most useful comparison is inside the same engine. At 256 placements, grouping the five repeated shapes into five instanced draws reduced the median synchronous evaluation and submission time from 9.7–10.1 ms to 1.0 ms. Callback medians were still 16.7 ms. The captured end frames were byte-identical at all three sizes. A pick returned different instance IDs for the same curve feature. Adjacent triangles disagreed at a seam. Treat the authored segment as the target, not the triangle. The benefit may disappear with many unique paths, clips, materials or sorting constraints.

The performance result is conditional. One hardware combination produced corrupted frames. One update sequence left stale color on an unbatched rotor. Explicit color uniforms passed that retest. A correct event trace or adapter name alone is insufficient evidence of a correct picture.

## What would change the recommendation

| Evidence to seek | Consequence |
|---|---|
| Controlled trials of imported artwork, extreme zoom, rotated multilingual text, clipping and narrow joins expose unacceptable scene-engine errors or specialist effort. Spatial content fits an independent viewport. | Prefer CanvasKit or another accelerated vector compositor. The soft-paint test already demonstrates that programmable paint does not require a scene engine. |
| A realistic library consists primarily of sparse, author-supplied vector art. Native editing preserves substantially more of it, and actual host and motion budgets pass. | Prefer native SVG as the main projection. Keep semantics explicit at the document boundary. |
| A constrained host cannot deploy Wasm or the required GPU features, but explicit drawing meets visual and interaction requirements with limited effects. | Choose a compatible 2D path or require a clear feature declaration. Avoid silently substituting a materially different display. |
| Real data shows repeated geometry is rare or GPU driver failures persist in supported hosts. | Re-evaluate the value of instance batching and the deployment model. Reject any path that cannot preserve truthful state after loss or recovery. |
| Shared depth, curved material editing and many repeated controls are common, and a scene route passes the precision, lifecycle and host checks. | The additional investment in vector-quality geometry and a common material and spatial surface has direct product value. |

**Next owner decision.** Select one real drawing that defines acceptable authoring quality and decide whether a pipe must participate in the host’s actual depth and picking or only in a bounded DSJ view. Test the same drawing in the scene and vector routes with an editable tangent, nontrivial joins, clipping, a text-defined expression outside the inspector, a programmable effect and an operation receipt during revision change. Record time to make the edit, actual image errors, input latency, recovery and the number of edits that require a graphics specialist. This decides whether a shared spatial surface is worth its cost.

**Protect now** the source-to-placement relationship, the meaning of data loss, material requirements, traceable preparation and independent updates. **Leave open** the document grammar, language, rendering library, number of supported backends, script packaging, seamless migration, full 3D authoring and any permanent module layout.
