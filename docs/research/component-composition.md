# What a component owns

**Phase II · Component and composition model · Research for owner review · 22 December 2026**

[Product Vision](../product-vision.md) · [Accepted directions](../research-directions.md) · [Reproduce the probes](../../experiments/composition/README.md) · [Owner decisions](#owner-decisions)

[Component or other definition?](#which-definitions-are-components) · [Circle](#where-a-circle-ends) · [Twin rewinder](#a-twin-web-rewinder) · [Authoring alternatives](#two-ways-to-author-the-same-station) · [Editing](#editing-and-encapsulation) · [Identity](#which-identities-matter) · [Execution](#preparation-and-execution)

## Recommendation

**Share the rules for defining reusable content. Reserve Component for a definition that can be placed in a composition.** A placement contributes a local frame and a position among siblings for drawing, layout or interaction. It can produce no pixels. Circle, Pump, an invisible hit region and a station all qualify. A reusable animation can have inputs, private state and independent uses without having a position on the canvas.

The first version already allowed components that draw nothing. “Visual role” left the reason for placement vague. The reviewer proposed making placement optional and defining components by reuse and encapsulation. I would give those benefits to all definitions. **How something is used determines what is composed and who owns any state.** The [twin rewinder](#a-twin-web-rewinder) shows why. Two strips can use the same animated material, yet resetting one must leave the other alone.

I retain **A, unified placement with specialized execution**. [B, local drawings plus reusable calls](#two-ways-to-author-the-same-station), remains competitive. Both passed the narrow substitution and preparation probes. A earns its additional contract work when a supplier graphic must replace a hand-drawn one without rewriting valid attachments or interactions.

The owner approved the [Product Vision](../product-vision.md) and [Research Directions](../research-directions.md), including Document as authored meaning, equal standing for visual and textual authoring and a preference for dedicated declarative text. The component model, execution choices and all syntax here remain proposals. The [technical plan](technical-plan.md#3-how-a-work-operates), [authoring](authoring.md#composition-without-a-compulsory-hierarchy) and [language](domain-language.md#what-the-experiments-established) studies supply prior evidence. The [earlier four-pump scenario](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/docs/architecture/adr-component-authoring-model.md#o4-两座站里的四台完整泵) carries no compatibility obligation.

## Which definitions are components?

The strongest case for **optional placement on any component** is an author who builds a controller in isolation, tests it with samples, gives it a private clock and publishes it alongside a display. The pair needs the same library discovery, binding diagnostics and ability to replace an implementation. [QML's nonvisual QtObject](https://doc.qt.io/qt-6/qml-qtqml-qtobject.html) is a useful counterexample to requiring display output for every composable declaration.

A visual-only rule makes a region that solely receives input a borderline case. The general model handles it and the controller equally well. A general Component with typed uses and optional placement could express every example here. It would still need a way to distinguish a call from a placement. I prefer to call the shared concept a definition and let “component” tell the author what can be inserted on a canvas.

**Does the use itself participate in a parent's coordinates and ordering?** Taking coordinates as inputs, owning state or affecting the picture is insufficient.

| Author's example | Proposed treatment | Operation that distinguishes it |
|---|---|---|
| Circle and Pump | Components, supplied or composed | Move either as a unit. Whether a provider exposes an editable body is a separate capability. |
| Layout container | Component when placed | Moving it moves its children. A reusable alignment calculation alone returns positions. |
| Invisible interaction region | Component if it has its own frame and hit order | Resize the touch target independently. An activation rule on an existing housing can stay attached to that housing. |
| Coordinator of visual children | Component if it owns the arranged children, even without ink | Moving the assembly moves the children. Coordinating existing siblings' selection alone is behavior owned by their common scope. |
| Reusable animation controller | Behavior with an explicit owner | Start two independent timelines or deliberately feed several readers from one. Neither operation requires a transform. |
| Equipment status to appearance | Pure mapping if it only reads current inputs | Recalculate for two labels without starting anything. Add hysteresis and it needs history and an owner. |
| Flow material | Material applied to a stroke | Two strokes can share spacing and differ in travel. A swatch preview provides sample geometry. |
| Path generator | Geometry calculation | Use its contour as a clip without adding a visible or selectable child. Place a Path to draw it. |

A component needs a discoverable placement contract. It need not declare extra public members, mutable state, an independent startup hook or an editable body. “Composite” describes how it is made. A local group changes editing and transforms without creating a reusable definition. A scene is a role. Any sufficiently supplied component can be the entry, including an interaction region in a host with an input surface. A material or behavior needs a suitable preview context. A commissioned view embedded elsewhere retains its explicit site requirements.

**What could change this answer?** If a nonspatial controller must be mounted independently by hosts, own child lifetimes, receive routed events and be exchanged with a spatial implementation through the same contract, test general components with optional placement. The examples here need named, owned behavior but provide no evidence for that stronger substitution.

## How much uniformity earns its cost?

I previously separated geometry, material and behavior because their results differ. That leaves open whether authors should have to learn three ways to expose a parameter or upgrade a library dependency. The [forwarded color experiment](#two-identical-pictures-two-different-upgrades) is a reason to share those rules. A copied default can change the meaning of omission for any of these kinds.

| Mechanism | Common promise visible to authors | Where the meaning differs |
|---|---|---|
| Naming, encapsulation and reuse | One definition can have many uses. Public names and declared results are addressable. Internal structure can change. | A geometry call returns spatial data. A placement contributes to a drawing. Applying paint needs a target. An interaction routes input. |
| Typed inputs, options and parameterization | Check arguments, units, required inputs, defaults, omissions and relationships consistently. | A missing measurement, an omitted option and an unavailable implementation have different consequences. A contour also needs a frame. |
| Composition and dependencies | Resolve explicit references and report their source and unmet requirements. | Join curves, layer materials, place children, connect values or route events. Paint order cannot determine evaluation order. Feedback through time differs from recursive containment. |
| Time and state | A stateful use must say who owns its history and when that history ends. | Pure geometry can change with every reading without retaining history. An animated paint may need phase. A controller can coordinate several applications. An operation draft belongs to a control. |
| Publication and versioning | Select compatible revisions and their dependencies. Show affected callers before an upgrade. | A changed anchor frame, reversed path direction, new sampling input or changed reset policy may break callers with identical type signatures. |

**Prefer shared declaration rules and distinct kinds of use.** The reviewer's layered hypothesis is useful as a checklist. It does not require a universal `Definition` object or a base Component with optional methods. Separate declarations with consistent argument and reference rules are sufficient. The checker may share symbol resolution, dependency indexing and source mapping. Even those implementation choices can vary. A generic lifecycle, one child list for every relationship or automatic sharing by equal arguments would impose observable semantics without justification.

For example, changing a [Godot shader material parameter](https://docs.godotengine.org/en/stable/classes/class_shadermaterial.html) affects all users of that resource unless the implementation takes steps to vary it per instance. A DSJ author should be able to specify the scope of a color change without knowing how the renderer shares resources.

## Where a Circle ends

The first account called the end of expansion a primitive. That conflates finishing the authored composition with finishing a drawing. Follow `Circle rim { at: [200,0], radius: 60, fill: "#e6eff0" }`.

| Step | Meaning to preserve | Freedom behind it |
|---|---|---|
| Declaration and contract | `rim` identifies one placement. The example takes a positive local length, paint and a transform. Offer a closed contour and a center anchor. | A palette gesture can supply these fields. No user file defining Circle is needed. |
| Definition and geometry | Resolve the selected Circle contract. In its local frame the contour satisfies `x² + y² = r²`. A nonuniform parent scale changes its displayed shape. | The provider may compose a Path or generate geometry. Keep the radius and its writer editable. |
| Preparation | Resolve the writer, local frame, bounds, paint inputs, hit policy and correspondence back to `rim`. | Specialize a static radius, cache curves, tessellate for a view or issue a native circle command. Invalidate affected results when inputs or scale change. |
| Rendering | Apply the promised coverage, stroke, clip, transform and order. A reported hit must resolve to the right occurrence and feature. | The renderer owns sampling, antialiasing, buffers, batches and eventual pixels. A draw call has no authority over the saved radius. |

**Four routes.** A backend can draw the disk directly. A reusable Path can use exact circular arcs, as in [SVG's equivalent circle path](https://www.w3.org/TR/SVG2/shapes.html#CircleElement). A generator can produce a contour for both clipping and painting. An external provider can use any of these routes. Provider origin is independent of the drawing method. A named Circle implemented with Path must end in a supported path operation. A Circle → Path → Circle implementation loop is a provider failure even for an acyclic work.

**Termination has three owners.** The checker should reject recursive containment and check calculated cycles separately. Authored expansion stops at a supplied capability with no further authored children. Preparation must resolve that capability to supported operations or report the missing route. A provider owns termination of its algorithm, down to the renderer's drawing operations. Acyclic work can still expand enormously. Limit expansion and allow hosts to refuse or constrain executable providers. “Primitive” is relative to the layer under discussion.

For example, a provider may know how to fill a disk but have no contour query. That suffices for a decorative dot. A Reel exporting its rim still needs an analytic or generated contour, even if the renderer never consumes it. Preparation can use different providers for these two jobs if they agree on geometry.

Designer needs the radius handle, source, current writer and reliable snap and hit geometry. The checker needs types, ranges, output guarantees and requirements without running arbitrary drawing code. Runtime needs the resolved values, dependencies, supported drawing route and diagnostic identity. Authors should observe implementation differences only where promises differ, such as availability, precision or editing support. An explicit conversion to editable path segments changes the authored contract.

**Why precision belongs in this discussion.** In the [circle probe](../../experiments/composition/rewinder.mjs), four ordinary cubic segments approximated a radius-60 circle. At parameter 0.2 on the first quarter the radius was 0.016275 units too large, equivalent to 1.042 pixels at 64×. A point between the curves missed the mathematical disk and hit the flattened approximation even with 640 edges. Finer sampling cannot correct the original curve fit. This is a computed counterexample, without raster or timing measurements. Preserve the promised contour for attachments and specify tolerances for display and picking before calling two providers equivalent.

## A twin web rewinder

A slitting line sends two strips of film to separate rolls. Both read one line speed. A splice on either strip resets **only its own display marks**. A diameter reading moves the contact point along the rim, while the author can drag that point to change the drawing's guide spacing. An inspection target stays usable even when the speed is unknown. This schematic illustrates signal relationships. It makes no inference about actual roll angle, tension or splice position.

![East rewinder at four seconds, with two tangent strips and a trace of the different mark offsets](../../experiments/composition/rewinder.svg)

[Run the drawing and checks](../../experiments/composition/README.md#twin-rewinder) · [Probe source](../../experiments/composition/rewinder.mjs)

### Build the graphic

This **provisional sketch** assumes typed geometry, events, private state, custom handles and material arguments. A colon supplies fixed content, `<-` preserves a relationship and `->` routes a response. The probe computes the example directly. It does not parse this syntax.

```text
geometry Contact(L: length, r: length, side: ±1) -> point {
  require 0 < r < L
  return [L - r*r/L, side*r*sqrt(1 - (r/L)^2)]
}

mapping WebInk(status: measured Status, normal: color) -> color {
  return choose(status == fault, "#bf4c22", normal) missing "#54707c"
}

behavior Travel(speed: measured m/s, reset: event) {
  distance initially 0
  rate distance <- displayRate(speed, 8) holdOnLoss
  on reset -> set distance to 0
  expose distance
}

material Register(speed: measured m/s, reset: event, ink: color, pitch: length = 28) {
  private motion = Travel(speed, reset)
  stroke { base <- ink, marks: "white", spacing <- pitch, offset <- motion.distance mod pitch }
  missing speed -> hideMarks
}

component Reel(diameter: measured mm, side: ±1, span: length, web: strokeMaterial) emits inspect {
  value r <- drawingLength(diameter, 1 unit per 10 mm)
  anchor touch <- Contact(span, r, side)
  Circle roll { at <- [span,0], radius <- r, fill: "#e6eff0" }
  contour rim <- roll.contour
  Path strip { d <- line([0,0], touch), stroke <- apply(web) }
  HitRegion inspectRoll { shape <- rim, on activate -> inspect }
  handle at touch edits span using localX -> (localX + sqrt(localX^2 + 4*r*r))/2
}

component Rewinder(line: Line, tint: color = "#007a77", upperSpan: length = 200) emits inspect {
  value ink <- WebInk(line.status, tint)
  Reel upper { diameter <- line.upperDiameter, side: -1, span <- upperSpan,
               web <- Register(line.speed, line.upperSplice, ink), on inspect -> inspect }
  Reel lower { at: [0,115], diameter <- line.lowerDiameter, side: +1, span: 200,
               web <- Register(line.speed, line.lowerSplice, ink), on inspect -> inspect }
  anchor upperContact <- upper.touch
  Text speedLabel { at: [0,60], text <- show(line.speed), missing: "SPEED ?" }
}

component FinishingHall(e: Line, w: Line) emits inspect {
  Rewinder east { at: [50,100], line <- e, upperSpan: 200, on inspect -> inspect }
  Rewinder west { at: [410,100], line <- w, tint: "#356599", on inspect -> inspect }
}
entry FinishingHall
```

`Line` groups a status reading, signed speed, two diameter readings and two splice events. The scene author binds each hall input to its own source or simulator. Publish Reel with its geometry dependency and Rewinder with the selected Reel, mapping, material and behavior revisions. The illustration adds guides, core detail, dimensions and trace annotations. The sketch concentrates on the moving and editable parts.

**Document meaning.** `east` owns the literal 200. The upper Reel reads that value through `upperSpan`. Its local origin is the guide, its center is `(L,0)` and its contact point lies on the circle with the radius perpendicular to the strip. Positive y points down. Side chooses one of two tangents. A leader in the hall can snap to `east.upperContact` without learning the private arrangement. A missing diameter or impossible tangent must withdraw the invalid connection and show a diagnostic. Keep valid speed and status separate. A missing speed hides motion cues without deleting geometry.

**Why a handle is more than a point.** The forward equation alone cannot decide whether a drag changes the span, the radius or the guide. This handle projects onto local x, chooses the positive solution for span and follows the explicit argument back to its writable source. A derived writer requires an explicit choice. Never write a displayed radius into the measurement. A diameter change mid-gesture can invalidate the inverse even when the source revision is unchanged. The probe rejects that drag and a bound target. Eight cases across two radii, spans and sides recovered the span under a rotated, scaled frame. This tests the equations and two guards, without a live editor.

Publishing every descendant's handles up the tree would be costly. Expose the upper contact for snapping and the span for editing, then enter Reel for the private handle. If direct manipulation from the hall is required, also publish the handle and its target mapping. A generic “edit anything below here” option would couple callers to private structure. The usability cost of explicit forwarding remains open.

### Which use owns the phase?

The earlier recommendation assigned phase to each material application, but the cited experiment left “application” ambiguous. Adding a second pipe that names the same `stream` in the [old replay](../../experiments/language/replay.mjs) gave both pipes **one** trail at 91.2 units after one second. That is sensible for intentionally synchronized motion. Reusing a name alone should not silently choose synchronization.

In the sketch `Register(...)` configures a material. Passing it through Reel allocates no history. `apply(web)` at the strip's stroke identifies the application. Share the library body, immutable paint resources and pitch default. Speed and ink can also have shared sources. Re-evaluating these arguments leaves the application in place. Otherwise each speed update could restart the animation.

Within a session, `east/upper/strip.stroke` and `east/lower/strip.stroke` own independent reset histories. At each second settle the preceding interval at eight drawing units per measured metre, process any reset, then use the new reading. Missing speed holds distance and hides marks. Zero keeps stationary marks. Reverse subtracts travel. A tint, span or diameter change leaves travel intact. The guide remains the origin when the strip length changes. Removing a strip ends its application and releases its event subscription.

| Realization tested | East upper / lower at 4 s | Consequence |
|---|---|---|
| One mutable phase for the stand, either event resets it | 8 / 8 | Upper incorrectly loses 12 units. Correct for a different contract with one common reset. |
| Independent accumulation per application | 20 / 8 | The lower splice at 1 s leaves the upper strip alone. |
| One accumulated distance and a local origin subtracted per application | 20 / 8 | Same offsets at all five samples. Requires compatible speed history, scale and clock. |

West at a steady 1 m/s produced 4 / 4 modulo 28. A fresh east preview with no splice produced 20 / 20. Thus neither the library definition, the current reading nor the placement path across sessions suffices as a state key. If two layers of one stroke use the same material, distinguish their application sites too. For intentionally synchronized marks, let Rewinder own one Travel and pass its distance to both readers. **Logical independence constrains the results. The number of clocks or objects remains open.** A five-sample trial cannot prove general equivalence. Rebinding, seeking and event ordering still need a behavior study.

### Can a new graphic have parity?

The [Hopper test](#the-boundary-that-broke) showed a supplied function could return usable geometry. The stronger objection is that a perfect contour still says nothing about **how to edit its inputs**. The [Phase I checker](../../experiments/language/check.mjs) accepted a literal strip path and rejected `tangent(diameter)` as an unknown helper. Supplying a `TangentStrip` field description let it check a diameter binding. That added no geometry, handles or drawing. The rewinder needs more than the old language subset.

| Task | Least additional power needed | What would block parity |
|---|---|---|
| Make a new fitting or this Reel from supported operations | Ordinary declarations if arithmetic, square root, point and path constructors, transforms, public outputs, bindings and inverse handles are available. Supply an existing material. | Hard-coded shape lists in snapping, clipping or palette tools, or no way to describe a handle's writable target. |
| Generate an unfamiliar profile such as an involute gear | If bounded repetition and curve math suffice, stay declarative. Otherwise use a permitted separate script returning checked path data, anchors and diagnostics, or generate fixed artwork offline if parameters need never change. | An opaque pixel result loses contours. A script that only runs in Runtime leaves Designer unable to preview or hit test. Check signatures without execution and declare evaluation limits and dependencies. |
| Offer a constraint solver, specialized picking or a multi-step editing gesture beyond the handle vocabulary | A host-approved SDK extension when the task needs editor integration or native services outside permitted script capabilities. Provide bounds, feature identity, inverse edits, undo and cancellation. | Editor functions reserved for built-ins, or an unavailable extension. A declarative description confers no execution permission. |
| Introduce a new sampling or depth operation | Extend rendering only when existing paths, materials or passes cannot express the required result. A custom curve returning standard paths needs no new renderer. | A missing capability such as shared depth outside a bounded [section](water.md#b--a-view-inside-p-101). An authored reduced view must still meet the inspection task. |

Offer the same placement, discovery, diagnostics, binding, selection, hit and library workflows for every available provider. Require explicit capability descriptions and compatible implementations for the requested tasks. Preserve unsupported source and identify the missing operation. A tool may offer numeric editing while reporting unavailable custom handles. That is partial support. [Godot's editor handles](https://docs.godotengine.org/en/stable/classes/class_editornode3dgizmoplugin.html) illustrate the extra work of edit, commit and cancel. DSJ also has to preserve a writer and its source span.

## Two ways to author the same station

**A · Place a definition.** A supplied Circle and a library Pump can both serve as entries, direct children and providers of public results. A replacement must accept the caller's arguments, receive every required input and continue to provide the results and events in use. A Circle need not accept children and a Pump need not have a radius.

**B · Draw locally or use a definition.** A drawing owns its marks, contours and rules directly. Only calls to reusable symbols open a definition scope. Tools can edit many local vertices together with no library lookup. A single-mark work can use an implicit containing drawing.

A local drawing rule in B may read the actual path segments. Replacing that drawing with a sealed call requires rewriting or refusing those reads. If B guarantees substitution for every public relation, the remaining difference largely concerns representation.

| Layer | Recommended scope of uniformity |
|---|---|
| Authoring | Same selection, alignment, transforms, inspection and wiring in both. Offer handles by capability. |
| Domain | Favor A for references and compatible replacement. B distinguishes direct drawing edits from binding a call. |
| Language | Try one placement form. B can mark `draw` and `use` explicitly or infer the difference. |
| Internal representation | Either can specialize geometry records and references. B needs adapters for querying both kinds consistently. |
| Runtime | A placement can produce any number of draws, including zero. A local mark in B may still require state, hits and diagnostics. |

### The boundary that broke

Take the [Phase I tank and discharge](../../experiments/language/water.dsj). Make two independent text edits and reopen each with the unchanged [checker](../../experiments/language/check.mjs).

| Edit | Observed | What the consumer actually needs |
|---|---|---|
| Move `Path vessel` inside a new `Shell`. Keep the name `vessel` on the outer placement. | `Unresolved clip` at 22:11. Only a literal Path qualifies. | A closed contour in the liquid's frame. The new component must explicitly offer it. A private child, bounds or rendered alpha would change the promise. |
| Change the Pump target to a catalog graphic with its fields, event and `out` anchor. | `Missing anchor pump.out` at 120:11. The check searches only authored definitions for anchors. | A point with the right attachment meaning and coordinates. The origin of the implementation is irrelevant. |

The first rejection is **desirable until the contour is published**. The old vocabulary cannot express that publication. The second edit already supplies the point. These are limits of a disposable checker. They do not establish a defect in every differentiated model.

In the [geometry probe](../../experiments/composition/boundaries.mjs), A looks up public members of a placement. B adapts a local drawing feature or a reusable call's output to the same query. After explicit forwarding, a Path, a Shell with a shifted private path and a supplied parametric Hopper agreed at all 31 sampled vertices including closure under scale and rotation. Both pump forms followed a 20-unit local move from (380, 217) to (380, 237) in the outer frame. Both models refused a missing contour, a point in its place and a private path lookup.

The supplied Hopper builds straight sides and quadratic shoulders. Changing its inset from 26 to 8 brought point (18, 150) inside, where a bounds test alone would have accepted it both times. Both A and B used the same sampler and output checks. Their agreement shows feasibility, with no ranking of implementation cost.

### Matched language sketches

These examples simplify the [executable station](../../experiments/composition/twins.dsj). Positions default to the origin. Both models share the geometry and material below.

```text
record Train { rpm: measured rpm, flow: measured m3h, pressure: measured MPa }
geometry blades = "M29 29 Q10 25 20 15 L35 29 Q39 10 49 20 L35 35 Q54 39 44 49 L29 35 Q25 54 15 44 Z"
geometry bend = "C184 170 189 190 237 190 H390"

material Current(q: measured m3h, p: measured MPa) {
  bands { spacing: 28, rate <- travel(q, 1.2), brightness <- light(p, 1) }
  missing q -> holdTravelAndShowLoss
  missing p -> fixedBrightnessAndMarkPressureLoss
}
```

The blade coordinates and signed motion adapt the [water station](../../experiments/language/water.dsj). The bend is a route after its start. `join` constructs a path from that start and the remaining segments. Current uses distance along the stroke. Zero stops motion, negative flow reverses it, and loss withdraws the bands while retaining phase. A shaft rate uses a separate measurement.

**A · Placements throughout**

```text
component Rotor(speed: measured rpm, tint: color) {
  Path vanes { d: blades, fill <- tint, pivot: [32,32], angle <- integrate(spin(speed, 0.1), holdOnLoss) }
  Circle hub { at: [32,32], radius: 5, fill: "#244c41" }
}

component Pump(speed: measured rpm, ink: color = "#137856") emits inspect {
  anchor out = [64,32]
  Circle housing { at: [32,32], radius: 32, fill: "#d4e6dc", on activate -> inspect }
  Rotor rotor { speed <- speed, tint <- ink }
  Text reading { at: [76,14], text <- show(speed), missing: "— rpm" }
}

component Pipe(start: point, route: pathTail, line: Train) {
  Path wall { d <- join(start, route), stroke <- apply(Current(line.flow, line.pressure)) }
}

component PumpStation(a: Train, b: Train, rightSpeed: measured rpm) emits inspect {
  Pipe discharge { start <- right.out, route: bend, line <- b }
  Pump left  { at: [73,28],  speed <- a.rpm, on inspect -> inspect }
  Pump right { at: [73,138], speed <- rightSpeed, ink: "#16658a", on inspect -> inspect }
}

component TreatmentPlant(north: Train, middle: Train, south: Train) emits inspect {
  Circle key { at: [8,8], radius: 4, fill: "#16658a" }
  PumpStation east { at: [20,20],  a <- north, b <- middle, rightSpeed <- middle.rpm, on inspect -> inspect }
  PumpStation west { at: [460,20], a <- south, b <- middle, rightSpeed <- middle.rpm, on inspect -> inspect }
}
entry TreatmentPlant
```

**B · Local marks and reusable calls**

```text
symbol Rotor(speed: measured rpm, tint: color) {
  draw Path vanes { d: blades, fill <- tint, pivot: [32,32] }
  draw Circle hub { at: [32,32], radius: 5, fill: "#244c41" }
  rule vanes.angle <- integrate(spin(speed, 0.1), holdOnLoss)
}

symbol Pump(speed: measured rpm, ink: color = "#137856") emits inspect {
  anchor out = [64,32]
  draw Circle housing { at: [32,32], radius: 32, fill: "#d4e6dc" }
  use Rotor rotor { speed <- speed, tint <- ink }
  draw Text reading { at: [76,14], text <- show(speed), missing: "— rpm" }
  on housing.activate -> inspect
}

symbol Pipe(start: point, route: pathTail, line: Train) {
  draw Path wall { d <- join(start, route), stroke <- apply(Current(line.flow, line.pressure)) }
}

symbol PumpStation(a: Train, b: Train, rightSpeed: measured rpm) emits inspect {
  use Pipe discharge { start <- right.out, route: bend, line <- b }
  use Pump left  { at: [73,28],  speed <- a.rpm, on inspect -> inspect }
  use Pump right { at: [73,138], speed <- rightSpeed, ink: "#16658a", on inspect -> inspect }
}

symbol TreatmentPlant(north: Train, middle: Train, south: Train) emits inspect {
  draw Circle key { at: [8,8], radius: 4, fill: "#16658a" }
  use PumpStation east { at: [20,20],  a <- north, b <- middle, rightSpeed <- middle.rpm, on inspect -> inspect }
  use PumpStation west { at: [460,20], a <- south, b <- middle, rightSpeed <- middle.rpm, on inspect -> inspect }
}
entry TreatmentPlant
```

### What Document means in each case

Here is a slice of the checked meaning, independent of how it is stored. Both forms preserve the same link to the housing declaration and the event destination.

```text
A  Pump.body[0] = placement(housing, target=Circle, at=(32,32),
                            args={radius:32, fill:#d4e6dc}, activate → Pump.inspect)

B  Pump.body[0] = drawing(housing, circle(center=(32,32), radius=32), fill=#d4e6dc)
   Pump.routes  = [housing.activate → Pump.inspect]

Both   PumpStation.right.speed ← PumpStation.rightSpeed
       TreatmentPlant.east.rightSpeed ← TreatmentPlant.middle.rpm
```

Preserve typed references, omissions, paint order, dependencies and links to source. The pipe paints **before** the pump yet depends on its anchor. Resolve the outlet in station space, derive the path and distance samples, apply Current at this stroke and then paint in authored order. A second writable start coordinate would duplicate the relationship.

A keeps each ordinary edit close to its target. B highlights reusable calls and collects drawing rules. Both benefit from showing that `speed <- speed` binds the child's field to the owner's input.

```text
Definition          Placement keys        Target definition      Occurrences in plant
TreatmentPlant      east, west       ──►  PumpStation             2 stations
PumpStation         left, right      ──►  Pump                    4 pumps
Pump                housing          ──►  Circle                  4 housings
                    rotor            ──►  Rotor                   4 rotors
Rotor               vanes            ──►  Path                    4 blade paths
                    hub              ──►  Circle                  4 hubs
```

## Editing and encapsulation

**A hit locates a feature. The active scope determines the edit target.** Keep revision and occurrence with the hit. Select the direct child in scope. Enter a definition explicitly, show other affected uses and offer a return to the placement. The hierarchy can reach obscured content. Operator activation follows its own event routes.

The [two-station probe](../../experiments/composition/occurrences.mjs) uses Phase I's richer Branch between the station and Pump. After extracting Rotor, the hub at (125, 190) gives the following choices. The west hub at (565, 190) reaches the same authored blade placement through a different path.

| Scope seen through east | Selected source | Effect of editing here |
|---|---|---|
| Plant | `TreatmentPlant.east` | Move only east or change its right shaft source. |
| PumpStation | `PumpStation.right` | Move the right branch in **both** stations. |
| Branch | `Branch.pump` | Select the complete pump. Its housing and rotor stay protected. |
| Pump | `Pump.blade` | Change Rotor's placement in all four pumps. |
| Rotor | `Rotor.rotor` | Modify the private Wheel path or pivot shared by all four. |

Across 48 replay frames, moving the wheel inside Rotor preserved the compared mark fields and inspection routes after explicitly mapping `pump/rotor` to `pump/blade/rotor`. The old path no longer resolves. This was a hub hit test on known translations and a comparison of recorded values, without a Designer, full visibility testing or live state migration.

### What an editing command commits

| Task | Proposed ownership and checks |
|---|---|
| Draw and transform | Drag to create `Circle key`. Move its base transform or edit its radius. For a computed radius, show the writer and offer an explicit parameter, expression or replacement edit. |
| Change one use | `right.ink` in PumpStation affects both stations. Expose `rightInk` or fork east's station to vary only east's right pump. |
| Change the library | Open Pump, preview all four housing changes and save one definition edit. Adopting a new external revision is a separate choice. |
| Group and ungroup | Group adjacent siblings to move, clip or select together. Keep their name scope. Check order and effects before ungrouping. Group opacity on overlapping shapes differs from applying it per child. |
| Extract | Choose an origin, move internal rules with their targets and replace the selection with a placement. Publish captured reads as inputs, referenced features as results or anchors and outgoing events as routes. Flag unmapped links. |
| Duplicate | Create fresh keys and redirect links within the copy. A copied pipe alone still points outside. Review copied operation destinations and omit pending requests. |
| Detach or replace | Fork a definition under a new identity, keeping nested uses linked. For replacement, check arguments, inbound references, units, frames, events and operations. Report losses before committing. |
| Reorder or reparent | Preserve keys within the owner. Try `inverse(newParentWorld) × oldWorld`. Reject a singular inverse or unsupported shear. Recheck order, clipping, inherited paint, names and routing. A fixed transform may fail for an animated parent. |

Extracting the vessel alone requires publishing its contour, supplying shared geometry to both consumers or including the liquid in the extraction. In the last case the level relationship crosses the boundary instead. Moving a connected pump requires mapping `right.out` through the pump transform and inverse pipe transform. Dragging an attached endpoint should expose or explicitly disconnect the attachment. Contact implies no flow, feedback or operation target.

### Two identical pictures, two different upgrades

Give only east's right pump blue blades. In the [two-station trial](../../experiments/composition/occurrences.mjs), we tried exposing Branch's ink through PumpStation and separately tried forking PumpStation for east. Both produced the same mark fields and inspection routes over 48 frames. Then we changed Branch's default ink from green to brown and moved the shared right branch down ten units.

| Edit | East after the update | West after the update |
|---|---|---|
| Unmodified control | Brown, y = 168 | Brown, y = 168 |
| Forward `rightInk` with a copy of Branch's green default | Blue, y = 168 | **Still green**, y = 168 |
| Fork the station and pin only its right ink | Blue, **still y = 158** | Brown, y = 168 |

The y values are rotor frame origins. The copy introduced a second default for every caller. The fork gave east independent layout ownership. Neither is a transparent way to expose an existing setting. **Prefer forwarding that preserves omission.** If west supplies no ink, leave Branch's setting absent so it inherits. An explicit green stays green. Give an author a separate choice to set a station-wide default. This forwarding rule is a proposal beyond the tested grammar. A lost connected measurement must never become an omitted argument.

### A correct token in the wrong station

Both right pumps deliberately read `middle.rpm`. Change only the east shaft to `north.rpm`. The [fixture](../../experiments/composition/twins.dsj) pads a coordinate so two station declarations have equal length. A collaborator exchanges their order. The old offset **still contains the expected token**.

| Applied against the fixture | Observed over 48 frames |
|---|---|
| Reorder only | No mark values or inspection routes changed. |
| Edit the shared right branch to read `a.rpm` | Both right rotors and both speed labels changed. |
| Apply the old east patch after reordering | Parsing, token precondition and checking succeeded. Only **west**'s right rotor and speed label changed. |
| Resolve east again before patching | Only **east**'s right rotor and speed label changed. Undo restored the reordered source exactly. |

A gesture or external AI patch should identify the revision, owner, stable key, property, old relationship and expected affected uses. On revision change resolve them again, checking writers and dependencies. Ambiguity requires review. Check the actual change including unchanged valve and meter sources.

Patch against one snapshot with inverse edits and selection mapping. Check revisions again on undo and redo. Preserve unrelated formulas, comments, unknown valid content and omissions. Keep incomplete text, checked Document and displayed revision distinct. Flag stale previews and suspend conflicting writes. [Phase I](domain-language.md#editing-one-authoritative-work) tested targeted editing. Atomic cross-file changes and general merge recovery remain open.

## Which identities matter?

The earlier vocabulary gave Definition, Component, Placement, Occurrence and Instance similar prominence. That suggests five objects where authors need just a declaration and a use, plus enough context to answer two different questions about repetition.

| Operation | Distinction to keep | What can disappear |
|---|---|---|
| Publish Pump and Register together | Both are definitions with identity, a contract, requirements and a selected revision. Pump **is** the component definition. | A second Definition wrapping Pump contributes no meaning. A local literal needs no publication identity. |
| Change the right pump's ink or every Pump's housing | The placement belongs to PumpStation. Its transform, arguments and routes live there. Pump owns the housing. | An expanded copy of Pump under each caller would obscure the shared edit. |
| Find which right pump is being inspected offline | One authored `right` is reached through `east/right` and `west/right`. “Occurrence” is convenient shorthand for the entry and that chain of scoped uses. | No stored occurrence object. Reconstruct paths as needed. Public bindings still cannot reach through private children. |
| Run the same work in preview and in a host | Qualify the occurrence and the local control, rule or application site by session. East's lower strip had offsets 8 and 20 with different reset histories. | “Live instance” describes this context. A separate formal Instance type or allocation per mark adds no guarantee. |
| Reorder, extract, reprepare or rebind | Use stable owner-local keys for referenced content. Map changed paths during extraction. Qualify hits by revision and plan, callbacks by the active binding lifetime. | Array offsets, display labels, draw slots and source spans cannot identify a use across edits. A group can move without renaming its members. |

Keep these **optional** public capabilities separate from the minimum placement contract. Expose constrained configuration and read-only derived results, anchors or contours, measurement inputs with quality and provenance, events and typed operation routes as needed. A public contour need not expose private vertices. A pressure loss can withdraw brightness modulation while flow continues. An activation can open a private panel or forward an intent with its origin. The host retains authority over operations.

In a [separate simulated ledger](../../experiments/composition/occurrences.mjs), rejecting east's 32.5 Hz request left west's 24 Hz draft alone. After a route changed away and back, the occurrence, route, requested value and request number repeated. A binding generation distinguished the old reply. No receipt writes a measurement. Use a session boundary plus an unambiguous request identity across binding lifetimes. Retire affected callbacks, subscriptions, timers and visual resources on rebind or close, keeping shared assets until their last user leaves. The ledger tested reply matching in one session, without host operations, resource accounting or evidence for seamless migration.

## Preparation and execution

A can resolve Circle once against a supplied definition and specialize each set of arguments. Repeating that lookup or creating a generic instance on every draw would waste work. B can emit local shapes directly, but must link the owner's separate rules to the correct features and retain that mapping after batching. Both must trace a symptom such as a stopped rotor back through the chosen entry. After changing east's right shaft source to north in the station sketch, an inspector should recover this trail.

```text
east/right/rotor/vanes.angle → Rotor.speed → Pump.speed → PumpStation.rightSpeed
                             → TreatmentPlant.east.rightSpeed → north.rpm
                             → observation, quality, sample time
```

Show the last accumulated angle separately from the current rate. A valid zero and a missing reading can produce the same stationary picture. A source span alone also cannot distinguish this occurrence from west.

| Case | Work to retain or avoid under either model |
|---|---|
| One static rectangle | Resolve defaults and transform. One mark can have zero readers, clocks, subscriptions and mutable control objects. |
| 10,000 static rectangles | Flatten compatible transforms and batch without changing order, clips or blending. Keep correspondence for inspection and picking. Isolate masks and overlapping translucent groups where required. |
| Thousands of indicators | Index changed readings and quality to affected properties. Separate sparse evaluation from repaint cost. Dense updates can favor a contiguous scan. |
| Repeated animated pumps | Share contours, paint programs and checked rules. Advance only relevant phases through sample boundaries. Keep drafts, requests and independently changing material parameters local. Allocate interaction state on demand where observable behavior permits. |
| Deep stations | Share immutable subplans. Materialize only needed occurrences, with limits and reconstructible addresses. Culling a drawing alone cannot discard pending feedback or required time history. |

The [preparation probe](../../experiments/composition/prepare.mjs) produced identical arrays from A and B. One layout stores the complete sequence of 32-bit local keys per mark. Another stores parent and key per visited occurrence plus a hit index per mark. Every slot was traced to its original position with traversal reversed from key order.

| Measured bytes | Bounds and ink | Input index | Full paths | Parent links and hits |
|---|---:|---:|---:|---:|
| One rectangle | 20 | 0 | 4 | 12 |
| 10,000 direct rectangles | 200,000 | 0 | 40,000 | 120,000 |
| 4,096 direct indicators | 81,920 | 16,384 | 16,384 | 49,152 |
| 4,096 leaves at depth 12 | 81,920 | 0 | 196,608 | 81,904 |

The last two columns are alternatives. Full keys were cheaper for shallow drawings. Prefix sharing won in the binary tree, at the cost of walking links. The indicator probe updated seven indexed inputs and verified all colors. These are allocated array lengths for synthetic uniform depths and one consumer per input. They exclude author data, source ranges, allocator overhead, geometry search, temporary work and rendering. **No timing or total memory ranking follows.** The [earlier batching trial](graphics-evidence.md#timings) measured submission benefits for repeated shapes on one setup. Unique paths and clipping can remove that opportunity.

**Geometry** benefits from parameters, reuse and operations such as joining or transforming curves. Preserve editable segments, constraints and pivots. A contour can feed a geometric clip. A soft mask needs coverage from another drawing, its compositing order and a hit policy. Neither follows from the visible bounding box. Keep text as content, alignment and font requirements. Shaped glyphs and path samples are rebuildable. A replacement font can change bounds and attachments.

Backdrop effects need ordered inputs and expanded bounds. Trails need history and reset rules. A bounded [pump section](water.md#b--a-view-inside-p-101) can present one placement with its own camera and solid picks. Independent readings can replace an optional illustration. They cannot satisfy required depth inspection. Revisit that boundary if ordinary pipes must weave through the section.

## Evidence from other systems

These are documented mechanisms. The cost and transfer judgments are specific to DSJ.

| Primary evidence | Lesson and limit |
|---|---|
| Qt supports [QML and registered C++ types](https://doc.qt.io/qt-6/qtqml-typesystem-objecttypes.html), distinguishes [visual and object parents](https://doc.qt.io/qt-6/qtquick-visualcanvas-visualparent.html) and [batches a separate scene graph](https://doc.qt.io/qt-6/qtquick-visualcanvas-scenegraph-renderer.html). | Supports A with different providers and execution. Visual order cannot decide ownership. DSJ must maintain its own source correspondence through batches and clip barriers. |
| [SVG 2 use](https://www.w3.org/TR/SVG2/struct.html#UseElement) distinguishes referenced artwork, the use element and generated instances. It specifies event retargeting across the boundary. | A credible basis for B and scoped selection. Inherited style and instance behavior complicate extraction. Retargeting alone can hide the origin needed for a receipt. |
| Flutter [inflates a widget per use into elements](https://api.flutter.dev/flutter/widgets/Widget-class.html). [Component elements](https://api.flutter.dev/flutter/widgets/ComponentElement-class.html) compose children while [render object widgets](https://api.flutter.dev/flutter/widgets/RenderObjectWidget-class.html) create rendering objects. | Composition can terminate behind a uniform vocabulary. A persistent element for every occurrence would incur bookkeeping even for passive marks. DSJ can reconstruct some identities. |
| Godot [hides instantiated scene contents by default and exposes overrides](https://docs.godotengine.org/en/stable/getting_started/step_by_step/instancing.html). [PackedScene](https://docs.godotengine.org/en/stable/classes/class_packedscene.html) saves owned nodes. [Penpot](https://help.penpot.app/user-guide/design-systems/components/) distinguishes linked copies, overrides and detaching to a group. | Make edit scope and reset visible. A visual child can fall outside a save boundary. Detaching a live control to ordinary artwork would discard its contract, which argues for an explicit fork. |
| Ignition Perspective [views](https://docs.inductiveautomation.com/docs/8.1/ignition-modules/perspective/views-in-perspective) can serve as screens or be embedded through components with directional parameters. Its [embedding guide](https://docs.inductiveautomation.com/docs/8.1/appendix/components/perspective-components/perspective-embedding-palette/perspective-embedded-view) warns about nesting costs. | An industrial precedent for scene as a role, even with distinct technical representations. Per-view startup and parameter exchange would be expensive defaults for individual shapes. |

## Owner decisions

| Reasonable to decide now | Why, and what still needs testing |
|---|---|
| Share declaration and reference semantics across kinds. Reserve Component for placeable definitions, including layout and hit-only uses. | This preserves a predictable palette and permits reusable nonspatial behavior. Reopen the broader component model if independent nonspatial mounting and substitution become real host requirements. |
| Prefer A for public placement, attachment and replacement. Treat a scene as an entry role. | Both A and B passed the limited probes. Try B on real vector imports if direct drawing records keep more constraints or materially simplify editing. A separate viewport may be necessary for spatial or input isolation. |
| Keep public variation explicit and preserve omission. Require an identifiable owner for stateful applications, with intentional sharing. | The upgrade and phase trials expose silent coupling. Test whether authors can change a deeply nested outlet or handle without excessive forwarding, then upgrade the library. |

**Defer the mechanisms.** Values and relationships need to settle quality, default forwarding, geometry spaces, tolerance and invalidation. Behavior needs to test event ordering, reset, rebind and teardown under real data. Language and Designer need to try the handle and material sketches with human and external tool edits. Runtime and extension work should compare provider capabilities, trust, lifetime, presentation and picking on actual hosts. The probes select no grammar, storage layout, renderer, execution engine or permanent module boundary.

**Smallest vocabulary.** A *definition* says what can be reused. A *use* selects it and supplies arguments in context. A *component* is a placeable definition and its spatial use is a *placement*. Geometry, material, behavior and interaction say what a use means. A scene is a role, an occurrence is an address and a live instance is a use in a session. “Graphic” describes the result, “resource” a dependency and “primitive” a stopping point for a particular provider. No extra authored entities follow from those words.
