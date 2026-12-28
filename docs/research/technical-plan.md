# DSJ as a complete development kit

**Historical Phase I technical plan.** The [Phase III decisions](../research-directions.md#phase-iii-decisions) and [approved engineering sequence](first-milestone.md#order-of-work) supersede the proposed research sequence and working preferences below. The comparisons remain useful when revisiting a choice.

The [owner-approved Product Vision](../product-vision.md) establishes product direction. This plan explores implementation choices. The [initial study](README.md) and [experimental record](evidence.md) preserve earlier evidence. Their recommendations remain hypotheses. The [station study](graphics.md) follows the data-to-graphics relationship through editing, execution and selection.

[Product](#1-product-and-technical-objectives) · [Capabilities](#2-technical-landscape) · [System](#3-how-a-work-operates) · [Workflows](#4-end-to-end-workflows) · [Alternatives](#5-architectural-alternatives) · [Graphics futures](#graphics-futures) · [Dependencies](#6-decision-dependencies) · [Reassessment](#7-what-survives-the-first-study) · [Validation](#8-research-sequence) · [Owner questions](#9-owner-decisions)

## 1. Product and technical objectives

### Executive summary

DSJ lets people describe an industrial picture **once**, give it behavior, reuse it in different settings and run it wherever a compatible environment supplies the required resources. Three people must be able to change different things independently.

- A component author changes how a pump looks and reacts without knowing the installation.
- A scene author changes which pumps are present and what supplies their values without rewriting the pump.
- A host developer connects a site and enforces its permissions without rebuilding the application every time an engineer edits a drawing.

A text-only developer must be able to perform the first two jobs. A work therefore needs a meaning that survives closing Designer, leaving the originating machine and receiving different live values. A host must be able to determine what the work needs before it allows execution.

**The first architectural hypothesis** is to give the authored definitions a small, explicit meaning, check them against available resources, then create independent live instances on demand. Initially try preparing directly from those definitions when loading. Test this against two credible alternatives. One makes a native graphics document the center of the product. The other compiles the work into a separately loadable program. The choice affects the cost of every edit, how a host accepts changes and how an author explains a wrong picture. Section 5 gives reasons to choose each.

**Invest where later changes would restrict authors.** Compare native document rendering, explicit 2D drawing, accelerated vector composition and a real-time scene engine in the first architectural investigation. A live definition can feed any of them. The extra cost of preserving editable paths, individual placement identity and effect inputs through optimization may pay for years of creative freedom. A renderer that meets today's frame target can still fail this test. See [Graphics futures](#graphics-futures).

**Decide the observable behavior first.** What survives an edit? What belongs to one placement? What does an unavailable reading mean? What can the host replace? These questions can invalidate an entire design. Libraries, physical packaging and even the point at which compilation happens can remain open while we answer them.

### Commitments and scope

The vision gives equal standing to visual and textual authoring. The document preserves structure and behavior references. DSL L1 expresses bindings, conversions and conditions. L2 connects values to visual properties, animation, events and simple local state. Custom scripts (L3) use an established language with explicit permissions and lifetimes. A blink interval belongs in the DSL. Equipment recovery, request retries and timeouts stay outside it. Fundamental 2D drawing, editing, animation and live visualization need to work together from the outset. Richer effects and eventual 2D/3D integration must remain plausible.

Designer, Runtime, SDK and CLI name capabilities. Standalone use can be as small as a browser environment that supplies a surface, a work and simulated inputs. A third-party application can do the same with live resources. Standalone use requires neither Designer nor a separate playback product. No delivery format is prescribed. An ordinary work change must be loadable with the existing compatible host and Runtime. Preparing the revised work is allowed.

DSJ owns visual meaning and interaction. Hosts or external services own site connectivity, identity, authorization, actual equipment operations and durable operational records. A host can delegate storage or resource lookup without transferring those responsibilities to the drawing. DSJ has no mandate for automation, business workflows, BI, reports, device administration, a marketplace or hosting. Browser use comes first. Native desktop is outside scope and mobile presentation is deferred.

## 2. Technical landscape

Each row connects a user task to the responsibility that makes it possible, its boundary and the next decision. The rows overlap deliberately. They are not a package list.

**Early** means a semantic question to answer before publishing works. **Compare** means a capability is required but its mechanism needs evidence. **Later** means an enhancement whose cost should be tested selectively. A future scenario alone does not justify implementing it now.

### Creating a work that can be changed

| User need and purpose | DSJ responsibility and boundary | Relationship and hardest failure | Decision and timing |
|---|---|---|---|
| Edit a project in more than one tool | Represent authored intent, stable references, revisions, explicit overrides and omissions. The host chooses storage. | Save, undo, rename and upgrades all depend on identity. Recreating source from display values loses formulas. | **Early** define preservation and edit authority. **Compare** source syntax and patch strategies. |
| Draw precise, scalable industrial graphics | Define paths, curves, transforms, local origins, strokes, paint, text, layer order and clipping. Leave rasterization to the chosen drawing mechanism. | Editing, animation, import and picking must agree on bounds. A rotated group or substitute font exposes disagreement. | **Early** agree coordinate, text and paint examples. **Compare** native versus owned geometry. |
| Select and manipulate what is visible | Resolve hit targets, handles, snapping and text input. Track temporary gestures separately from committed changes. | A dragged child may be an instance, a definition or a computed output. Undo must restore the right source. | **Early** choose editing scope and transaction behavior. **Compare** built-in controls versus overlays. |
| Reuse a complete behavior | Give definitions public inputs, outputs and nested placements. Keep site addresses outside reusable graphics. | Resource lookup and live state depend on the same placement path. Copying shapes loses behavior. | **Early** define identity, forwarding, overrides and invalid recursion. **Compare** instance trees versus expansion. |
| Author directly or generate by tool | Parse incomplete text, resolve names, expose ranges, completions, diagnostics and structural inspection. No compulsory UI or AI service. | Visual edits and tool patches can conflict. A parser can accept duplicates or normalize away meaningful distinctions. | **Early** agree valid text and conflict handling. **Compare** general document syntax with embedded expressions versus a dedicated language. |
| Assemble the Designer and embed it | Coordinate canvas, hierarchy, inspector, source, binding search, preview, selection and history. The host controls save and close. | Shared selection must survive source changes. Focus, clipboard and styling can leak across host boundaries. | **Compare** direct embedding versus isolated UI and choose a shell after interaction tests. |

### Giving a picture meaning over time

| User need and purpose | DSJ responsibility and boundary | Relationship and hardest failure | Decision and timing |
|---|---|---|---|
| Express a relationship such as fill versus level | Define small typed or otherwise checkable expressions, conditional behavior, simple intents and dependency rules. Exclude arbitrary workflows. | Diagnostics, efficient updates and script compilation must agree about units, absence, lazy branches and cycles. | **Early** settle examples and errors. **Compare** direct evaluation, prepared operations and script generation. |
| Extend behavior beyond the DSL | Define script inputs, returned values or requests, permitted capabilities and lifetime. Hosts decide which code is trusted. | A script can hide dependencies, block frames or act during preview. Execution policy constrains work delivery. | **Early** determine trust and effect limits. **Compare** installed functions and work-supplied scripts. |
| Show trustworthy live information | Distinguish authored settings, observations, derived display values, unavailable states and feedback. Hosts establish measurement quality. | Equality of numbers can mask disconnection and recovery. Multiple sources may describe different times. | **Early** define validity, provenance, ordering and partial failure. |
| Interact with independent instances | Keep drafts and pending requests local. Route explicit intents, correlate receipts and expose cancellation. Equipment decisions remain external. | Reuse and replacement make stale callbacks dangerous. A receipt cannot establish a physical state. | **Early** choose ownership and request identity. **Compare** simple handlers and explicit transitions. |
| Show motion between readings | Advance time-dependent values, handle changing rates and distinguish the data clock from the drawing clock. No background control loop. | Renderer scheduling and pause policy affect phase, direction changes and stale displays. | **Early** specify discontinuities and missing data. **Compare** clock-driven updates with native animation. |
| Render and inspect live changes | Translate evaluated geometry, paint, text, effects and hierarchy into a surface. Rendering must not change source or dispatch operations. | Dense label changes, masks and nested transforms stress different paths from static art. Picking must match the picture. | **Compare** retained graphics, explicit redraw and accelerated composition together with editing. |

### Moving between environments

| User need and purpose | DSJ responsibility and boundary | Relationship and hardest failure | Decision and timing |
|---|---|---|---|
| Run in a browser and use tools elsewhere | Make definitions and behavior inspectable without a mounted UI. Define how tools and browser execution exchange data. | Language choice affects host bridges, debugging, tool startup and how much validation can be shared. | **Early** identify required environments. **Compare** a single implementation, portable core and separate compatible tools. |
| Reopen the intended work | Resolve selected component revisions, images, fonts, scripts and indirect dependencies. Distinguish included content from host requirements. No distribution service required. | Resolving by current library name can change the picture after save. A dynamic read cannot be packaged as a fixed asset. | **Early** determine dependency identity and compatibility. **Compare** snapshot, versioned reference and combined approaches. |
| Load and replace independently | Check requirements, prepare if needed, activate, retire and clean up. The host supplies work bytes or values from any source. | A failed replacement must have defined consequences for the running view, subscription count and pending operations. | **Early** define the update contract. **Compare** load-time preparation and independently built works. |
| Use external resources from different systems | Describe readable members, events and allowed requests. Bind by meaning, type and unit where known. Leave protocols and credentials outside. | A valid reference may be offline, denied or incompatible. Discovery can accidentally open every connection. | **Early** separate description, observation and operation. **Compare** push, sample and combined access. |
| Automate without Designer | Offer programmatic creation, inspection, validation, build and run. Commands expose repeatable outcomes and diagnostics. No mandatory project server. | Offline checks cannot certify live permissions. Graphical tests need a surface while semantic tests can use a clock. | **Early** define equivalence across entry points. **Compare** host language bindings and command execution models. |
| Explain a wrong picture | Trace a mark to its placement, formula, inputs, quality and time. Provide simulation, replay and bounded diagnostics. Avoid recording secrets. | Compilation or caching can erase the link from output to source. Preview with real effects is risky. | **Early** retain traceability and explicit preview capabilities. **Later** add richer profiling. |
| Stay responsive across repeated use | Account for subscriptions, fonts, images, graphics resources, clocks and callbacks. Release or share them by lifetime. | Redraw cost, editing latency, queue growth and resource leaks have different causes. The host shares the browser. | **Early** identify ownership. **Compare** batching, indexing, scheduling and placement of heavy work. |
| Grow visual vocabulary | Describe new visual requirements, bounds, fallback, interaction and compatibility. Avoid a general plugin platform without demand. | A new paint can change invalidation. Depth can change picking, transforms and compositing. | **Early** test effect composition, GPU feasibility and a depth boundary. **Later** deliver richer effects. Shared-depth 3D remains speculative. |

## 3. How a work operates

### Static relationships

A **project** is what authors maintain. A **work** is the content selected to run, including an entry view and its requirements. They could be the very same document. **Preparation** means resolving enough information to run a particular revision. It might produce temporary lookups, a cached plan or a published program. A **session** is one live use of that work. Two sessions can use the same prepared content with different hosts.

```text
 visual tools       text editor / AI       programmatic tools
       \                  |                       /
         -------- authored project --------------
                     |             |
                 entry view        reusable definitions
                     |             |   geometry, child placements,
                     +-- places ---+   formulas, inputs, intents
                     |
                     +-- selects content --> assets and library revisions
                     +-- binds ports ------> logical resource requirements
                     +-- declares ---------> required visual / script capabilities

 host supplies work + content resolver + resource descriptions + permissions
                                  |
                  check compatibility and prepare
                                  |
                   one session per running use
```

There are several different relationships hidden inside a simple drawing. A station can **contain** two pump placements, both **refer** to a single pump definition, both **read** one common site condition and each **route** requests to a different target. The visual parent determines transform and clipping. It need not determine the data source or operation destination. A containment cycle expands forever. A formula cycle has no simple evaluation order. Sharing a definition is harmless. Validate these separately.

A shape needs geometry, appearance and a place in the drawing. A component adds a reusable interface and potentially private behavior. A scene chooses an entry view and connects project resources. Three representations deserve comparison.

- Use one node vocabulary with optional ports everywhere. Converting a group to a reusable item is easy, but every shape can inherit lifecycle and validation complexity.
- Give definitions and placements explicit roles while reusing ordinary drawing groups. This is the first candidate. A simple shape needs no private session state. Turning a scene into a reusable definition requires surfacing its site dependencies.
- Give scenes and components separate formats with an embedding boundary. This suits independently managed views with their own viewport and isolation. Editing across the boundary, sharing clips and tracing an intent become harder.

Try reusing a whole station twice. A site-specific view can keep explicit site requirements when embedded unchanged. To retarget it, expose the varying readings and intents as ports. A silent search for similarly named devices in the new parent would undermine reuse.

### Dynamic relationships

```text
 host sample or quality change --> current facts ----+
 configuration and bindings ------------------------+--> evaluate affected
 local interaction state ---------------------------+    display properties
 elapsed time --> motion phase ---------------------+          |
                                                               v
 host surface <--- draw <--- changed geometry, paint, labels, visibility
      |
 pointer / keyboard --> hit or focus --> placement --> local transition
                                                        |          |
                                                 local state    named intent
                                                                   |
 host decision / result --> matching pending request <---- host operation
 independent new reading --------------------------------> current facts
```

The key distinction is between **what is true**, **what should be drawn** and **what was requested**. A configured maximum is authored. A level arrives with quality and time. Fill height is derived. A partially typed setpoint is local. A submitted value is pending. A refusal changes feedback. A later measured reading can change the picture regardless of the receipt. Simulation can supply the same input shape with an explicit simulated origin.

One candidate update rule is to accept an ordered batch, update facts, settle affected formulas, publish coherent display values, then draw on the next available frame. A combined display snapshot does not guarantee simultaneous physical sampling. If freshness or inter-sample skew matters, the external provider must expose enough information for the display to explain it. Coalesce replaceable display samples only where allowed. Preserve interaction events, operation results and any events the host explicitly promises to deliver.

A formula may depend on another formula. Reject conflicting writers or define explicit composition such as base transform plus rotor angle. A visual effect should never silently win a conflict because it ran last. Limit scripts to declared inputs and observable results where practical. An unrestricted script reading arbitrary resources prevents reliable dependency analysis. Require a declared broader dependency set or treat it as an explicitly refreshed extension with a visible cost.

### What the four capabilities share

| Capability | Entry and observable result | Where behavior must agree |
|---|---|---|
| Designer | Open a revision, manipulate geometry or expressions, inspect a binding, preview and save | Edits preserve author intent, diagnostics point to the same expressions as command-line checks. |
| SDK | A host or tool constructs, queries, edits, checks or executes a work through programmatic operations | It must be possible to use the language and work semantics without mounting Designer. |
| CLI | A tool can inspect, validate, build and run from text, including replay or launching a browser environment | A build can be a checked selection of content and requirements. A compiled executable is optional. |
| Runtime | Accept compatible content and supplied resources, create a session, render, handle input and release it | Preview, standalone and embedded runs should agree given equivalent inputs, time and capabilities. |

Share meanings and conformance examples first. Sharing implementation reduces drift where the environments permit it. Keep incomplete text, history and editor guides out of live execution. Keep active subscriptions out of inspection and build. Headless validation needs content and descriptions. Behavioral replay additionally needs time, inputs and an intent sink. Image verification additionally needs rendering, fonts and a controlled viewport. These are different levels of evidence.

### Loading and replacing a work

The host may read a file, fetch a response, query a database or construct content in memory. Transport ends when it supplies a candidate work and a way to resolve its declared dependencies. A useful proposed compatibility test is:

| Change or condition | Expected handling to test |
|---|---|
| New placement, expression, layout, selected asset or binding supported by existing capabilities | Replace work content alone. Re-prepare or rebuild the work if necessary. Keep host and Runtime binaries unchanged. |
| New member of an existing resource kind | Resolve through the existing host interface if available and permitted. Distinguish absent mapping from a temporarily missing sample. |
| Valid measurement temporarily unavailable | Continue independent displays. Show unavailability only where meaningful. An omitted optional setting may use a default. A failed connected reading may not silently use it. |
| Required font, definition, language feature or extension cannot be resolved | Explain the missing requirement before switching. Accept an explicitly authored fallback only if it preserves required meaning. |
| New privileged code or an unsupported visual primitive | Require host approval or new capability where necessary. Keep this distinct from ordinary content updates. |

A replacement policy worth testing is to prepare a candidate while the prior view remains active, suppress candidate operations, check required capabilities and acquire observations. On failure invalidate candidate callbacks and release acquired handles. On success transfer visible ownership once, retire prior callbacks and release their resources. Providers clean up allocations they never handed over. A late receipt for the previous session cannot change the replacement. External operations already sent may still complete and remain the host’s responsibility.

This approach costs peak memory and may momentarily duplicate subscriptions. If a provider forbids overlapping sessions, test shared read leases or a visible stop-and-restart with explicit failure behavior. Independent work updates do not imply seamless switching, migration of every draft or automatic retry of operations.

## 4. End-to-end workflows

### A. Build a pump without equipment

Draw a housing and rotor in local coordinates. Name the rotor pivot and expose a speed input with a unit, a running condition and an inspection intent. Express rotation rate as a function of speed. Place the angle relative to the rotor’s authored transform so moving the whole pump leaves its pivot correct. The definition identifies no physical device.

The author supplies a simulated trace covering stopped, running, reverse and unavailable states. Preview creates a fresh placement, advances a controllable clock and shows the input, computed rate and angle at a selected time. An intent goes to a recorder. Closing preview releases the clock. Saving records the pivot and behavior. The last simulated angle and any unsent request stay out of the definition.

### B. Assemble a station from project resources

Place two pumps and a pipe. A resource browser or textual completion shows available speed and flow members, units and permitted operations from descriptions. Connect each placement explicitly. A geometry connection between a pipe endpoint and a pump anchor follows a move. It provides no evidence of flow direction.

Select a pipe path and derive highlight travel from signed flow, independently of warning paint. Pin the chosen pump content and traverse indirect dependencies such as a shared symbol or font. Check that all required ports resolve and each operation has an intentional route. Preview with a site trace before using live capabilities. Duplicate the station with new bindings and verify that a right-pump draft in one station does not change any other draft.

### C. Generate in text, edit visually, return to text

An external tool generates definitions, placement IDs, bindings and expressions. It inspects symbols, checks required resources against descriptions, builds the selected work and runs a recorded trace without Designer. A human opens the same source, selects one placement and drags it. The edit changes its transform, leaving the shared geometry intact.

If width comes from a formula, show the formula and current value. Offer to change a parameter, edit the expression or explicitly replace it. During invalid text, preserve the buffer and label any last valid preview. Commit the corrected expression, undo and redo, save, then reopen in a text editor. Compare the change with the requested edit, including omitted defaults, unrelated expressions and supported extensions. If another tool has changed the revision, expose the conflict before overwriting. Exact formatting preservation is a separate product choice from preserving meaning.

### D. Run inside an unrelated application

An existing host retrieves revision A from its database, supplies a surface, a mapping from declared members to observations, and an intent handler. The Runtime checks requirements and renders. A user requests 32.5 Hz on East/right. The station forwards that intent once to the mapped host operation. A refusal updates East/right feedback. West/right retains its 24 Hz draft. Neither creates a new measured speed.

The host now supplies revision B from memory. It can reuse the installed Runtime because B changes only existing definitions, expressions and mappings. Exercise the replacement policy above with a late A response. Then try C requiring an unavailable effect. A clear compatibility diagnostic and a known visible revision matter more than the location from which C was read. Repeat in a standalone environment using simulated resources.

### E. Turn continuous readings into pixels

At time zero level is 50%, high limit is 85%, flow is positive and the pipe is visible. A 132-unit usable tank has a bottom-anchored fill of 66 units. The level label uses the reading. Paint uses the comparison. The pipe highlight has its own time-dependent position.

At the next sample the high-limit source fails, flow reverses and a visibility condition changes. Keep the valid fill and label, mark the comparison unavailable and select a complete neutral paint so a prior gradient cannot mask it. Advance the phase to the reversal time at the old rate, then change its sign. Apply visibility and hit behavior consistently. Hidden motion can be computed on return if the specified pause policy allows it.

When level disappears, invalidate its extent and label. A later good 50% must update the display even though the last good number was identical. A good zero displays a valid zero. Only changed properties and active motion need new drawing work. Whether the renderer repaints a region, updates retained objects or redraws the surface is a separate performance choice.

### F. Add a visual capability

Suppose a developer adds a moving refractive highlight inside a curved pipe. First try expressing it with existing paths, clips and animated paint. If that succeeds, distribute a reusable definition. No Runtime extension is needed.

If the effect must sample the background behind the pipe, ordinary independent shape paints may be insufficient. Specify the sampled area, ordering, padding, clip behavior, hit shape, quality fallback and resource lifetime. Extend the authoring controls or text vocabulary, validation, capability checks, rendering and image tests together. Existing hosts can still accept the work if a permitted equivalent fallback exists. A mandatory unsupported effect requires new capability.

A later 3D viewport with 2D labels can use projection and explicit input ownership. A pipe passing behind one 3D object and in front of another requires common depth or equivalent compositing and picking. Flat layer order, axis-aligned bounds or a single global 2D transform would be costly assumptions. Test that distinction before promising mixed-depth scenes. Do not impose a 3D model on ordinary shapes today.

## 5. Architectural alternatives

The question is **which representation carries the product’s meaning and how far it travels into execution**. Each alternative must allow independent work replacement, equal authoring routes, device-free components and a clear host boundary. None requires a particular programming language.

### A. Extend a graphics document

Use a graphic document that the target environment already understands. Add a small vocabulary for parameters, reusable symbols, bindings and intents. Authors can inspect the native paths, transforms and paint directly. Designer edits elements and annotations with source locations. The SDK manipulates that same vocabulary. The CLI checks references, selects resources and prepares a usable document. The Runtime attaches live behavior to the loaded drawing.

A pump is a graphic template. Placing it creates a scoped realization of its visual elements and its behavior. A speed change updates the rotor transform or the rate of a supported native animation. The host supplies observations, translates public intents and replaces one mounted document with another. Drawing, inspection, event targeting and some animation can be shared with the native environment. Keep external calls, private drafts and runtime mutations separate from the saved template.

**Best case.** Most customers already have high-quality compatible drawings, want to edit them as graphics and mainly need labels, masks, transforms and interaction. A native effect may need only an annotation and a control. The approach avoids rebuilding much of a graphics editor.

**Pressure test.** A nested reused symbol needs independent text, a private gradient, a different operation target and accurate hit ownership. Can the native reuse mechanism address those parts? Expanding templates and rewriting identifiers may be necessary. Inherited styling, external references, active document content and renamed elements can change semantics. Headless behavior still needs an interpretation of annotations without drawing. If precise behavior depends on live layout, validation now needs the rendering environment. Moving to a different renderer later can require reproducing an entire native styling and event model.

### B. Interpret reusable definitions in a live session

Give components, geometry, ports and expressions a small authored vocabulary independent of one rendering surface. Read the definitions at load time and resolve names, references and dependencies into session-local lookups. Keep source, definition identity and placement state distinguishable even if implemented in one process. Preparation can be as simple as validating references and indexing readers.

Designer and text tools change the same definitions. The SDK exposes queries and edits. The CLI can check, collect content and run definitions against simulated inputs. Designer preview and an unrelated host invoke the same session behavior. Reusable content can be shared, while each placed rotor has its own phase. A speed update invalidates its rate expression. The next frame updates the affected transform through the chosen renderer. A new work creates a new session, allowing either staged replacement or explicit restart.

**Best case.** The same pump is used in several projects, generated by text tools, edited in a browser and traced back from a live symptom. The author can inspect exactly which placement and expression produced a mark. Changing a renderer is plausible if the promised drawing semantics remain small.

**Pressure test.** A customer expects arbitrary imported graphics, complex text layout and rich filter chains to remain editable. Owning these semantics could consume most of a small team’s time. A dense scene with many changing formulas also pays for live traversal and allocation. Extending the vocabulary requires editing, validation, diagnostics and drawing support. A common abstraction that admits only simple shapes would limit creativity. Allow specific features with declared requirements and test their cost before designing a universal graphics interface.

### C. Compile a work into independently loadable instructions

Keep source designed for authors. A work compiler resolves the selected content, specializes repeated definitions where useful and produces an independently loadable description of drawing, updates, interaction and required host calls. It might contain data instructions or generated functions. The existing host accepts compatible outputs without linking the work into the application.

A pump may compile into shared drawing instructions, a per-placement state layout and an update function that writes the angle directly. Known dependencies can become a list of affected outputs. The host supplies resource handles and a surface. Replacing the work loads a new compiled revision. No operation or mutable state address should survive a replacement merely because the new layout uses the same slot.

Text authors use the compiler through the CLI or SDK. Designer must compile edits incrementally or quickly enough for preview. Source locations and instance paths must accompany optimized results. Runtime and tooling share a contract for instructions, diagnostics and capabilities. Separate trusted preparation from activation in the host. A new effect can compile to existing operations. A new instruction requires capability negotiation or a compatible earlier form.

**Best case.** Many hosts consume the same validated work, load latency or repeated evaluation dominates, and authors can afford a preparation step. Hosts may need little language tooling. Controlled publication can inspect outputs once.

**Pressure test.** A host loads arbitrary text from memory under restrictive execution policy. Where does compilation run, and can the output be loaded? A local compiler may put most tooling back in the host. A required build service would constrain standalone use. Flattening placements may inflate large works, obscure diagnostics and complicate source edits. Publishing a durable instruction format creates a second compatibility obligation. Faster execution is a hypothesis until measured end to end.

### Compare the same change

| Question | A. Graphics document | B. Live definitions | C. Compiled work |
|---|---|---|---|
| Change one rotor pivot while keeping a shared symbol | Edit native transform or anchor and preserve annotations | Edit local geometry in the definition | Edit source and regenerate affected instructions and mappings |
| Explain a wrong color | Trace style precedence, annotation and instance | Trace paint output, expression and session facts | Trace drawing instruction back to expression, placement and inputs |
| Add a native drawing effect | Often direct when supported | Define or explicitly contain the effect | Lower to available operations or introduce a requirement |
| Reuse in a different drawing environment | Native behavior is the portability burden | Reproduce promised visual semantics | Provide compatible drawing operations or rebuild the work for the target |
| Load an ordinary edit | Resolve and attach a fresh drawing | Validate and instantiate a revision | Supply fresh compatible output or compile locally |
| Main long-term liability | Native graphic semantics become public project semantics | DSJ maintains an expressive, coherent visual language | Compiler, artifact compatibility and debugging must evolve together |

**Which to investigate first?** Start with B as a reasoning model because the owner needs reusable behavior, direct loading, source inspection and independent host integration together. Challenge it immediately with A on a demanding existing drawing. If A meets placement isolation, source safety and traceability with much less owned geometry, prefer it. Compare C on the same work from the outset if prechecked delivery, effect compilation or batching repeated instances could materially change the design. Require evidence of concrete benefits before publishing a second representation.

These approaches can overlap. B can draw through native objects without making those objects the file format. B can cache a compiled expression without committing to C’s externally exchanged program. The important transition occurs when a native feature becomes part of the promised document semantics or when hosts must understand a published instruction format. Avoid maintaining three production paths. The graphics comparison below cuts across all three.

### Where the DSL and scripts fit

Investigate compilation to the scripting language first, as requested in [the vision’s research questions](../product-vision.md#4-open-questions-for-technical-research). Compare against direct evaluation and prepared operations under the same loading restrictions. The vision leaves the outcome open.

A small expression should produce the same observable result whichever architecture carries it. Consider a conditional that paints an unavailable level differently from a measured zero and evaluates a division only in the valid branch. Define that behavior once. Require a source diagnostic for invalid units, a clear result on zero denominator and no evaluation of an unselected expression branch and no resulting operation. Distinguish conservative static dependency discovery from actually evaluating a branch.

| Execution strategy | Fit and attraction | Cost that could reverse the choice |
|---|---|---|
| Compile the DSL to the established scripting language | A can attach functions, B can prepare them in memory, C can deliver them with the work. Generated and authored code can use the same language engine and debugging facilities. | Emit checked operations for quality, units and lazy behavior. A shared engine does not imply equal privileges. Live compilation or loading generated code may be disallowed. Mapping errors and safely accepting code become part of the product. |
| Evaluate checked expressions directly | Especially simple in A or B for a small grammar and immediate edits. Each expression can carry its source location. | Maintain a separate evaluator alongside scripting. Test runtime cost, diagnostic quality and semantic drift between formulas and helpers. |
| Prepare fixed operations and dependency indexes | B can use temporary operations. C can deliver them as data. The host can inspect requirements before running. | Instruction validation, dispatch and version changes add work. A persistent format is harder to change than an internal cache. |

The language processor checks names, units, dependencies and legal expressions. A script engine executes approved code. The session decides when to evaluate, what an instance owns, which results to accept and when effects are possible. Compilation cannot solve those responsibilities. A formula change should never require the integrator to rebuild a host bundle. A script referencing a new privileged resource requires a separate trust decision.

A trusted extension installed by a host is the simplest case. Work-supplied scripts raise different questions about inspection, resource limits, isolation and permissions. A shared engine can still require separate execution contexts. If the host cannot safely run supplied code, report that requirement before activation. Expanding the DSL into a scripting substitute would make the original trust problem harder to see.

### Graphics futures

**Evaluate the ceiling alongside the first usable drawing.** A strong differentiator would be letting an engineer build a convincing, reusable flow or material effect from editable curves and ordinary data, then inspect exactly why it looks as it does. Smooth motion alone is less valuable if a change in quality silently turns an unknown state into a plausible reading.

#### Three choices that can vary independently

| Question | Alternatives | What must cross the boundary |
|---|---|---|
| How does an author manipulate a curve? | Native vector handles, an overlay on an accelerated viewport, textual control points, procedural parameters | A selection maps to a stable object, coordinate space, editable parameter and source range. |
| What does the work remember? | Native graphic elements, semantic paths and paint, or a procedural definition with parameters and resource inputs | Save the author’s intended operation, local transform, visual order and public controls. Keep derived triangles, pixels and device handles replaceable. |
| How is a frame produced? | Native composition, drawing commands, accelerated vector passes or a real-time scene with materials and depth | Evaluated inputs, geometry, clips, order, effect dependencies and a way to identify the visible target. Preserve only distinctions the work promises. |

For example, an editor may use ordinary text fields and vector handles over a GPU viewport. A pipe remains a curve with anchors, width, flow parameter and clipping rule in the work. The renderer may expand it into strips along arc length and shade traveling bands using a phase and direction. A new reading then changes a small parameter. Editing the curve regenerates geometry. Saving either the strips or a frame of pixels would sacrifice editability.

An alternative is a native editing preview and a different final renderer. That can reduce editor work, but text shaping, stroke joins, clipping, transformed gradients, blend order and hit boundaries can diverge. Establish one authoritative final preview and agree which differences are acceptable during manipulation. Compare a common rendering surface with independent editor overlays before maintaining two full drawing implementations. In either case, selection and accessibility need semantic targets even if drawing combines thousands of marks.

#### Four credible rendering directions

Use the **same tasks** for each direction. Draw and manipulate a precise instrument, animate many independent parts, author a new material, run inside an existing application and connect a future 3D view. These are architectural expectations drawn from precedents, not measured DSJ results. Browser-managed graphics may use hardware acceleration internally. The distinction is how much control DSJ has over that work.

| Direction | Value now and potential later | Additional investment and inherent limits | Redesign boundary and reason to invest |
|---|---|---|---|
| Native retained vector document | Editable text and curves, transforms, event targets, masks and rich declarative filters. Attractive for designers exchanging artwork and building detailed instruments. | Own import constraints, style isolation, reference scoping, manipulation and update policy. The document system controls composition and scheduling. | Arbitrary GPU materials, compute and shared depth require another surface or replacing the drawing path. Worth choosing if native artwork fidelity is a defining user benefit and those effects can stay isolated. |
| Owned 2D scene with explicit drawing | Keep edit geometry independent, cache stationary regions, draw precisely ordered dynamic layers. Can add specialized offscreen effects or accelerate selected drawing later. | Own picking, invalidation, text editing, accessible targets and caches. An immediate drawing interface alone lacks object identity and general compute. | If a stream of opaque draw calls becomes the stored meaning, later batching and backdrop effects require reconstruction. Worth the cost for controlled redraw and multiple presentation targets. |
| Accelerated vector engine and compositor | Retain paths and text as the author’s input. Prepare coverage or geometry, batch drawing and composite masks and materials on the GPU. Opens procedural paint, animated gradients, distortion and large fields of independently changing symbols. | Integrate or build antialiasing, glyph handling, stroke expansion, clip stacks, temporary surfaces and resource recovery. Dynamic topology can dominate preparation. Device limits and memory traffic still matter. | A flat vector compositor alone cannot provide depth-aware intersection or perspective picking. Worth early investment if reusable visual materials and editable, scalable art distinguish DSJ, even when simpler paths already meet frame budgets. |
| Real-time scene engine with an explicit 2D view | Models cameras, materials, instancing, offscreen passes and time together. Supports a route from planar equipment to projected labels, particles, lit surfaces and shared 3D interaction. | Pay for vector-quality strokes, glyph layout, stable pixel alignment, transparent ordering, deterministic stepping, editing overlays and host coexistence. An engine’s scene objects can overwhelm a small document model. | A sprite-only or baked-mesh foundation loses vector editing. A depth-only model loses intentional 2D stacking. Worth the investment if spatial interaction, cross-layer effects or designer-authored kinetic scenes are central. |

**Strong ambitious candidate.** Compare live definitions feeding a GPU vector compositor with a real-time engine that treats 2D as an intentional view. The former makes curves and masks primary. The latter makes interaction across materials, cameras and depth primary. In parallel, use native and explicitly drawn 2D as serious candidates for the same authoring tasks. Choose according to the creative tasks authors can actually complete and revise, deployment reach, fidelity, recovery and measured cost. No candidate wins by API age, a synthetic frame rate or lowest initial effort.

A hybrid is justified when its boundary is visible to the author, for example a 3D equipment view with an anchored label layer. It is much less attractive if every other pipe crosses between surfaces. Cross-surface sampling, readback, clipping and input routing can erase the advantages of splitting. Compare the cost of one shared compositor before promising unrestricted interleaving.

#### What other fields teach us

- **Professional editors.** [Figma’s WebGPU migration](https://www.figma.com/blog/figma-rendering-powered-by-webgpu/) describes replacing assumptions about implicit graphics state even behind an existing interface. Keep draw inputs and dependencies explicit where they matter. A wrapper around the first rendering API does not establish portability.
- **GPU vector engineering.** [Vello’s implementations](https://github.com/linebender/vello#readme) separate a mature CPU path, a developing path with CPU preparation and GPU rasterization, and experimental compute-driven rendering. They expose a real choice between CPU path work, data movement and GPU parallelism. A renderer can accelerate vectors without committing all geometry to compute shaders. Test constantly changing paths separately from repeated instances of one prepared path.
- **Game engines.** [Unreal’s render dependency graph](https://dev.epicgames.com/documentation/en-us/unreal-engine/render-dependency-graph-in-unreal-engine) demonstrates how declared inputs and outputs enable temporary resource reuse and removal of unused passes. [Godot viewports](https://docs.godotengine.org/en/stable/tutorials/viewports/viewports.html) illustrate bounded views and rendering to textures. Borrow the dependency reasoning for blur, refraction and views. A simple solid rectangle needs no public graph editor.
- **Creative coding and animation.** [p5 shader creation](https://p5js.org/reference/p5/createShader/) and [Godot 2D shaders](https://docs.godotengine.org/en/stable/tutorials/shaders/shader_reference/canvas_item_shader.html) illustrate programmable appearance. [Rive’s renderer account](https://rive.app/blog/rive-renderer-now-open-source-and-available-on-all-platforms) shows why an animation tool might own rendering to expand its visual vocabulary. For DSJ, let an expert supply an approved effect with named controls. Let a component author bind speed, tint and intensity or scrub a timeline without writing shader code. Keep shader authority separate from host operations.
- **Modern browser compute.** [WebGPU](https://www.w3.org/TR/webgpu/) exposes rendering and compute. Test instance updates, procedural particles or path coverage where data can stay on the device. Inspect adapter availability, feature limits and [device loss](https://developer.mozilla.org/en-US/docs/Web/API/GPUDevice/lost) in actual embedded environments. Reconstruct resources from definitions and current state without replaying operations. [WebGL2 and WebGPU bindings through wgpu](https://github.com/gfx-rs/wgpu) illustrate a portability option. They do not make compute support identical.
- **High-performance computing.** [WebAssembly features](https://webassembly.org/features/) suggest experiments with vectorized geometry, curve sampling or spatial queries in batches. Compare direct browser-language processing, a Wasm kernel with contiguous input and GPU work kept on-device. Count copying, synchronization, startup, font data, debugging and build complexity. A CPU kernel cannot repair overdraw. GPU readback per pointer move can negate a picking optimization.
- **Developer and AI tools.** The [Language Server Protocol](https://microsoft.github.io/language-server-protocol/overviews/lsp/overview/) offers a precedent for sharing editor intelligence. Begin with inspectable symbols, expected units, descriptions, examples and range-based diagnostics available to both people and tools. Have an assistant propose a revision-scoped change and verify it through the same checks, replay, image comparison and intent trace. A valid-looking image alone misses incorrect bindings. A protocol server or embedded AI assistant is optional.

#### Where redesign really begins

| Future request | Incremental if the foundation preserves… | Substantial redesign if… |
|---|---|---|
| Deform a pump outline or retime a linkage while live | Original path controls, pivot spaces, parameter ownership and a way to recompute bounds and hits | Only a bitmap, final transform or immutable mesh survives. |
| Combine data-driven speed with a keyframed start sequence | Separate time sources, a defined order for combining contributions and replayable local phase | The last writer to a property wins, or animation can only run against wall time. |
| Add glow, refraction or a motion trail | Input surfaces, ordered composition, expanded bounds and optional per-instance history with reset rules | Every mark is assumed independent and every frame stateless. A trail also changes seek, pause and replay. |
| Add projected annotations or true spatial occlusion | Coordinate-space ownership, explicit view boundaries, target identity and camera-aware picking where needed | The stored project assumes that screen order is always physical depth. True shared depth still requires substantial new rendering work. |
| Run with reduced graphics capability | Declared visual requirements and a reviewed simpler representation that conveys the same operational meaning | Quality or danger is encoded only by an unavailable effect. The host must report the limitation. |

**Where to spend extra effort early.** Preserve editable intent and traceability through batching. Exercise a parameterized effect, a time-dependent effect and a depth boundary before defining permanent graphics semantics. Track reconstructible resources and clear ownership of clocks, views and input. Defer a general material editor, custom vector rasterizer, universal backend interface and full 3D authoring until a concrete task demonstrates their value. A new product can invest in these experiments without inheriting any legacy format.

## 6. Decision dependencies

Arrows indicate information needed for a useful comparison. A two-way arrow means the two choices must be exercised together.

```text
 host update and trust rules ---------> preparation location <--> script execution
             |                                  ^                      |
             v                                  |                      v
 resource descriptions -------------> binding and value semantics <--> DSL rules
             |                                  |
             v                                  v
 selected definitions <-------------> placement identity --> state and lifetime
             ^                                  |                  |
             |                                  v                  v
 text preservation <--> visual edits <--> geometry and picking   update scheduling
                              |                 |                  |
                              +-----------------+--> drawing <-----+
                                                      ^
 work scale, browser constraints, future effects ------+

 these results --> implementation languages and host bridge
               --> tool sharing, UI framework and packaging
               --> public format and compatibility commitments
```

| Order | Decide or compare together | Why the sequence matters | Cost of reversing |
|---|---|---|---|
| 1. Establish constraints | Ordinary replacement, trusted code origins, available host resources, target browsers, editing expectations | A compiler tied to host deployment fails immediately. A drawing format that cannot survive text edits fails regardless of speed. | High once integrators build against the assumptions. |
| 2. Establish meaning | Placement identity, port and intent routing, source references, unavailable states, units and time | Determines what needs storage, what can be shared and what must remain observable after optimization. | Very high after users create libraries and connections. |
| 3. Compare coupled designs | Source transactions with geometry and editing. Runtime preparation with scripts and host policy. Drawing with scheduling, text and visual extensions. | A different representation changes how a hit maps back to text, how many objects change per frame and which capabilities a host must allow. | Moderate during experiments. High if renderer objects, syntax or instruction layouts become published formats. |
| 4. Select implementation mechanisms | Browser and tool languages, renderer, UI shell, compiler placement and integration bridge | A browser-only tool assumption may break the CLI. Crossing a language boundary per mark may remove a rendering advantage. | Shell and build tools are relatively replaceable if absent from work semantics. Language boundaries and public SDK types cost more. |
| 5. Publish only proven promises | Work compatibility, required features, extension behavior and supported environments | Independent updating creates a lasting obligation to recognize supported and unsupported works. | Highest for saved projects, script APIs and distributed artifacts. |

**Early investment under each architecture.** A benefits from explicit template scope, native style diagnostics and an escape route for bounded effects. B benefits from a small set of precise visual examples and reversible mapping from batched drawing back to instances. C benefits from retaining source and placement information through compilation and rejecting unsupported output before activation. The same requirement for creative freedom leads to different engineering work.

**Parallel work.** Collect host policies and traces while testing whether authors understand a text edit and while examining representative artwork. Unit and availability examples can proceed independently of drawing. Converge on the same placement and source examples before comparing execution strategies. A rendering test needs observed update patterns. A scripting test needs actual loading constraints. A UI choice can wait until the editing and embedding tasks are understood.

**Feedback can change the order.** If text wrapping is determined by host fonts, geometry can depend on resource resolution. If a script can create arbitrary children, the assumption that placement identity is fixed at preparation fails. If an effect samples its neighbors, changing one value can invalidate more than its own shape. Bring those findings back to the earlier decision rather than hiding them in a renderer or plugin.

## 7. What survives the first study

The [initial report](README.md) is useful as a source of counterexamples and candidate mechanisms. Its proposed stack, Player framing, delivery defaults and validation order have no decision status. The observations in this section refer to the first study. See the [follow-up measurements](graphics-evidence.md) for the hardware-backed investigation.

| Prior proposal or finding | Need, assumption and evidence | Disposition and next comparison |
|---|---|---|
| TypeScript across browser and tools | Direct browser and tool integration suits all three architectures if semantic and geometry work fits the same environment. No comparative language trial established that. | **Reconsider as a complete stack.** Keep as a host/tool candidate. Compare a single language with batched Wasm geometry or a portable engine while holding the host interface constant. |
| SVG first | Native geometry, event targets and artwork exchange favor A. The [transformed rectangle](evidence.md#selection-and-transforms) establishes a narrow editing operation. It says little about mixed text, reuse or effect boundaries. | **Reopen.** Compare native authoring, native runtime rendering and SVG interchange separately. None implies the others. |
| Canvas 2D challenger, Konva or Fabric for editing | Explicit redraw can serve B or C. [The two rendering passes](evidence.md#browser-rendering) observed Firefox median intervals near 49 ms for dense SVG and 17 ms for dense Canvas, with Canvas consuming about 16 ms synchronously. Sparse SVG returned to about 17 ms. | **Retain evidence, reopen ranking.** One configuration, one sparse pattern, no real editing load and different redraw policies. Konva results concern that path. Fabric was not tested. Compare full editing and display tasks. |
| GPU effects and 3D deferred | A submitted Pixi circle establishes initialization only. Chromium reported software rendering. Neither acceleration nor the visual ceiling was tested. | **Reverse the investigation order.** Compare GPU vector and real-time scene routes immediately alongside established ones. Defer shipping advanced features until justified. |
| JSONC source plus expressions | Structured text can help tools in B or C. [One token edit](evidence.md#source-editing-and-script-loading) preserved surrounding content. Duplicate names escaped syntax detection. | **Reconsider.** Compare native annotated artwork, structured source and compact domain text on nested edits, expressions, comments, rename and tool generation. Preserve valid input before deciding formatting guarantees. |
| CodeMirror, Lezer and schema validation | A capable buffer, parsing and structural checks help text authors. No evidence that they solve semantic resolution or cross-file edits. | **Defer tools.** First exercise shared diagnostics, completion and inverse edits across visual, command-line and external clients. |
| Fixed operations as the portable baseline | Browser tests under one restrictive policy blocked dynamically constructed functions, blob imports and Wasm compilation. An allowed external module loaded. This describes that page’s policy only. | **Investigate compilation to the script language first, then compare.** Test independent revised work loading, immediate preview and diagnostic parity under real host policies. Distinguish installed code from code supplied inside a work. |
| JavaScript extensions and optional QuickJS | One language engine could simplify authoring. The old layer trial does not prove isolation, work portability or acceptable resource use. | **Reconsider after trust requirements.** Compare installed callbacks, generated functions and constrained guest execution. Budget guest lifetime and cancellation explicitly. |
| Local transitions, distinct facts and instance paths | [Prior source and threshold probes](evidence.md#previous-runtime-and-threshold-comparison) show an empty scene starting sources, startup coupling and 1,053 below-threshold results in 8,500 nominally equal pairs. [Earlier composition review](README.md#two-prs-with-different-decision-states) supplies scenarios, not passing behavior. | **Retain the failure tests.** Compare state mechanisms using the same traces. Numerical evidence justifies a conversion policy, not a universal rounding rule. |
| React or Vue shell, Vite, framework wrappers | Useful for browser authoring if independent of work and host semantics. The first study supplied no cross-host editing proof. | **Defer.** Exercise keyboard, focus, text composition, save conflicts and mount/dispose inside a different host before choosing integration or UI tooling. |
| Separate Player and static distribution | Standalone execution matters. A host can already own loading and presentation by the current product definition. | **Superseded.** Prove direct host replacement from different sources. Leave launchers and distribution formats open. |
| Pinned content and three headless levels | Dependency drift was reported historically. Validation, behavioral replay and image generation need different inputs in A, B and C. | **Retain goals.** Compare pinned external references with included content. Keep Node and browser automation as candidates. Require an empty-environment reopen and diagnostics for unresolved resources. |

## 8. Research sequence

The [graphics study](graphics.md) tests part of 3B and a narrow in-memory revision from step 1. The complete investigations below remain open. The experiments below are proposals for disposable validation. They authorize no implementation and create no permanent component boundaries. Use the same examples and expected outcomes across alternatives. Record where an approach prevents an author from doing something, even if execution is fast.

### First establish what a successful work must do

1. **Host envelope and ordinary change.** Can two materially different hosts load revised content independently? Obtain real policies for executable code, graphics availability, storage and operations, plus a representative device and a telemetry trace. Compare direct definitions, annotated graphics and an independently prepared work. Load from memory and a second host-controlled source, replace a binding, then attempt an unsupported requirement. Observe whether the same host build remains installed, which tooling it needs and whether failure is understandable. Decide acceptable preparation locations and minimum compatibility promises.
2. **Author meaning and visual ambition.** Which tasks justify the extra engineering? Obtain a real editable drawing and ask a component author to identify an effect they cannot conveniently create today. Compare a precise gauge, a reusable animated pipe material and a depth-crossing example. Record which controls remain editable, which changes require an expert, and which visual cues must survive reduced quality. Decide whether artwork exchange, procedural graphics or spatial interaction should carry the greatest weight. Define acceptable input latency, fidelity and target coverage with the owner before ranking candidates.

### Then investigate in parallel using the same station

| Investigation and missing evidence | Focused comparison | Decision it informs |
|---|---|---|
| **3A. Can one author’s work survive another tool?** The token probe never reopened a project. | Generate two stations in each plausible source form. Move one instance, rename a nested port, edit a formula, undo, add an unfamiliar field, introduce an error and repair it outside Designer. Compare diffs, diagnostics, build results and replay. | Source authority, preservation guarantees, authoring vocabulary and whether native graphics can carry the entire project. |
| **3B. Can the graphics design grow?** No existing result tests material creation or shared depth. | From the first pass compare retained native drawing, explicit 2D, accelerated vector composition and a real-time view. Use identical curves, text, selected targets and data. Change stroke topology, add a background-dependent highlight and try a 3D crossing. Include both a shared final viewport and separate editing overlays. | Which approach preserves creative control and precise editing, whether surfaces can be separated and which future features require new semantics. |
| **3C. Can a host explain and control behavior?** There is no complete nested execution proof. | Replay two stations and four pumps through live lookup and prepared instructions. Include equal-value recovery, high-limit failure, a rejected intent, a late reply after replacement, simultaneous drafts, static art with zero reads and repeated teardown. Check exact target, trace and remaining handles. | Placement identity, data semantics, routing, state ownership, preflight and replacement policy. |
| **3D. Can one engine serve DSL and scripting?** A restrictive page test did not compare workable deployment routes. | Evaluate the same formulas by direct interpretation, fixed operations and generated script. Exercise invalid branches, precision, script cancellation, changed source and preview under the hosts from step 1. Compare first error location, privileges, loading time, edit feedback and work-only updates. | Whether compilation can avoid a separate evaluator, where it belongs and which script authority is supportable. |

For 3B, start with a representative feature slice or an existing engine example per direction. Document missing capabilities honestly. Avoid building four editors. Use a physical accelerated device and the minimum target, record the actual backend, and test loss or absence of GPU access. Compare preparation and transfer costs, pointer-to-visible latency, data-to-visible latency, long frames, memory after replacement and visual errors. Measure author effort to change the effect and engineering effort to add one. An unsupported feature is a result. Do not silently substitute a simpler effect for just one candidate.

### Finally test the combinations

4. **Which combination retains its advantages end to end?** Take the strongest contrasting paths from 3A–3D. For example, compare native artwork with live bindings against editable definitions feeding accelerated composition. Use a compiled variant where it changes trust, loading or batching. Author without equipment, build without Designer, replay in preview, embed inside an unrelated host and replace the loaded revision. Compare source changes, dependency contents, intent traces, pixel references, latency and resource cleanup. This exposes integration costs that isolated experiments omit.
5. **What merits early engineering investment?** Take the preferred combination and attempt one previously unimplemented effect, one new resource adapter and one unsupported-host case. Track the number and nature of changes to existing works, host code, editor, validator and renderer. Compare the ongoing cost of maintaining different backends with a single richer surface or an explicit reduced capability mode. A new adapter should not require editing generic pump definitions. An effect should not force unrelated projects into a new format. Decide which semantics need protection now, where a specialized engine is warranted and which technology choices still lack evidence.

**Decision rule.** Reject combinations that lose valid author meaning, misroute effects, fabricate measurements or require host redeployment for ordinary changes. Among viable combinations, compare demonstrable creative reach, user effort, long-term evolution, browser coverage, team learning and maintenance cost together. Additional work is justified when it unlocks a valued author task or avoids a credible, expensive rewrite. If a proposed feature has no concrete author task or cannot be demonstrated within deployment constraints, keep it open. None of these studies constitutes product acceptance.

## 9. Owner decisions

| Priority | Question for the owner | Why the answer changes the plan |
|---|---|---|
| Before comparing visual foundations | Which creative task should distinguish DSJ? Examples include editable professional artwork, reusable procedural animation and spatial interaction. | Determines whether native authoring fidelity, programmable composition or depth must lead the comparison. |
| Before defining compatibility | Which host environments must execute the ordinary work, including systems without usable GPU access? Can an author require an advanced capability for a specific work? | Determines whether a reduced mode, explicit refusal or broad backend coverage is necessary. |
| Before choosing execution | Who can supply scripts and effects? Are projects exchanged across trust boundaries? Can work preparation occur outside the host? | Determines what can safely be loaded, whether a shared script engine helps and where checks must run. |
| Before committing a document model | Which untouched formatting, comments, external extensions and imported artwork must survive? What should happen when an author drags a computed property? | Decides how much source editing and import fidelity DSJ must own. |
| Before publishing the resource contract | Which guarantees about units, source identity, stale data, observation order and operation feedback can actual hosts provide? | Determines what a work can truthfully assert and which failures need visible treatment. |
| Before promising live replacement | Is an explicit restart acceptable? Which drafts, camera position or animation phases should survive compatible revisions? | Determines peak resource use, continuity requirements and state migration cost. |

**For this round,** agree on the creative example and the host envelope, then compare the complete alternatives using that evidence. A future technology choice should be explainable in terms of what an author can express, what a host can safely load and what the user can trust on screen.
