# From Circle to TreatmentPlant

**Phase II · Component and composition model · Research for owner review · 22 December 2026**

[Product Vision](../product-vision.md) · [Accepted directions](../research-directions.md) · [Reproduce the probes](../../experiments/composition/README.md) · [Owner decisions](#owner-decisions)

[Failed substitutions](#the-boundary-that-broke) · [Vocabulary](#vocabulary-and-composition) · [Model comparison](#two-ways-to-author-the-same-station) · [Editing](#editing-and-encapsulation) · [Identity](#interfaces-and-identity) · [Extensions](#where-the-common-contract-ends) · [Execution](#preparation-and-execution)

## Recommendation

**Give every placeable graphic the same component contract.** An author can draw a Circle directly, place a Pump from a library or place an entire PumpStation. Each has a position in the drawing, a local frame, a target definition and a set of public choices. A Circle's definition can come with the drawing system. Drawing one adds one placement. The author writes no wrapper, interface declaration or lifecycle code.

The consequential decision is **what another component may rely on**. A pipe connected to `pump.out` should still work if a supplier replaces a hand-drawn Pump with a specialist graphic offering the same outlet and other required capabilities. Conversely, replacing a tank outline with a sealed component that offers no contour should flag the liquid's broken clip before the edit is committed.

I recommend **A, unified placement semantics with specialized contents and execution**. Keep geometry, material and behavior as distinct things a component can use. Keep groups local. Treat a scene as a role and choose an entry explicitly. The strongest alternative, **B**, gives local drawings and reusable calls separate meanings behind the same tools. Both passed the narrow geometry and preparation trials. I favor A because the same replacement rule can apply in text, Designer, library checking and third-party graphics. B has a real advantage if most work consists of editing local paths together and very little crosses a reuse boundary.

### What changed since Phase I

The owner approved the [vision](../product-vision.md) and [directions](../research-directions.md). These include independent use and reuse, equal standing for visual and textual authors, a preference for dedicated declarative text and Document as authored meaning. Expressing structure and behavior in one language remains an investigation. **The owner's preference for unifying components and this report's recommendation are both pending review.**

- The [technical plan](technical-plan.md#3-how-a-work-operates) distinguished shapes from reusable interfaces. [Authoring](authoring.md#composition-without-a-compulsory-hierarchy) showed why a pump move should preserve an attachment and how to extract a rotor. [Language](domain-language.md#what-the-experiments-established) put primitives and authored definitions in similar declarations. I initially expected that shared notation and distinct rules underneath would suffice. The two broken references below changed my view about where to share rules.
- [Station graphics](graphics.md#what-the-measurements-change) traced picks through batching. The [water works](water.md#where-2d-and-3d-should-meet) localized depth interactions inside a section. These support preserving a route back to the author and testing bounded views. Neither selects a renderer. The [older four-pump exercise](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/docs/architecture/adr-component-authoring-model.md#o4-两座站里的四台完整泵) supplies a scenario, with no compatibility requirement.

## The boundary that broke

Take the [Phase I tank and discharge](../../experiments/language/water.dsj). Make two independent text edits and reopen each with the unchanged [checker](../../experiments/language/check.mjs).

| Edit | Observed | What the consumer actually needs |
|---|---|---|
| Move `Path vessel` inside a new `Shell`. Keep the name `vessel` on the outer placement. | `Unresolved clip` at 22:11. Only a literal Path qualifies. | A closed contour in the liquid's frame. The new component must explicitly offer it. A private child, bounds or rendered alpha would change the promise. |
| Change the Pump target to a catalog graphic with its fields, event and `out` anchor. | `Missing anchor pump.out` at 120:11. The check searches only authored definitions for anchors. | A point with the right attachment meaning and coordinates. The origin of the implementation is irrelevant. |

The first rejection is **desirable until the contour is published**. The old vocabulary cannot express that publication. The second edit already supplies the point. These are limits of a disposable checker. They do not establish a defect in every differentiated model.

In the [new geometry probe](../../experiments/composition/boundaries.mjs), A looks up public members of a placement. B adapts a local drawing feature or a reusable call's output to the same query. After explicit forwarding, a Path, a Shell with a shifted private path and a supplied parametric Hopper agreed at all 31 sampled vertices including closure under scale and rotation. Both pump forms followed a 20-unit local move from (380, 217) to (380, 237) in the outer frame. Both models refused a missing contour, a point in its place and a private path lookup.

**Inference.** Shared capability checks matter more than the storage distinction. We supplied the same output semantics to both trials, so their agreement demonstrates feasibility. The trials do not measure implementation effort or justify making every drawable expose its outline.

## Vocabulary and composition

| Term | Proposed meaning and limit |
|---|---|
| Graphic | The visual work or part an author sees and edits. Useful everyday language. No extra object between a component and its drawing. |
| Geometry | Shape or spatial data in a specified frame. A cubic, a contour and an outlet point can be used without painting or placing them. A Path uses geometry and gives it a place and appearance. |
| Primitive | Where expansion ends for an available drawing capability. An implementation description. A Circle may lower to curves, a native operation or a mesh. No fixed list of privileged author types follows. |
| Component | A placeable visual definition with a public contract, possibly as small as its placement defaults. Use “a pump on the canvas” for a placement of Pump. |
| Composite component | A component whose body composes other placements. A descriptive adjective. A caller need not know whether the body is supplied code or an authored drawing. |
| Definition | The reusable description selected by name and revision, including requirements and any private body. A supplied definition can be described without exposing executable internals. |
| Placement | One authored use in an owning definition. It records target, order, local transform, supplied settings, bindings and routes. A simple literal can stay anonymous until something needs to address it. |
| Occurrence and instance | An occurrence is one path to a placement from a chosen entry. A live instance is that occurrence in one running session. “Instance” alone is ambiguous during editing. Neither requires a separate allocated object. |
| Scene | The composition being assembled or viewed. A work chooses a root and supplies its context. The same definition can be placed elsewhere. |
| Material | How a surface, stroke or region looks, possibly over time. It has an application site and coordinate requirements. It need not occupy a position in paint order by itself. |
| Behavior | A relationship, animation or response owned by a definition and applied in context. It can affect several marks. Its current phase or draft belongs to a live use. |
| Resource | Something referenced or required, such as a font, model, library definition or described signal. Its own kind determines resolution, sharing and lifetime. A reference to a meter grants no authority to operate equipment. |

A component needs a **visual role**, even if it produces no pixels at a particular time or just arranges children. A pure conversion or data subscription has no reason to be placed. Tools must be able to discover how to place and validate the component and what it needs to run. Additional public members, author-written content, events, state, a clock and independent startup are all optional.

```text
Definition          Placement keys        Target definition      Occurrences in plant
TreatmentPlant      east, west       ──►  PumpStation             2 stations
PumpStation         left, right      ──►  Pump                    4 pumps
Pump                housing          ──►  Circle                  4 housings
                    rotor            ──►  Rotor                   4 rotors
Rotor               vanes            ──►  Path                    4 blade paths
                    hub              ──►  Circle                  4 hubs
```

Expand ordered placements through their definitions until a supplied capability can produce the result. A supplied type may itself use simpler drawing operations. Reject direct and indirect containment cycles with the chain of uses. Visiting Pump from two branches is harmless. Check calculated dependencies separately, including cycles through anchors or bounds. A finite tree can still be enormous. Count potential expansion before eager allocation. Dynamic repetition would need finite limits and stable item keys. Leave arbitrary recursive programs outside this proposal.

**Entry test.** A Circle with radius and paint needs a frame and surface. A Pump can run with simulated measurements, a clock and a recorder for intents. A commissioned plant additionally needs its resource mappings, permitted operations and any required visual capabilities. Provide a root placement even when implicit. Embedding the plant retains declared site dependencies unless an author exposes them as parameters. Never search the enclosing scene for similarly named devices. A new viewport, camera or isolated host session is an explicit need, independent of choosing the entry.

## Two ways to author the same station

**A · Place a definition.** Every placement supplies arguments to a definition. A supplied Circle and a library Pump can both be root entries, direct children and providers of public results. A replacement must accept the caller's arguments, receive every required input and continue to provide the results and events in use. This asks DSJ to describe even built-ins precisely. A Circle need not accept children and a Pump need not have a radius.

**B · Draw locally or use a definition.** A drawing owns its marks, editable contours and rules directly. A mark can be named, bound, hit, moved and clipped. Only a call to a reusable symbol opens an independent definition scope and supplies an interface. Local drawing tools can operate on vertices or many marks together without consulting a library. A single-mark work can use an implicit containing drawing. Replacing local art with a reusable call changes ownership, may turn direct reads into published outputs and must account for rules still owned by the caller. A common query can hide much of this difference.

**A deciding example.** Should a user-defined precision dial be eligible wherever a supplied dial provides an adjustable radius, an activation event and a needle anchor? A says yes if it meets those requirements. B can answer yes through an adapter, but a local drawing rule may also read the supplied dial's actual path segments. Those reads must be rewritten or the swap refused. I would make substitutability the default for public relations and keep segment editing available inside the owning drawing. If B makes the same guarantee for every public relation, the remaining difference largely concerns representation.

| Layer | Choice and consequence |
|---|---|
| Authoring experience | Unify in both. Same selection, alignment, transforms, property inspection, wiring and composition. Offer handles by capability. “Edit radius” and “open definition” apply in different situations. |
| Domain semantics | Favor A for placement, reference, replacement and public capability checks. Preserve different meanings for a contour, a child, a rule and an asset. B keeps a substantive distinction between editing local drawing data and binding a call. |
| Language | Try one declaration form for placements. B can make the distinction visible with `draw` and `use` or infer it. A may still have concise path literals. Syntax alone settles little. |
| Internal representation | Allow specialized geometry records, definition references, ordered groups and separate indexes under either choice. A's common queries need no universal node structure. B needs consistent adapters at every public editing surface. |
| Runtime | Specialize both. A placement may produce zero, one or many drawing operations. B's inline graphics may still require state, hit testing and diagnostics. |

### Matched language sketches

These are provisional examples, independent of the [executable fixture](../../experiments/composition/twins.dsj). Both use the following shorthand. A colon supplies fixed content, `<-` preserves a relationship in the enclosing scope and `->` forwards an event. `at` defaults to the local origin. A named setting with a default may be omitted. The simulator supplies records of independent measurements.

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
  Path wall { d <- join(start, route), stroke <- Current(line.flow, line.pressure) }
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
  draw Path wall { d <- join(start, route), stroke <- Current(line.flow, line.pressure) }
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

| Source fact | A | B |
|---|---|---|
| Pump body in paint order | Placements `housing → Circle`, `rotor → Rotor`, `reading → Text` | Drawing instruction with editable circle fields, call to Rotor, text instruction |
| Rotor motion | `vanes` references Path. Its angle argument is bound to a stateful expression in Rotor. | Rotor owns path data and a rule targeting that local mark. Extracting it moves or rewrites the rule. |
| Station discharge | A Pipe placement reads the public point on the right placement. | A Pipe call reads the public point on the right call. A local pump drawing would instead supply a local geometric feature. |
| Entry and uses | Two placements reference PumpStation. `east.rightSpeed` reads `middle.rpm`. | Two symbol calls with the same source bindings. The entry's small key is local drawing data. |

In both, Document preserves typed references, omissions, public declarations, ordered content, rules and requirements. Keep links to the actual source spans. Resolve names across the whole owner before computing dependencies. The pipe paints **before** the pump yet depends on its anchor. Preparing in paint order alone would fail. Prepare the outlet in station space, derive the path and its distance samples, bind Current at this stroke, then draw in authored order. The source never needs a second writable start coordinate.

A keeps the ordinary edit next to its target. B makes the transition to a library call obvious and can keep several related drawing rules together. Either could offer both rule locations with one writer per property. Neither eliminates the need to follow a reading across definitions. `speed <- speed` binds the child's field to the owner's input. Showing both resolved names helps a human or an external agent avoid changing the wrong side.

## Editing and encapsulation

**A hit locates a feature. The active scope determines the edit target.** Keep the displayed revision, occurrence and feature from the hit. Choose the direct child in the current editing scope. Reveal nested contents through an explicit action, with a breadcrumb, a highlight of other affected uses and an exit back to the placement. A hierarchy view can reach obscured content. Operator activation follows authored interaction routes independently of Designer selection.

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
| Draw and transform | Drag in the active frame to create `Circle key`. A later drag changes its base transform. A radius handle edits radius. For a computed radius, show the binding and offer parameter, expression or explicit replacement. Never save a sampled radius over its writer. |
| Change one use | Setting `right.ink` inside PumpStation affects both stations. To vary only east's right pump, expose `rightInk` upstream or fork east's station. The choice affects future updates. |
| Change the library | Open Pump deliberately, preview a housing change at the four occurrences and save one definition edit. Show the exact referenced revision and affected callers. Adoption of a new external revision is a separate change. |
| Group and ungroup | Group adjacent siblings in place for a shared transform, order, clip or selection. Enter the group to select members. Keep the enclosing definition's name scope and ownership. Ungroup only if transforms and visual effects can be preserved. Group opacity on overlapping shapes differs from setting each child's opacity. |
| Extract | Give selected content its own origin and definition. Replace the selection with a placement. Move internal rules with their targets. Turn captured reads into inputs, outward references into explicit results or anchors and outgoing events into routes. List unmappable edges before touching source. |
| Duplicate | Assign fresh placement keys, reuse targets, redirect internal links within the copied set and review external links. A copied pump and pipe should connect to each other. A copied pipe alone still points outside. Surface copied operation destinations. Never copy pending requests. |
| Detach or replace | Fork the selected definition under a new identity with its settings and dependencies intact. Keep nested library uses linked unless explicitly forked. For replacement, retain compatible placement arguments and inbound references. Check required inputs, units, geometry spaces, event payloads and operation routes. Report losses before committing. |
| Reorder or reparent | Preserve keys within the owner. For a new parent frame use `inverse(newParentWorld) × oldWorld` as the new local transform. Recheck stacking, clipping, inherited paint, name resolution and routing. Reject a singular inverse or unsupported shear. A fixed transform cannot generally preserve an animated parent across time. |

**Grouping changes how a drawing moves. Composition relates parts. Reuse shares a definition. Encapsulation controls which relationships can cross it.** For example, extracting the vessel alone requires publishing its contour, passing shared geometry into both users or including the liquid in the extraction. In the last case the level relationship crosses the boundary instead. A new parent can also separate two formerly interleaved layers. Offer a different selection or an explicit visual change when order cannot be preserved.

A geometric reference carries a frame. Map `right.out` through the pump's local transform and into the pipe's frame with the inverse pipe transform. Preserve the relationship through a move, including at later times. A designer changing the route edits its free controls. Dragging the attached endpoint should expose the attachment or explicitly disconnect it. Never infer flow, valve feedback or an operation target from contact.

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

A revision check and a semantic target serve different purposes. A visual gesture or external AI edit should identify the owner, stable local key, property, old relationship and expected affected uses. On revision change, locate them again and recheck the enclosing scope, dependencies and writers. A reused name or ambiguous identity calls for a conflict. Verify the actual change, including unchanged meter and valve sources, before publishing. Type compatibility cannot detect the mistake above.

Use source-aware patches against one snapshot for the change, inverse and selection mapping. Check undo and redo against their expected revisions. Preserve unrelated formulas, comments, unknown valid content and omissions. Keep incomplete text, last checked Document and displayed revision distinct. Label stale previews and suspend conflicting writes. [Phase I](domain-language.md#editing-one-authoritative-work) supplies the earlier round-trip evidence. Atomic cross-file edits and general merge recovery remain untested.

## Interfaces and identity

| Optional public capability | Meaning at the boundary |
|---|---|
| Configuration and customization | Named radius, rotor ink, route or material choice with domain and defaults. Prefer explicit variation points to arbitrary private descendant overrides. A published slot for replaceable content would also need ownership, frame and event rules. |
| Measurements and derived results | Bind typed readings with quality and provenance. Expose a read-only result when another component needs it. A lost connected reading differs from omission and from zero. A failed pressure input can withdraw brightness modulation while valid flow continues. |
| Anchors and geometry | Offer a point, directed connection or contour only when promised. Describe units, frame, orientation and change dependencies. A location alone cannot satisfy a clip. A public contour need not expose editable private vertices. |
| Interaction, events and operations | A local hit can open a panel, update a private draft or emit `inspect`. A parent can handle or forward an event while retaining origin. Route a typed setpoint request explicitly to a host capability. Authorization, execution and plant truth remain external. |

**Follow identity across representations.** A definition has a logical identity and a selected revision. A placement key belongs to its owner, independent of label, sibling order or text offset. A group can have its own edit key without renaming its members. An occurrence follows the chain of definition uses and local keys from the entry. An extraction changes that chain and needs a correspondence for editors. Keep this address for inspection. Public bindings cannot traverse it to reach private content.

A prepared draw slot or expression index is valid only with its plan and revision. Retain or reconstruct the occurrence, defining property, source span, public forwarding chain and geometric feature. In a session, qualify state by occurrence and owning rule or control. Invalidate stale hits on revision changes and stale callbacks on disposal. Reusing a name, binding target or numeric slot cannot establish continuity.

In a [separate simulated ledger](../../experiments/composition/occurrences.mjs), rejecting east's 32.5 Hz request left west's 24 Hz draft alone. After a route changed away and back, the occurrence, route, requested value and request number repeated. A binding generation distinguished the old reply. No receipt writes a measurement. Use a session boundary plus an unambiguous request identity across binding lifetimes. Retire affected callbacks, subscriptions, timers and visual resources on rebind or close, keeping shared assets until their last user leaves. The ledger tested reply matching in one session, without host operations, resource accounting or evidence for seamless migration.

## Where the common contract ends

**Geometry** benefits from parameters, reuse and operations such as joining or transforming curves. Preserve editable segments, constraints and pivots. A contour can feed a geometric clip. A soft mask needs coverage from another drawing, its compositing order and a hit policy. Neither follows from the visible bounding box. Keep text as content, alignment and font requirements. Shaped glyphs and path samples are rebuildable. A replacement font can change bounds and attachments.

**Materials** can compose layers and share presets. **Behavior** can share named expressions, event responses and animation recipes. Both can use typed parameters and explicit dependencies. Neither naturally inherits the placement's picking, parent transform or selection scope. Current can share one immutable description across pipes while each application retains its own rate, tint and accumulated travel. A bend invalidates distances and hits. A tint edit need not reset phase. Backdrop sampling needs ordered passes and expanded bounds. A trail needs history and reset rules. A material parameter cannot supply either facility by itself.

**A third-party curve.** A supplier might offer `Hopper vessel { inset: 26 }` as easily as Circle. In the probe a small function produces straight sides and quadratic shoulders. Changing inset to 8 brings local point (18, 150) inside. Bounds alone would have selected it before the edit too. The sampler, clip query and hit test required no new shape branch. This is an example of a specialist graphic reducible to existing geometry.

For a new curve algorithm, publish a versioned description of parameters, units, ranges, contour or anchor promises, bounds, hit features and supported edits. Supply the implementation for evaluation, invalidation and any specialist drawing. The same description should drive palette discovery, textual checks, completion, selection, transforms and bindings. A handle maps back to a parameter or shows its writer. Precise handles require that extra mapping. Preserve parameters when preview is unavailable. Converting to ordinary paths is an explicit loss of parametric editing.

**Equal authoring status is feasible within known semantics.** Host permission to run code, allocate resources or issue an operation is separate. A descriptor alone cannot install a drawing algorithm. Check requirements before activation, preserve unresolved source, and offer only an authored reduction that meets the task. A bounded [pump section](water.md#b--a-view-inside-p-101) can look like one placement with its own camera, projection and solid picks. Numbers can replace an optional illustration. They cannot satisfy required depth inspection. If ordinary pipes must weave through that view, revisit the compositing boundary.

## Preparation and execution

A can resolve Circle once against a supplied definition and specialize each set of arguments. Repeating that lookup or creating a generic instance on every draw would waste work. B can emit local shapes directly, but must link the owner's separate rules to the correct features and retain that mapping after batching. Both must trace a symptom such as a stopped rotor back through the chosen entry. For the east edit in the sketches, the trail should read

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

| Decision requested | Working recommendation | What would change it |
|---|---|---|
| Where should unification stop? | Adopt A for placement and public capabilities. Allow specialized records and execution. | Prefer B if representative vector editing or import loses constraints under A, or if B preserves cross-kind substitutions with materially simpler authoring and checking. |
| What may cross a reuse boundary? | Expose settings, anchors, contours, events and operations explicitly. Preserve omission when forwarding. Keep groups local. Fork when the author wants independent ownership. | Frequent one-off changes forcing long forwarding chains or large forks would justify testing constrained nested overrides or published replacement slots against library upgrades. |
| What can run as a scene? | Allow any supplied visual root. Require explicit dependencies and visible capability failure. | Introduce a separate view boundary where independent lifecycle, input isolation, camera or trust requires it. Revisit bounded rendering if shared depth is routine. |

**Next Phase II investigations.** Values should settle quality, defaults, units and read-only results. Relationships should specify ownership, frame conversion, identity through refactors and dependency cycles. Behavior should replay independent drafts, event forwarding, phases and late feedback across real binding changes. Language work should try both sketches with authors and external tools, including recovery after the reordered edit. Runtime work should compare selective allocation with retained occurrences on actual artwork, checking traces, teardown and host replacement.

The largest open risk is the cost of making a local exception deep inside a shared drawing. Give authors a real station and ask them to change just one outlet, keep its clip and operation routing correct, then adopt a library update. Record accidental shared changes, edits to callers, lost geometry and inspection failures. That result could reverse the preference for A or change the override policy. No grammar, file format, implementation stack or module boundary is selected here.
