# Independent review of engineering readiness

**Phase III complete · Independent review of [409ac7d](https://github.com/clinkzzzzzzzz/dsj/commit/409ac7de3ee0bad4f19b2515dc811795aaa114b8) · Revised direction approved 28 December 2026**

[Readiness report](engineering-readiness.md#approved-architectural-decisions) · [Approved milestone](first-milestone.md) · [Reproduce the trials](../../experiments/transition/review/README.md) · [Approved decisions](../research-directions.md#phase-iii-decisions)

The owner approved the revised direction in [PR #7](https://github.com/clinkzzzzzzzz/dsj/pull/7) at [`82ff7c1`](https://github.com/clinkzzzzzzzz/dsj/commit/82ff7c1251524bfef8085f3900a9536b237482ec). The five checks and six numbered assessments below preserve the review's reasoning and proposed solutions. The [closure finding](#closure-during-an-outstanding-read) came from the owner's subsequent review of that revision.

**Ready for scoped engineering.** A working checker, a passing scheduling model and a working panel can still fail together. Exercise the decisions at the real editing, loading, observation and input boundaries from the first changes. No result here requires changing the Product Vision or reopening an approved domain direction.

## Five checks against the reviewed revision

I reproduced all five observations with the original fixtures. The [browser driver](../../experiments/transition/browser.mjs) gained an optional call after its normal assertions. It serves the same shells and panel. I used Chromium 156 on Linux. The reviewer's Chromium 153 results are separate evidence. The trials control event order and establish possibilities, with no estimate of frequency.

| Observation | Independent result | What changes |
|---|---|---|
| [A completes after B](../../experiments/transition/review/hosts.mjs) | East changed from 600 to 1010 rpm in 5/5 trials for each combination of two hosts and two B outcomes. Even rejection of B let A replace the retained view. | **Integration failure.** The [earlier policy](../../experiments/transition/lifetime.test.mjs) remains reasonable for an explicit picker. It was never connected to the file read. Check stale errors as well as successes. |
| [Two replies in one session](../../experiments/transition/review/hosts.mjs) | West was replaced by East. After east → west → east, the older East reply also replaced the newer East reply. | **Conditional failure.** Wrong for a current-selection inspector. Independent request history should keep both. A session flag and even a target match are insufficient. |
| [Incomplete work](../../experiments/transition/review/hosts.mjs) | Removing only `TreatmentPlant.east.rightSpeed` passed the requirement check. First evaluation tried to read `get` on undefined. Both hosts had zero controls and one observer. Reloading a good file recovered. | **Admission failure.** Validate the delivered relationships before relinquishing a functioning view. Distinguish a failed start after teardown from a rejected candidate. |
| [Undo after reorder](../../experiments/transition/review/changes.test.mjs) | The old range still contained `[44,20]`. West moved from 44 to 20, east stayed at 460 and the result checked successfully. | **Identity failure.** The earlier recommendation to check revisions stands. Extend it to the scope of the project, the intent of an inverse and changes by other tools. |
| [Partial input](../../experiments/transition/review/streams.test.mjs) | Retained, explicitly unavailable and directly omitted selectors produced 120°, 60° and 161° respectively at second 2. All ended at 600 rpm in both evaluators. | **Evidence correction.** My original spread expression tested an already assembled observation. It said nothing about acquiring, maintaining or losing a baseline. |

The first three errors happen in trusted local examples. Restricting the origin of a work would leave them intact. Conversely, these are failures of disposable fixtures. A different source language, renderer or scripting engine would still face each decision below.

## Closure during an outstanding read

The owner reproduced a sixth failure on `82ff7c1`. Load a functioning work, delay the next file read, close and unmount the view, confirm zero observers, then let the read complete. The [reproduction notes](../../experiments/transition/review/README.md#close-during-a-file-read) include the separate finalization replay.

- Plain HTML reopened the view. One observer became active and four pump controls returned on the next sample.
- React stayed unmounted, but the obsolete attempt changed the status and reported “Cannot update an unmounted root.”
- With an unsupported candidate, both hosts claimed the previous panel had been retained when no panel remained.

The newest choice can still be obsolete. Closing revokes its ability to install, acquire resources or publish status, including errors. The [Step 2 and 4 checks](first-milestone.md#recheck-the-review-failures-in-the-product) verify the view and resources again after completion and across remount. This extends the evidence for the existing closure requirement.

## 1. Source and Document

**Justified. Amend the source proposal.** The approved Document is the meaning of the authored work. A project revision is the material from which that meaning can be recovered, including source files, exact dependencies, resources and their resolution context. The same meaning can have different spellings. Changing a referenced library can change meaning without changing a single character in the entry file.

Keep one authoritative editable representation of each declaration in a saved project. A set of text files can serve that role alongside linked assets. A Document can exist entirely in memory. The SDK must be able to construct one, resolve references, inspect and modify it, validate it and emit a new project without a text editor, hidden workspace or Designer. Reopening the emitted project must recover the checked relationships. With existing source, carry token and file associations so a scoped change preserves unrelated text. A serializer alone cannot recover a lost comment. Two independently writable stores would require a conflict policy on every save.

| Situation | Proposed rule |
|---|---|
| Within one checked revision | Resolve a declaration in its scope. For a particular use also identify the entry, placement path, public role and effective association. An edit to the shared pump has a different impact from an edit to one speed binding. Offsets help locate the spelling. |
| Between revisions | A controlled move or rename can carry a correspondence. Across an unexplained rewrite, even the same name and value might describe a replacement. Re-resolve and confirm an ambiguous mapping or start fresh. Carrying a mapping for selection need not preserve a live activation. |
| Invalid or incomplete buffer | Preserve the draft, show local diagnostics and label the last checked preview by revision. Allow navigation where reliable. Block dependent changes and publication until their meaning is checked. Keep the buffer's own text undo available. |
| Undo after another writer | Scope the inverse to the revision it would undo. On mismatch, retain history for inspection but refuse blind replay. Offer a new reviewed change against the current project. This applies equally to an IDE, Designer, CLI, SDK and an agent. |

**What goes into one edit?** The [public rename trial](../../experiments/transition/review/changes.test.mjs) splits a definition and callers across two buffers. Applying either half alone fails. Adding a caller leaves all prior ranges valid but makes the plan incomplete. An earlier [same-target case](../../experiments/values/review/revision.test.mjs) goes further. Even the combined project can check and replay while a dormant association changes. “Follow the port” and “use the south tachometer” are different edit intents.

Start conservatively. Plan against a known project revision, show affected declarations, uses and dependencies, check the combined result and verify the requested change. Recheck the base when publishing. Stage edits and commit one coherent project revision or report a conflict. If storage cannot guarantee a multi-file change, use a new project copy or refuse in-place application. Keep a recoverable prior revision. A crashed or partially written save must never be reported as current. The [workspace edit precedent](https://github.com/microsoft/language-server-protocol/blob/gh-pages/_specifications/lsp/3.17/types/workspaceEdit.md) illustrates versioned document and resource changes. DSJ also needs semantic checks.

An entire-project guard can reject harmless comment edits. That cost is acceptable initially. Measure false conflicts and edit delay before introducing finer tracking, durable IDs, collaborative synchronization or automatic rebasing. No mechanism can infer all author intent from regenerated files.

## 2. How independently a work can evolve

**Justified. Independence is relative to a task and known capabilities.** I added a third station, a nested conditional and another inspection route. Both installed shells accepted six pumps offline, including zero and missing readings. Then I supplied [two sorting slots](../../experiments/transition/review/bins.dsj). All 27 input triples produced the two expected text marks in the evaluator. Both hosts accepted the file and displayed nothing. The preparer always requests `shaft-panel/1` and the panel only looks for pumps with inspection routes. The new work deliberately exceeds that fixture's purpose. This demonstrates the cost of inferring coverage from an acceptance flag.

| Change | Expected boundary |
|---|---|
| New placements, artwork, behaviors, formulas, event connections or library revisions using supported meanings and admitted resources | Rebuild and supply the work. Editing tools may improve independently. A new shorthand can still target an old Runtime if it preserves the same meaning. |
| Same logical port with a different site identity, policy or observation contract | Reconfigure or extend the host mapping and check fresh evidence. A new application binary may be unnecessary. A work cannot grant itself a site capability. |
| A new drawing primitive, time model, quantity rule or effect beyond the installed vocabulary | Provide a compatible implementation or a separately checked equivalent expression. A mandatory unsupported task blocks activation. An authored reduction must state which task remains possible. |

A **complete delivery** selects an entry and includes or exactly identifies the reachable definitions, responses, assets, operation meanings, provider requirements, logical ports and diagnostic correspondence needed for the promised use. Declare what the host must supply. A file with external pins can be deliverable to a prepared site while being unusable offline elsewhere. A truly offline transfer must bring every dependency the destination lacks. Site readings and authority remain live inputs.

Resolve the whole dependency set at build time. For example, two libraries may need different revisions of the same indicator with different defaults. Preserve both resolved meanings in separate scopes if supported. Otherwise reject with both dependency paths. Never silently choose the newer one. Pin content as well as names, include relevant defaults and units, and check an old work against the reader's supported semantics. Changing a provider behind an unchanged label still requires compatibility evidence. Before promising longevity, replay archived examples, compare outcomes, diagnose unavailable resources and require an explicit migration for incompatible meanings.

### Admission and restart

[Removing a program](../../experiments/transition/review/hosts.mjs), [duplicating a path and changing an unused arm](../../experiments/transition/review/changes.test.mjs) distinguish three checks. A duplicate at the same key changed 600 to 1010 rpm depending on order. An unsupported operation in a lazy arm survived a valid 1010 rpm frame and failed only on selection. A sample can witness a failure. It cannot certify everything a work may request.

1. **Read and validate without effects.** Check bounds, versions, unique definitions and program targets, missing and extra relationships, types, references, required resources, all possible operations and expression arms. Derive needs from the actual delivery and compare with its declarations. Validate both arms, evaluate only the chosen arm. Link failures to the work and offending path.
2. **Check this environment.** Resolve provider versions, binding descriptions, permissions and supported interactions. Reject a missing mandatory requirement while the previous authorized view remains. Do not infer suitability from nonempty output. An intentionally empty layer can be correct.
3. **Activate deliberately.** Check the current load choice again. Warn of lost local state before stopping. Retire old callbacks, acquire and release resources under the owning session, tolerate immediate callbacks and publish a coherent initial status. A required missing binding can prevent start. A temporarily unknown observation can be an honest running view.
4. **Keep checking live conditions.** Provider loss, revoked access, resource exhaustion or a later evaluator failure can still happen. Isolate a failed independent output when its effects are bounded. Otherwise stop the affected session, retire actions, report the failure and offer explicit reload. Label any retained picture as stale and remove restricted information. Restart cannot restore already sent operations.

This extends the original capability check without requiring double allocation, seamless migration or a proof of every future execution.

## 3. Expressiveness and execution

**Partly justified.** The tested set is too small to serve as DSJ's permanent vocabulary. Finiteness alone says little about expressiveness. The question is which observations, memories, combinations and effects an author can relate.

Consider the sorting slots. A simple condition composes a new display from “blocked” and “full”. Two histories can end with identical marks while only one entered hold. No function of just the current two bits can distinguish them. If an author wants the light to fade for four seconds after release, the [separate Phase II evaluator](../../experiments/behavior/cooperation/rules.js) can do it with existing operations. [One second later](../../experiments/transition/review/changes.test.mjs) the values are 0.75 and 0. Counting every hold additionally needs sufficient transition evidence and retained state or a supplied count. A script receiving only the final snapshot cannot recover the missing transition either. Neither history example establishes a general behavior implementation in the delivered work.

I would keep the first delivery as checked data over installed operations. Favor reusable conditions, named responses, time relationships and scoped histories. Try expressing a new task as a library composition first. Identify what is missing before adding an operation. A convenient preset belongs in a library. A genuinely new way of observing time, sampling a background or requesting an external effect changes a capability. Expose its type, unknown cases, ownership, cost and diagnostics. A repeated need for tiny scripts for ordinary authored variations is a reason to revisit the vocabulary. Count these cases in the independent handoff. There is no evidence yet for a predicted frequency of Runtime upgrades.

**Distribution and execution are separate choices.** A trusted build can compile the same checked relationships to JavaScript. Installed JavaScript can also prepare data into local evaluators. Both can use the language engine that might later serve L3. The [576 earlier comparisons](../../experiments/transition/README.md) shared traversal and motion. They support narrow agreement and show different deployment requirements. They cannot rank speed, diagnostic fidelity, safety or future expressiveness. A pure data reader still needs validation and resource bounds. Generated code needs an allowed delivery channel, origin mapping and lifecycle controls. Reconsider [shared execution](technical-plan.md#where-the-dsl-and-scripts-fit) if a real trace shows evaluation dominates, or a real extension needs it. Compare cold load, sustained updates, retained memory, errors at source, lazy reads and permission limits on that same work. Preserve a distinct authority boundary for scripts even with a shared engine.

## 4. SVG and what could survive a change

**Justified risk. Retain SVG provisionally.** In the [two-view test](../../experiments/transition/review/graphics.mjs), removing an unrelated view changed another's hit region. I deliberately reused an invalid duplicate clip ID. The result demonstrates an integration hazard. It establishes no browser guarantee for malformed SVG. Scope generated resources per mount. Distinct IDs and an explicit Canvas path-and-clip check agreed at eight probes under translation, rotation and nonuniform scale. Path alone included clipped points. Opacity zero still allowed SVG hits. [SVG also distinguishes clipping from masking](https://www.w3.org/TR/SVG2/interact.html#PointerEventsProperty).

| Keep meaningful across renderers | Expect to replace or revalidate |
|---|---|
| Authored curves, pivots, local units, transform order, attachment and edit intent | Tessellation, caches, zoom tolerances, text metrics, fonts and raster fidelity |
| Contribution order and frames, clip geometry, grouping, intended sampling and bounds | Blend isolation, mask and filter implementations, intermediate surfaces, damage tracking and performance |
| Occurrence, visible geometry revision, explicit interaction target, focus order, keyboard action and accessible name | DOM listeners, pointer capture, hit indexes, accessibility representation and focus restoration |
| Histories, effective bindings, selection and permission to act | Resource handles, recovery after surface loss, spatial projection and pick translation |

Use these as observable promises. Start with a few independent geometry and input expectations. Avoid a second production renderer or a universal graphics interface. A later change to Canvas or GPU drawing should leave projects and behavior traces usable for the supported subset. Rebuilding a convincing editor surface, text selection, accurate picking and accessibility could still be expensive. A raw SVG filter, CSS selector or DOM event target in a public definition would transfer backend details into stored meaning.

The [earlier graphics comparison](graphics.md#compare-the-four-directions) remains relevant. Dense updates, masks, materials, changing hit geometry and real fonts need representative measurements. A bounded 3D inspection can supply its own camera and picks. Requiring ordinary editable paths to pass behind some solids and in front of others changes ordering, depth, editing and picking together. Bring that scene forward before a stable graphics commitment if it becomes a near-term requirement.

## 5. Host integration and observation ownership

**Justified.** The original experiment varied the UI lifecycle while keeping one data contract. The following comparison is a proposed integration test. It makes no claim about the current APIs of ClinkZ WoT, SWEEM or a third party.

| Host profile | What the host can offer | What DSJ should preserve or refuse |
|---|---|---|
| Read-only snapshot source | A point list, stable site keys, full records, documented scope and quality. Possibly no source clock or request route. | Let the author bind against descriptions offline. Mark unavailable evidence and simulated values. Suppress optional control with a reason. Refuse work that requires submission. |
| Richer application | Described resources, independently updated members, validity, permission changes, action correlation and possibly ordered deltas. | Preserve provider identity, data evidence and distinct read, inspect, edit and submit rights. Re-resolve affected bindings when a catalog or permission changes. Retire obsolete callbacks. |
| Host-supplied trend | A visible interval, ordered samples, gaps and a way to request another window. | Keep the cursor and visual range local. Indicate stale results and missing periods. Storage and historical querying stay external. |

Use logical requirements with per-host mapping. A [WoT description](https://www.w3.org/TR/wot-thing-description11/) can distinguish properties, actions and events. A flat feed need not imitate it. Ask each real integration what evidence is actually available and which effects are permitted. A host owns the truth of equipment identity, permissions and operation outcomes. DSJ validates supplied contracts, limits its actions accordingly and explains mismatches. Do not silently downgrade a required task or infer write authority from visibility.

### Which response belongs here?

For the proposed file picker, **the newest explicit choice owns the pending result**. Keep the visible revision separately. A failed B leaves the prior permitted view and a B failure. A is obsolete even when B fails. The [reverse trial](../../experiments/transition/review/hosts.mjs) shows that an old failure can overwrite B's status while B keeps running. Check ownership on error, success, publication and close. Release obsolete acquisitions. A product offering a queue or “open all” could deliberately promise different behavior.

For the current inspection, the **selection occurrence** owns its description. Clear or label prior text on selection, associate a new request even on reselection and ignore superseded publication. A log can retain every result. Submitted operations need individual correlation and an independently checked target. Losing local interest does not cancel an external effect. Competing advisers on a single choice need an explicit answer and closing rule. The [approved Behavior directions](../research-directions.md#phase-ii-behavior) already cover this. There is no justification for a universal last-response rule.

### Who owns a baseline?

Pick one reconstruction owner for each stream. Prefer a host adapter that knows the transport and supplies complete qualified observations. DSJ can reconstruct if the provider declares the meaning of omission, grouping, ordering, loss detection, quality, time basis and recovery. Without that evidence require full observations or show uncertainty. A complete observation covers a specified set of inputs. A missing required field invalidates that evidence. It cannot become a negative answer. A declared unchanged delta can retain prior evidence only on an intact baseline for that binding.

In the [new example](../../experiments/transition/review/streams.test.mjs) a simulated adapter owns one selector. Raw changes match eight explicit snapshots, including bad quality, recovery and loss. A gap invalidates the baseline, late arrivals cannot restore it and returning to the original source needs a fresh full sample. This assumes ordered positions and a particular quality contract. Other hosts might replay missing records or deliver independent point updates with their own freshness. An unchanged value can become stale without an incoming message. Do not refresh its acquisition time simply because another point changed.

Two independently ordered streams also admit both an overlap and no overlap while preserving every order visible within each stream. A batch assembled from last values cannot prove simultaneity. Require a common group, compatible time evidence with an explicit tolerance, or a provider decision for such a claim. Keep independent readings useful. Distinguish physical source time, receipt order and the clock driving illustration. For delayed corrections, specify whether a view replays history, reports a discontinuity or resumes from a new baseline. Never silently apply a late sample as a current transition.

### Embedding a part or a whole

Prove a small hosted binding inspector first. Let a foreign shell choose a use, query sources and initiate one checked change with save or refusal. It can use SDK operations and its own controls. A full mounted Designer would coordinate selection, draft revision, undo, navigation, focus, shortcuts, styling, storage and close with the host. Direct embedding simplifies sharing and requires careful scoping. A separately hosted surface could isolate UI and deployment at the cost of a versioned message and focus boundary. Neither full approach has been verified. Defer that choice until a host needs the whole editor.

Test two simultaneous mounts with overlapping local names, different sources and permissions, independent drafts, clocks, subscriptions and pending choices. Closing one must leave the other intact. Share immutable data where useful. Give authors the unresolved port and alternatives, developers the failing version, stage and permitted evidence, and operators the active revision, affected task and honest status. Redact restricted details.

## 6. How far the milestone transfers

**Justified as a limit on inference.** Keep the station because it combines roles, history, geometry, binding and operations. Keep the tank because a clipped extent and an unavailable comparison must remain independent. Both could still pass with a hardcoded equipment display. Add a small transfer check after the tools are built. A second author chooses an unfamiliar non-equipment variation such as a sorting board. Require a public composition, a change over time, an unknown input and a real interaction. Deliver it without touching product or host code. Record unsupported requests, extra scripts and help needed. The new bins trial motivates that check. It does not pass it.

Success would support a controlled handoff, portable composition within the tested vocabulary and the observed author's ability to recover from errors. It cannot establish broad usability, a universal renderer or library stability. A topology whose membership changes raises identity and removal questions. A trend cursor raises time alignment, range queries and response ownership. A specialist panel raises keyboard, extension and lifecycle obligations. Pick the next test from actual work that strains the kit. Do not add three more applications to the first milestone.

## Readiness after review

**No further general research phase or additional owner gate is warranted.** The [four decisions](../research-directions.md#phase-iii-decisions) cover the needed scope. The first engineering change can join SDK construction, source checking, one moving mark, input validation and independent replay expectations. Follow the [approved sequence](first-milestone.md#order-of-work). Budget for source preservation, activation diagnostics and cross-surface input tests from the beginning. Retrofitting these after authors depend on positional edits, incidental ordering or DOM identity would threaten existing works.

Failures block the affected promise. An unsafe inverse blocks that edit. Missing capabilities block the requested work. Uncertain evidence blocks the dependent assertion or action. A missing real site contract blocks a deployment claim. None prevents engineering against controlled, declared inputs. Product acceptance, real operations, broad compatibility, full Designer embedding and permanent graphics choices still require their own evidence.

## Verification at Phase III completion

On 28 December 2026 the unchanged experiments ran from a clean export with locked dependencies, Node 22.23.1, npm 10.9.8 and Chromium 156.0.8078.47 on Linux.

- All 103 Node tests passed across transition (9 original and 12 review), Behavior (52), values (24) and water (6). The four composition probes, authoring and language suites and archived water checks also passed.
- Chromium ran both handoff hosts, the review trials, the SVG/Canvas comparison and four earlier browser exercises. The shaft panel and two Behavior screenshots matched the archived images byte for byte. The [separate closure replay](../../experiments/transition/review/README.md#close-during-a-file-read) reproduced the failures in both hosts.

Some checks pass when a defect appears. These results preserve research evidence under controlled inputs. They establish no product acceptance, deployment support, usability or performance guarantee.
