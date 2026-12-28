# A language for declaring a working picture

**Historical Phase I language comparison · 22 December 2026**

The [Phase I directions](../research-directions.md#phase-i) and [approved initial technology](../research-directions.md#approved-initial-technology) establish the dedicated declarative language direction. The candidate grammars and parser strategies here remain experimental.

[Product Vision](../product-vision.md) · [Previous authoring comparison](authoring.md) · [Read and edit the examples](../../experiments/language/README.md) · [JSONC](../../experiments/language/water.jsonc) · [Object language](../../experiments/language/water.dsj) · [Wiring table](../../experiments/language/water.yaml)

**Lead the next authoring trial with a dedicated declarative language for the complete work.** Give a component author named objects with visible contents, typed public inputs and relationships beside the properties they drive. Give Designer and external tools access to the same checked meaning and the original text. Keep the structured record candidate as the strongest alternative. Commit to neither grammar yet.

The [previous round](authoring.md#choosing-a-source-an-author-can-live-with) favored structured records. It tested them against native artwork. A dedicated language was a sketch. This time the language described the whole station, supported targeted edits and produced the same tested behavior as two structured alternatives. Its advantage is the short path from an object to its settings, live inputs and outgoing events. That is an engineering judgment about reading the source. We have no human preference or task-time measurements. All three candidates benefited from the same domain checks. The AI trial gives no reliable ranking.

## Start with one question

Which instrument drives the middle shaft? The branch needs its own flow, valve and fault signals, but a commissioning engineer wants a different tachometer. Here are three representations of the same placement before the change.

**A · Structured record with embedded expressions** · [Full station](../../experiments/language/water.jsonc#L82)

```jsonc
{"type": "Branch", "id": "p2", "at": [73, 138], "ink": "#16658a",
  "bind": {"line": "b", "drive": "b.rpm"}, "on": {"inspect": "inspect"}}
```

**B · Object declaration** · [Full station](../../experiments/language/water.dsj#L140)

```text
Branch p2 {
  at: [73, 138]
  line <- b
  drive <- b.rpm
  ink: "#16658a"
  on inspect -> inspect
}
```

**C · Drawing with a separate wiring table** · [Full station](../../experiments/language/water.yaml#L86)

```yaml
objects:
  - {type: "Branch", id: "p2", at: [73, 138], ink: "#16658a"}
wires:
  p2.line: b
  p2.drive: b.rpm
routes:
  p2.inspect: inspect
```

C collects just the relevant lines here. In all three, replace `b.rpm` with `c.rpm`. Leave `line` alone. At four seconds the shaft changes from 1010 to 600 rpm. The meter still reads 55 m³/h. Replacing the entire train would also change the valve and meter. A type checker could accept either edit. To protect the author's intention a tool needs an expected change and a way to inspect what else changed.

![Reduced previews at zero flow and during a pressure outage, derived from the candidate sources](../../experiments/language/proof.svg)

These are the unedited examples. At four seconds the first branch has zero flow, zero rpm, an independent running indication and an open valve. At nine seconds the shaft and flow reverse. Pressure is unavailable. The tank has a good reading but no comparison limit. These differences carry forward the [water review corrections](../../experiments/water/README.md#review-corrections). The simple SVG proof shows reduced graphics. The [rendered cutaway](water.md#b--a-view-inside-p-101) establishes the visual ambition separately.

## What it should feel like to author

**Draw a pump without a site.** In [Pump](../../experiments/language/water.dsj#L39) name the measured inputs, choose an ink default, give the housing an outlet and publish an inspection event. Give the wheel a local pivot. A placement can change its ink without discovering how the blades were drawn. The body reads in drawing order.

```text
Wheel rotor {
  d: "M29 29 Q10 25 20 15 L35 29 Q39 10 49 20 L35 35 Q54 39 44 49 L29 35 Q25 54 15 44 Z"
  pivot: [32, 32]
  fill <- ink
  rate <- spin(speed, 0.1)
}
```

A fixed property takes a literal. A left arrow reads a value from the surrounding definition. A right arrow routes an event out. The rate remains a relationship when a designer drags the pivot. `spin` is a typed display conversion. The session owns elapsed time and angle. A component author can test the ports with simulated values. A scene author sees the ports, thumbnail and supported settings without editing the wheel.

**Build the assembly once.** [Branch](../../experiments/language/water.dsj#L109) contains a material, pipe, pump and valve. The pump exports a geometric outlet. The pipe follows it. The valve reads independent feedback. Inspection travels from the housing through Pump, Branch and Station to Transfer with the originating path. The trial resolves routes to this boundary. The host decides whether to open a panel. No equipment operation is performed.

**Bind a scene.** [Transfer](../../experiments/language/water.dsj#L205) places Station, Tank and Section. Its logical inputs can come from a point list adapter, simulator or application. From one rotor a tool should be able to walk

```text
Transfer / transfer / p2 / pump / rotor.rate
    Pump.speed   ← Branch.drive
    Branch.drive ← Station.b.rpm
    Station.b    ← Transfer.middle
    middle.rpm   ← host measurement, with quality and sample time
```

One cost of reuse is that following a value can cross several files even when each line is obvious. Offer “show source”, “find consumers” and a preview of intermediate values. Make the distinction between changing p2 in every Station and changing one occurrence in a particular region explicit. Expose an input upstream when one occurrence must vary. Keep an asset or subcomponent opaque where its author only promises a public interface.

### Alternatives within the language

| Sketch for the same idea | What an author gains | What becomes harder |
|---|---|---|
| `Branch p2 { … }` with `drive <- b.rpm` | Type, local name and contents read together. Literal and relationship are visibly different. | Authors must learn arrow direction. A line such as `ink <- ink` needs scope hints. |
| `p2: Branch` with indented properties | Names align when scanning equipment lists. One delimiter can introduce all properties. | Whitespace determines ownership. A value like bare `open` needs a rule distinguishing a reference from a literal. |
| `place Branch as p2` plus `connect b.rpm to p2.drive` | Wiring is easy to review in bulk and can belong to another person. | The object can look complete before its bindings are read. Both sides of a rename may be distant. |
| `Branch("p2", drive=b.rpm)` | Familiar to a programmer generating simple placements. | It suggests execution order and returning a value. Nested graphic contents, events and publication feel like arguments to a procedure. |

Only the first form has a dedicated reader here. C tests the separate wiring idea. I would try an optional explicit scope such as `ink <- outer.ink` in a usability session before adding a keyword. The practical question is whether an engineer can predict which side to change. A shorter spelling alone is weak evidence.

### Lessons from other systems

- [QML object declarations](https://doc.qt.io/qt-6/qtqml-syntax-basics.html) and [Slint's named elements](https://docs.slint.dev/latest/docs/slint/reference/language/file-structure/) show how types, contents and bindings can coexist in a readable tree. [QML binding removal](https://doc.qt.io/qt-6/qtqml-syntax-propertybinding.html) illustrates an important hazard. Assigning a static value can sever a relationship. A visual edit in DSJ should make that replacement explicit.
- [Vega signals](https://vega.github.io/vega/docs/signals/) and [restricted expressions](https://vega.github.io/vega/docs/expressions/) show that a structured document can support rich reactive behavior without opening the whole host language. This strengthens A. DSJ still needs measurement quality, placement-local clocks and typed industrial quantities.
- [Terraform's JSON mapping](https://developer.hashicorp.com/terraform/language/syntax/json) illustrates the value of a machine-oriented alternative as well as the translation rules needed when blocks and expressions move into JSON. Start with one saved authority. A builder that emits checked source and a read-only inspection representation may serve external tools without promising two independently maintained public languages.

## One work, several responsibilities

The [Product Vision](../product-vision.md#give-visual-and-text-authoring-equal-standing) assigns structure to Document and dynamic relationships to the DSL. Those responsibilities can share a textual language. Treat the **document as the meaning of an authored revision**. Let authors declare objects and their relationships in one place while tooling still distinguishes structure, calculations, temporal behavior and external code. A person should never have to edit prepared drawing instructions to change a source binding.

| Stage | What it enables | Example from the trial |
|---|---|---|
| Source | Direct text editing, version control and targeted visual changes | Comments, spelling, local names, declarations, expressions and resource references. Preserve the actual buffer. |
| Semantic document | A common answer to what exists and who reads what | Ordered children, typed ports, named values, literal versus bound properties, routes and requirements. A path back to source accompanies the model. |
| Preparation | Detect errors before activating content and avoid repeated lookups | Resolve scopes, members, compatible units, targets, effects and cycles. Prepare expression operations. A renderer could additionally prepare meshes and pick correspondence. |
| Runtime | Give each occurrence its own behavior while sharing definitions | Inputs with quality, derived labels, local phases, interaction state, subscriptions and render resources. Keep these out of saved source. |

Several stages may live in one process. They imply no second persisted format. An SDK could expose object creation, inspection and guarded edits without Designer. A CLI could check a work from disk and emit a preview. A compatible host should accept revised content without recompiling its application. The comparison used an in-memory document and local replay. It did not test live host replacement.

### How much meaning belongs in the language?

| Owner | What an author can rely on | Boundary |
|---|---|---|
| Core declarations and relationships | Containment and paint order, scoped identity, references, port types, units, one writer per property, missing propagation, explicit event routes and rate semantics | Keep names stable under movement. Allow ordinary shapes without independent private lifetimes. Keep current values separate from settings. |
| Standard library | Reusable path, text, clip and interaction contracts, conversions, formatting and bounded visual operations | `spin`, `travel` and `bend` are example helpers. A new helper with known argument and result types need not change parsing. |
| Component or material library | Tank, Pump, Branch, Current, local appearance choices, public settings and reduced cues | A shape can become reusable by exposing its dependencies. Avoid forcing every primitive to be a component. |
| Specialist extension | New drawing and sampling methods, view-specific assets, particle state and spatial picking | Supply an implementation and a discoverable typed description. Declare compatibility, effects on bounds, cost, lifetime and fallback. A declaration alone cannot draw the view. |
| Separate custom script | Exceptional calculations or a bespoke inspection interaction in an established language | Declare inputs, outputs, authority and cancellation. Never execute a script just to inspect or validate source. |
| Runtime and host | Runtime advances time, isolates occurrences, handles resources and routes intents. The host supplies descriptions, measurements, policy, operation execution and feedback. | A pending edit, an accepted request and a physical change are different observations. Protocols, retries, process control, business workflows and reporting stay outside the language. |

A constrained expression should read facts and derive a value. Check both conditional arms, evaluate only the chosen one, distinguish zero from loss and identify incompatible units at the read site. A stateful visual behavior declares what is accumulated or latched, its owner and how it responds to discontinuities. Integrate the previous rate to each sample boundary. A null rate holds phase while the display indicates loss. Neither time nor local state grants authority over equipment.

The probe checks a finite set of expression nodes and uses small trusted functions to replay them. This isolates authoring questions. The [execution comparison](technical-plan.md#where-the-dsl-and-scripts-fit) remains open, including the vision's first investigation of compiling checked relationships to a scripting language. Generated expressions and custom scripts can have different permissions even if they eventually share a language engine.

### Growth without a keyword for every effect

- **Basic 2D and deformation.** [Tank](../../experiments/language/water.dsj#L11) clips a bottom-anchored liquid to a tapered path. Its label uses the original measured volume. The pressure-driven pipe bow displaces a control on the authored route. A handle should show the base point and the computed displacement. Pressure loss withdraws the offset while flow remains readable.
- **Advanced material and time.** [Current](../../experiments/language/water.dsj#L95) binds two typed outputs to FlowLight. A supplier could add texture or spacing controls through a compatible descriptor. The curve, longitudinal distance, signed rate, intensity and loss policies remain inspectable. The reduced preview uses moving dashes and an arrow. It never claims to run the specialist lighting program.
- **Spatial extension.** [Section](../../experiments/language/water.dsj#L172) declares the view bounds, versioned model, camera, shaft, flow, lighting and independent readings. Depth and picking remain within the capable view. A missing model and an unavailable pressure sample require different messages. When a solid inspection task requires spatial picking, three numbers alone cannot fulfill it. Refuse that task or require a capable environment.
- **Unknown future feature.** The experiment introduced `Mist`, a particle effect with a flow input. Without its description all readers retained the text and checking failed. A descriptor enabled checking with no reader changes. Changing its declared input to pressure produced a unit error. Neither descriptor enabled particle simulation.

Use the same discovery information for a palette, text completion and a tool querying available capabilities. Pin the contract revision and identify required implementation, typed controls, defaults, resource references and any approved reduction. Preserve unrecognized content, mark unresolved requirements and block execution where meaning would be lost. An optional property with an unchanged default is a smaller change than reinterpreting an old unit. A capability that introduces sampled history, shared depth across previously independent views or new state ownership may need new **semantics** across checking, scheduling, picking, replay and migration. Change syntax only if existing forms cannot express those semantics clearly. In this trial the catalog contains field types and selected requirements. It provides no automatic installation, migration or capability negotiation.

## What the experiments established

The [previous comparison](../../experiments/authoring/README.md#failure-and-editing-evidence) projected selected meanings and read several expressions as strings. The new sources adapt its geometry, names and feedback boundaries, factor the branch into a component and move Train into shared scope. All three are matched translations of one design. They share a checker and replay, so common mistakes remain possible.

| Observation | A · JSONC | B · Object language | C · YAML wiring |
|---|---:|---:|---:|
| Complete work, UTF-8 bytes / lines | 6,095 / 128 | 4,214 / 232 | 5,403 / 144 |
| Expressions parsed, type-checked and visited | 43 | 43 | 43 |
| Quarter-second frames, including missing and recovered values | 48 | 48 | 48 |
| Deliberately invalid variants rejected | 16 | 16 | 16 |
| Bad drive reference `b.flow`, line and column | 92, 43 | 160, 14 | 100, 17 |
| Git line merge of moving and rebinding p2 | Conflict | Clean | Clean |

The object language occupied the most lines and fewest bytes. Neither measures comprehension. Its two edits had an unchanged line between them. C separated geometry from wiring. A placed the lines next to each other. Reformatting A might remove the conflict. A clean merge still needs a semantic check.

Each reader produced the same eight definitions, 28 declared objects, parsed model, routes, replay frames and reduced SVG bytes. The tests compare the models after **eight edits** in each source. Moving, recoloring, bending, renaming and extracting preserve selected motion histories. The [batch test](../../experiments/language/edits.mjs) introduced 24 stations, resolved 72 separate inspection paths, then updated 28 sites to rename Station.b. The checker revalidated the new boundaries and the caller bindings. A passive text replacement of “speed” would also have changed a comment, speedReadout and an independent Section port.

The [negative cases](../../experiments/language/study.mjs) cover malformed expressions, unknown helpers, unavailable members, trailing input, forbidden assignment, wrong types even in an unselected branch, missing attachments, recursion, duplicate objects and unsupported capabilities. An isolated wrong source of the correct unit passes. Several limits matter. The checker does not validate arbitrary path geometry, type real host data at arrival, verify packages or prove a complete interaction. Tests use controlled input and a known view. One replay yielded 0.5399999999999999 for a 54% extent. The geometric test uses a tolerance. A policy for comparing industrial thresholds needs separate evidence.

## External AI authors

I ran [Qwen2.5-Coder-1.5B-Instruct](https://huggingface.co/Qwen/Qwen2.5-Coder-1.5B-Instruct-GGUF) locally through llama.cpp. Each prompt got a fresh CPU process with no previous conversation, repository access, shell or tools. Each format had a short syntax card and the same domain task. The [prompts](../../experiments/language/trial.mjs), [15 outputs](../../experiments/language/replies.json), [grader](../../experiments/language/grade.mjs) and [reproduction procedure](../../experiments/language/README.md#independent-model-completions) are available for inspection.

| One independent completion per cell | JSONC | Object language | YAML |
|---|---|---|---|
| Create Meter with the card alone | Omitted component kind and used wrong fields | Repeated placeholders | Malformed wiring |
| Same request with Valve as an example | Passed | Passed | Wrote the same text property twice |
| Return Station with only p2 drive changed | Valid, unchanged | Valid, unchanged | Valid, unchanged |
| Given the failed intent check and desired value, return only the selected replacement | Passed | Passed | Passed |
| Given an incorrect unit, the target and Train members, choose the right member | Returned `m3h` | Returned `m3h` | Returned `100` |

Here “passed” requires the desired model and a replay check. Six replies arrived inside Markdown fences despite the instruction. The grader removes one outer fence before parsing. All three unchanged replies would have passed a validity-only gate. Giving the desired answer and narrowing the output both changed the repair prompt, so their effects cannot be separated. A second complete run produced identical saved replies. It adds repeatability on this machine, no independent model diversity.

**Interpretation.** A small example helped this model create two correct components. That is sufficient reason to provide examples and a compact language reference, insufficient evidence that a dedicated language is easier to learn. No autonomous agent, large model, industrial author or production project was benchmarked. The 24-station edits were deterministic tool operations. Their success says nothing about an AI's ability to plan a refactoring unaided.

A useful workflow for an external agent would be to ask for the target's declaration, parent scope, available members with units, current writers and downstream consumers. Offer valid candidates such as `b.rpm` in a diagnostic without silently selecting one. Apply a revision-checked patch to a copy, require the expected semantic difference, check affected instances and replay normal, zero and missing inputs. Compare a visual preview and roll back on unexpected changes. A bulk edit should enumerate every affected definition and produce a reviewable diff. Large libraries need dependency indexes and small queries so the agent can work without sending an entire plant on every request. None of this requires DSJ to host a model.

## Editing one authoritative work

A handle drag should identify the occurrence, definition, property and source range in one revision. Show whether the property is inherited, literal, bound or computed. For the bowed pipe, drag the base path or explicitly edit the pressure relationship. Keep scripts and unfamiliar extension arguments out of the path writer. Show advanced relationships in a text editor even when the inspector cannot express them.

| Source | What the visual editor can reuse | Work DSJ would still own |
|---|---|---|
| A | JSONC tree offsets and existing structured editing tools. Stable explicit keys help generation. | Check duplicate keys, map decoded expression offsets through escaping, preserve omissions, repair comma placement and diagnose references beyond structural schemas. Lowest initial syntax investment. |
| B | Direct expression spans and local relationship targets. Inserting an object need not rewrite a parent list. | Highest initial language investment. Own completion, recovery, formatting, indentation, migrations and refactoring across versions. The line reader in this experiment is inadequate for a live editor. |
| C | A separate wiring view supports focused data audits and changes by signal engineers. | Track two locations per connected object. Renames cross tables. Protect indentation, scalar quoting and comments. A simple expression can become a typed YAML literal, as the numeric AI reply did. |

Keep a syntax tree with trivia and links to the checked model. A maintained JSONC or YAML reader can supply some ranges. Compare an incremental concrete syntax tree such as [Tree-sitter](https://tree-sitter.github.io/tree-sitter/) with a small full reparse and a lossless token stream before committing to editor infrastructure. Measure recovery during partial typing, multi-byte offsets, formatting churn and latency on real projects. Syntax recovery cannot by itself make a half-edited revision executable.

The experiment preserves unrelated CRLF text and comments, restores a rebind exactly, redoes it and rejects a stale replacement. It maps an escaped JSON identifier through a rename. Incomplete input fails and a repaired buffer checks again. It does **not** implement live error recovery, multi-file locking or an undo history. Keep the author's incomplete buffer and label any previous preview as stale. Re-resolve stable identities after an external save, check the expected old value and group the source changes and inverse edits into one transaction. Keep generated definitions separate by ownership or regenerate from a declared input. Never overwrite hand edits through an unexplained whole-file export.

## Decision for the next trial

A dedicated language earns its place if authors can identify, change and explain relationships across nested objects with fewer wrong edits and reasonable tooling costs. **Keep A in direct contention.** It produced identical results here, offers familiar generation and may be cheaper to maintain. Prefer A if users gain little from B, host tooling depends on structured interchange or recovery and refactoring prove too costly. Prefer a wiring view like C when commissioning requires reviewing many independent sources together. That view could be derived from either primary source.

The next comparison should give component authors, scene engineers and independent tool-using agents the same unfamiliar assembly. Counterbalance source order. Ask them to explain a wrong shaft, introduce an effect from its catalog entry, change one occurrence, recover a broken expression and review another author's patch. Record first correct result, help needed, silent mistakes, unrelated changes and successful recovery. Test a real visual editor transaction and a real external save. The current probes cannot answer those questions.

| Owner review | Proposed working position |
|---|---|
| Should a complete textual language be the lead experiment? | Yes. Retain the vision's responsibilities and allow one source to express them together. |
| Which alternative deserves equal human testing? | Structured records with the same checked expressions. Test separate wiring as a view and as a source where signal lists dominate. |
| Which guarantees are worth engineering first? | Preserve valid relationships, comments and untouched regions, support targeted refactors, expose precise diagnostics and reject unintended changes. Defer universal formatting guarantees. |
| What may an extension or script require? | Expose versioned capabilities and explicit reductions. Decide acceptable code origins, required spatial interactions and failure policy with actual hosts. |

These are research preferences. The syntax, file extension, expression engine, implementation language and production architecture remain open.
