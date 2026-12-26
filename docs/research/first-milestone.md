# First engineering milestone · Hand off an editable station

**Phase III · Proposed engineering plan · 26 December 2026 · Pending owner approval**

[Readiness and architecture](engineering-readiness.md) · [Owner's scenario](../product-vision.md#5-a-scenario-for-reviewing-the-vision) · [Accepted directions](../research-directions.md) · [Evidence](../../experiments/transition/README.md)

**Finish when a second engineer can change and deliver a work without changing DSJ or its host.** The result is a small usable authoring, simulation and integration kit. A person should be able to use it to review a proposed station and its data connections before equipment exists. A developer should be able to put that same station inside an application.

This is an engineering milestone on controlled examples. It carries no claim of readiness for plant control, arbitrary third-party content or long-term project compatibility. Nothing below is implemented by this research PR.

## The demonstration

1. **Create.** Start without a catalog. Draw a pump housing, a visible pivot and a rotor. Expose signed speed, flow and an outlet. Use sample data to connect motion and text. Define a reusable visual response from a condition and a gradual or periodic change. Use it on a second drawing without duplicating the original pump. Include a visible unknown state.
2. **Compose.** Place the pump twice in a station. Connect one curved pipe to the outlet and edit its tangent. Use the station twice. Give the four uses identifiable destinations. Bind them to a simulated catalog that keeps speed, flow, operating status and an optional operation separate. Give a second contributor a published selection outline alongside the fault indication.
3. **Revise.** A colleague changes only the east right shaft to use a conditional backup in text or via the SDK. In Designer move east and reshape the pipe. Keep the formula, its comment and the other bindings. Undo and redo, save, close, reopen and inspect the effective source. Show a rejected conflicting edit.
4. **Deliver.** From a clean checkout, check and build without opening Designer or connecting to a device. Give only the work to an already installed standalone page and a separately built application. Start from identical samples. Load the revision without rebuilding either host. Include one incompatible candidate.
5. **Operate in simulation.** Identify the selected pump by keyboard and pointer. Open its local editor. Stage 24 Hz on west right. Submit 32.5 Hz on east right to an explicitly simulated rejecting sink. Only east receives rejection. West keeps its draft. Neither measured value changes as a consequence. Change the target between press and dispatch and return a late reply after replacement.
6. **Check generality.** A second author uses the same documented operations to build a small tank with clipped liquid, a separate high comparison and the reusable indication. At 64.8 m³ of 120 m³ show 54% while an unavailable high limit leaves the comparison unknown. Adding this work must require no special tank branch in the editor, runtime, CLI or host.

The combination is intentional. A renderer gallery would miss source loss. A compiler alone would miss broken input, clipping and teardown. A read-only dashboard would miss draft ownership. A live command channel would add external operational obligations before the team knows whether the drawing is understandable. The tank is a small independent test of the vocabulary. Defer general symbol catalogs, arbitrary imports, rich text, collaborative synchronization, automatic layout solving, live migration, work-supplied scripts and 3D authoring.

## Order of work

Start with one repository, one install and test entry point, a pinned toolchain and continuous checks. Keep production imports out of `experiments/` and dependencies on the probes out of the product. Copy useful observations into product-owned tests with their assumptions. Give every step an executable user action. Keep the product usable between changes.

| Order and dependency | Smallest coherent change | Exit evidence |
|---|---|---|
| **1 · One moving mark** after approval | Write a minimal source example, an expected trace and the independent negative case below. Parse a named speed input, geometry and a rotation relationship. Check and prepare it. Run it with supplied time through the SDK, CLI and a minimal browser page. | A developer changes a literal and a binding, sees the result in both environments and receives a source-located error on a wrong unit. No connection or Designer needed. A blank reading never implies zero. |
| **2 · Shared definition** after 1 | Add scoped placement, named public inputs, defaults, entry selection and per-use motion. Reach four pumps. Wire the catalog simulator, with explicit missing and freshness observations. | Inspect the source and occurrence behind each read. Independent histories, zero, reversal, selector changes, omission and loss pass the cases below. A new work reaches a clean host without the authoring library. |
| **3 · Editing loop** starts with 1, completes on 2 | Put direct creation, drag, property inspection, source view, preview and undo over the same edit operations. Add anchors, one curve, clipping, a reusable indication and two simultaneous cues. | The text and visual round trip in the demonstration passes. A second work can be created without defining new built-ins. Validate old and new project meaning from disk. |
| **4 · Two hosts and one intent** starts with 2, uses 3 for final review | Embed the same work in a foreign shell. Add controlled interaction, a draft, explicit operation binding, fake acceptance and rejection, pending feedback, load status, restart and disposal. | Run both hosts with the same inputs. Inspect the intent record. Inject startup failure, retargeting, old callbacks and a missing provider. Verify no accidental effects or retained registrations. |
| **5 · Independent handoff** after 3 and 4 | Give the project and task to someone who did not build the example. Have a developer integrate the delivered work using only the documented boundary. | Record their edits, errors, help required, diagnosis and results. Fix any silent misrouting or data loss and rerun the affected scenarios. Report unresolved usability and deployment limits with the build. |

**First engineering change.** Put the first source, an explicit expected-angle test, a neutral check result with file and range, and a browser mount on the same review. A minimal project-local vocabulary can expand in step 2. Avoid creating a package for every noun. An empty module skeleton or a demo whose displayed readings come from handwritten host formulas would not meet step 1.

### Working boundaries for contributors

| Area | Owns | Dependency rule |
|---|---|---|
| Source and Document | Parsed revision, resolution, checked definitions, public queries, planned edits, diagnostics and undo inputs | No DOM, equipment I/O or live state. A command checks its base revision and intended association. |
| Preparation and execution | Reachable dependency set, compatibility checks, operations, histories, decision ownership, host messages and explanations | Share typed meanings with authoring. The headless path must load without a drawing surface. Keep compiler and editor dependencies out of the deployed viewer. |
| Browser surface | Path and text projection, display order, clipped hits, accessibility, coordinate conversion and cleanup | Return an occurrence and the revision of the geometry used. Never make a DOM element the persistent identity of an edit or request. |
| Tools and host examples | Designer shell, SDK entry points, CLI, standalone page, foreign host and simulator | Call the same check, inspect, edit, prepare and run functions. A host supplies descriptions, scoped observations and an intent sink. No host-specific pump logic. |

Start with local, explicitly referenced project files and one experimental work version. A documented, small text vocabulary must cover everything this milestone can create visually. A visual editor can expose an expression as text when it has no specialized control. Distinguish unsaved source, last checked preview, exported work and active host revision. Offer machine-readable diagnostics, affected callers, effective supplier and source locations through the SDK and CLI so agents have the same review path. No public package names or signatures are fixed here.

## Acceptance checks

These are proposed pass criteria for the product. Existing experiments supply inputs and counterexamples. Passing their tests is insufficient to accept the milestone.

### One calculation independent of either evaluator

Use the [eight sample rows](../../experiments/transition/shaft-cases.json). Begin at zero illustrated degrees. Between consecutive observations add the previous available rate multiplied by elapsed seconds. Here each rpm supplies 0.1 illustrated degrees per second. Hold position while unavailable. The right shaft in east uses a selector. West stays on the primary measurement, independent of east's selection. These are display choices for this work.

| Second | East observation | Expected displayed rpm | Accumulated degrees |
|---|---|---|---|
| 0 | Primary | 600 | 0 |
| 1 | Backup selected, same value | 600, different source | 60 |
| 2 | Valid zero | 0 | 120 |
| 3 | Lost | Unknown | 120 |
| 4 | Recovered at zero | 0 | 120 |
| 5 | Reverse | −300 | 120 |
| 6 | Selector unavailable | Unknown | 90 |
| 7 | Primary restored | 600 | 90 |

Repeat with sparse paints, branch reordering and no paints until the end. Inspect history and source changes as well as the final angle. Then omit the required selector in a full observation with primary 1010 and backup 600. Reject the incomplete evidence or show unknown. **Fail if the primary is silently selected or adds 101° during the one-second gap.** In a declared delta stream after a valid baseline, test the different case where omission explicitly means unchanged.

### Review record for the integrated build

| Check | Required observation |
|---|---|
| Edit and reopen | Preserve unrelated source text, comments, bindings, omitted settings and declared specialist requirements. Reject duplicate suppliers, an invalid conditional arm, recursion and stale edits. An incomplete buffer cannot replace a checked running revision. |
| Composition and explanation | Resolve the hit through nested frames. Show which rule drives the output, which observed source it used and why a cue is missing. A new contributor cannot silently take exclusive input. Removing one preserves unrelated history. |
| Build and delivery | Rebuild from the declared sources and pins without a hidden installation. Compare normalized work content and requirements. Test in a fresh host with the old authoring directories absent. An unsupported revision names the missing requirement and identifies what still runs. |
| Feedback and authority | Record every attempted dispatch, including zero for parsing, preview without a simulated sink, invalid activation and stale release. A submitted copy survives later draft edits. Acceptance alone cannot update a measurement. An old A reply after A → B → A stays obsolete. |
| Lifecycle | A repeated activation still counts. A delayed competitor cannot win by accident. Exercise all load completion orders for the chosen rule. Close during a callback, fail each acquisition, reopen and remount. Check subscriptions, scheduled work, listeners and drawing resources return to baseline. |
| Human and browser evidence | Compare traces from CLI, preview, standalone and embed under matching conditions. Check rendering and keyboard, pointer, focus, clipping, scale and missing-data legibility in real browsers. A second author must locate a wrong binding and deliver the corrected revision without product code changes. |

Save the exact project, selected versions, host capabilities, input trace, expected and observed outcomes and failure diagnostics for each discrepancy. Run deterministic checks on every change. Pin the browser, fonts, clock, viewport and scale for image comparisons. Review intended visual differences separately. Measure edit-to-preview delay, sustained frame and input tails, load cost and retained resources on a named machine. Set pass budgets with actual site tasks before making performance claims. Neither a timing table from a different machine nor a screenshot alone establishes legibility or successful operation.

## Where outstanding questions go

The [values questions](values-open-questions.md) and [behavior questions](behavior-open-questions.md) remain the detailed records. The earlier studies also raise language, trust, graphics and component questions. This table assigns the next useful evidence and the decision it would change. No new approval is inferred.

| Work area | Answer during engineering | Continue or reopen when |
|---|---|---|
| [Language, units and calculation](values-open-questions.md#language-and-type-system) | Steps 1–2. Specify the supported types, exact literals, permitted conversions, missing and invalid outcomes and diagnostics. Limit illustrative arithmetic to finite values with explicit tolerances. Reject unsupported precision and unit contexts. | Before using operational thresholds, offsets or estimates across clocks, require site quantities, reference conditions and rounding examples. Units alone cannot establish equipment meaning. |
| [Dependencies](values-open-questions.md#runtime) and [time](behavior-open-questions.md#runtime-time-and-dependencies) | Steps 1–2. Replay the same quality-only changes, conditional reads, ordered groups and gaps with and without painting. Adopt the simplest correct evaluation as the comparison for any incremental implementation. | Profile dense, sparse and widely shared changes before specializing. Add dynamic references, constraint solving or shared clocks only with examples that establish their evidence and termination needs. |
| [Components and extensions](values-open-questions.md#components-and-extensions) and [upgrades](behavior-open-questions.md#components-sharing-and-upgrades) | Steps 2–3. Test omission through callers, replacement behind a public interface, inherited versus explicit defaults, independent histories and a required missing capability. | A second library or supplier should drive aliasing, late participation, shared reset, nested dependency upgrades, publication and compatibility rules. Preserve [rewinder independence](component-composition.md#which-use-owns-the-phase) as a counterexample. |
| [Designer and agents](values-open-questions.md#designer-and-collaborative-authoring) and [behavior authoring](behavior-open-questions.md#authoring-and-domain-language) | Steps 3 and 5. Compare prediction and recovery by a new author, a text user and a tool. Verify actual effects of a patch. A [valid unchanged model answer](domain-language.md#external-ai-authors) is a failed edit. | Change controls or vocabulary when users repeatedly choose the wrong owner. Compare native artwork conversion on actual assets. Invest in incremental parsing or collaborative merging after observing real latency or conflicts. |
| [Contributions](values-open-questions.md#behavior) and [decisions across owners](behavior-open-questions.md#follow-up-actions-across-owners) | Steps 3–4. Preserve a flash across a harmless edit, record exclusive interactions, and test withdrawal, repeated events and a delayed answer. Use one explicit decision maker for submission. | Require an actual use needing arbitration before generalizing it. Try failed advisers, indirect hit loops, incompatible demands and disconnection before enabling those combinations. |
| [Host evidence and operations](behavior-open-questions.md#hosts-and-operations) | Steps 2 and 4. Exercise initial snapshots, deltas, stale signals, denied and uncorrelated replies, closing and reopening with simulated data. | A real read-only pilot needs an adapter and site evidence. A real write needs the additional [operational checks](engineering-readiness.md#what-can-start-and-what-must-wait). A successful fake receipt cannot authorize one. |
| [Visual range](values-open-questions.md#graphics-and-visual-composition) and [interaction](behavior-open-questions.md#interaction-graphics-and-materials) | Steps 3–5. Check a tangent, a clipped tank, simultaneous cues, reduced motion and moving hit surfaces. Record failures of the first projection. | Before a permanent renderer choice, replay a site trace with real fonts and required effects. Use the [original graphics comparisons](graphics.md#what-would-change-the-recommendation) and [cutaway](water.md#decision-and-what-would-reverse-it) to challenge the current boundary. |
| [Scripts, diagnostics and verification](behavior-open-questions.md#scripts-verification-and-diagnostics) | Every step. Keep finite expressions, negative cases, source association and a bounded trace with explicit gaps. Check disposal and redact restricted evidence. | Before supporting work-supplied code or sealed providers, demonstrate a concrete missing capability, effective isolation, cancellation, budget enforcement and useful explanations under the intended host policy. |

## What follows a successful handoff

- **First deployment exercise.** Bring one actual host policy, a representative drawing and a recorded commissioning trace into a read-only pilot. Compare its resource catalog with the simulator. Validate real source quality, operator interpretation, performance and recovery. A site claim stops if the evidence is unavailable. Device-free authoring can continue.
- **Second project.** Move a library and its dependencies to another work, revise a public promise and demonstrate impact analysis, deliberate upgrade or a clear refusal. Use that experience to narrow a supported source, SDK and work compatibility policy. Review packaging and distribution rights for every shipped resource.
- **Expand by demonstrated demand.** Prioritize the first inspection task the current graphics cannot express or the first integration the host cannot support. Choose a focused rendering, extension or operational trial with its own exit criteria. Keep earlier works loading and keep the simulation path usable throughout.

If the plan proves too broad, deliver an internal read-only handoff after steps 1–3 and the host mounting portion of step 4. Record the simulated request and independent author checks as unfinished. Preserve the source, evidence and target checks even in that smaller build. A narrower demonstration can provide early feedback without silently lowering the milestone's acceptance criteria.
