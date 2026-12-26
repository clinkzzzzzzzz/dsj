# Who gets to decide what happens next?

**Phase II · Final behavior investigation for [PR #6](https://github.com/clinkzzzzzzzz/dsj/pull/6) · 25 December 2026 · [All eight directions approved](../research-directions.md#phase-ii-behavior)**

[Original report](behavior.md) · [First follow-up](behavior-composition-review.md) · [Reproduce the trials](../../experiments/behavior/cooperation/README.md) · [Open questions](behavior-open-questions.md)

[Competition](#one-selection-two-authorized-replies) · [Creation](#start-with-a-drawing) · [Panel](#authoring-a-panel-that-can-close) · [Live composition](#editing-a-moving-composition) · [Decisions](#eight-approved-behavior-directions)

**An author can get a coherent, repeatable, wrong result.** Both annotations describe west correctly. The author intended to keep east if two extensions disagreed. No damaged annotation, failed binding or missing permission reveals why the wrong equipment was selected.

The same problem appears in two less obvious edits. Splitting a rule restarts a flash even though every input case still produces the right answer in isolation. Removing a preview restores the pump's pose, but a selection made through its displaced geometry survives. In all three cases a useful review starts with *which differences did the author intend to matter?*

| Concern | Assessment | What changes |
|---|---|---|
| Does the earlier treatment of competing follow-ups extend to independent completion? | **Justified.** Reproduced on [8a5b785](https://github.com/clinkzzzzzzzz/dsj/commit/8a5b78575d6d53789b032112bba3a90a6d9e362b). | Withdraw my unqualified claim about detecting competing selections. Specify who has a say, until when, and when an effect may leave. A race can be legitimate. |
| Can ordinary authors originate a sophisticated response? | **Justified as an evidence gap.** The fade started with the important choices already made. | Ask for creation from simpler relations and meaningful edits to parts. An automated browser exercise establishes expressibility for one task. Learnability remains unmeasured. |
| Do independently working parts remain compatible as a work changes? | **Justified.** Independence is conditional. Some stronger expectations are impossible. | Preserve histories that have no relevant dependency on an edit. Review the consequences for consumers, shared decisions and resources across time. Pairwise checks can miss a failure. |

## Standing and method

The [Product Vision](../product-vision.md) and [accepted directions](../research-directions.md) already give us device-free creation, equal standing for visual and textual authoring, the Document, placeable components, published capabilities, separate authorities, independent histories unless deliberately shared, one-way bindings, observation evidence and inspectable changes. A work can update on a capable Runtime. Seamless replacement of a live session is open. I found no conflict with these decisions.

I kept both earlier investigations and their fixtures. I varied delivery independently of registration, built a response starting with no rules, compared histories before and after an apparently harmless edit, and changed a running composition alongside an unchanged one. The [22 new checks and browser trial](../../experiments/behavior/cooperation/README.md#repeat-the-checks) include deliberately failing examples asserted as expected results. The alternative policies below illustrate trade-offs. The approved directions leave the choice of policy for each task open.

## One selection, two authorized replies

### What actually won

I ran the supplied code from the repository root in ten fresh Node processes on the PR head, then preserved the comparison as [assertions](../../experiments/behavior/cooperation/competition.test.mjs) against the unchanged [inspection fixture](../../experiments/behavior/review/inspection.mjs). All ten repetitions agreed in each cell. Both annotations matched the selected identity in every run.

| Registration | Immediate proposals | Both via Promise callbacks |
|---|---|---|
| manual then label | east, competing north and west reported | west, no diagnostic |
| label then manual | east, competing north and west reported | north, no diagnostic |

1. The selection owner invalidates earlier lookups and opens a temporary list. While notifying providers it collects proposals. Two eligible entries mean refusal. This fixes [the earlier nested iteration](behavior-composition-review.md#how-east-overwrote-west).
2. The owner [clears the list](https://github.com/clinkzzzzzzzz/dsj/blob/8a5b78575d6d53789b032112bba3a90a6d9e362b/experiments/behavior/review/inspection.mjs#L62-L74) when notification returns. East's two unfinished lookups can still act.
3. The first deferred [call to propose](https://github.com/clinkzzzzzzzz/dsj/blob/8a5b78575d6d53789b032112bba3a90a6d9e362b/experiments/behavior/review/inspection.mjs#L25-L40) finds no list. It selects immediately. Both providers now belong to a newer selection. The second east callback quietly fails the old permission check.

**It is the first eligible proposal, even if its annotation never completes.** I held registration fixed and chose which provider could propose first, both with two delayed replies and with just one delayed. All eight variants followed the first proposal. In the original pair of Promise jobs, registration also arranged delivery. A delayed north can lose even if label registered first.

| Additional control on that same fixture | Observed consequence |
|---|---|
| Propose west and then throw | Immediate failure leaves east and reports the lookup failure. Deferred failure leaves west, with no fixture diagnostic. The harness catches the rejected job separately. |
| Publish the annotation, then propose | Finishing the annotation has already surrendered the permission to propose. That coupling could be accidental. |
| Alternate through twelve deferred visits with an immediate chain limit of two | All twelve occur without a chain diagnostic. The test stops the chain itself. It proves a gap in that particular limit. |

These differences can arise when a provider adds caching, starts reading a file or moves work off the immediate path. The earlier fixture protects against obsolete work **after a choice**. It implicitly lets the first deferred provider **make that choice**. I would keep the former protection and withdraw the latter as a general solution.

### Which promises would make sense?

One occurrence can open two independent annotation slots and at most one consequential navigation decision. Conversely two occurrences can compete for the same drag, focus or pending submission. Common origin alone determines neither case.

| Author's intent | When a choice is justified | Price of that promise |
|---|---|---|
| Display both manuals or annotations | Each supplier can publish its own result while that use remains eligible. | Partial progress needs an honest display of what is pending or stale. |
| Inspect east until the operator chooses again | Give annotation providers no redirect authority. A designated interaction owns selection. | Simplest workable option for many panels. Automatic routing requires a separate grant. |
| Resolve a route with two required advisers | Obtain a final offer or express decline from each. Apply the agreed combination or report conflict. | A silent adviser can block progress. Define failure, withdrawal and an exit for an incomplete decision. |
| Prefer primary over backup | The highest eligible preference can settle early if later answers cannot change it. A backup may have to wait. | Expose ties and what proves primary unavailable. Arrival order conveys no rank. |
| Show the first usable preview from interchangeable providers | First eligible result at the designated receiver closes the race. Later results can be superseded. | The winner can vary across runs. The author accepts that variance. A result which changes the target may violate interchangeability. |
| Follow the latest operator choice | A newer authorized choice ends earlier interest even while advisers are working. | Identify the particular choice. East after west is a new east. A count of all activations may still need both. |

The [comparison](../../experiments/behavior/cooperation/competition.test.mjs) gives each of two providers one final answer. I tried two registrations crossed with five deliveries each, including a mixture of immediate and delayed answers. Considering both and refusing multiple offers kept east **10/10**. A declared race chose **west five times and north five times**, recording the losing answer as late. These counts describe the chosen schedules. They say nothing about the probability of either result in use. Both treatments have predictable rules. Only the first promises an invariant selection under those reorderings. It refuses even two equal offers because the toy rule permits one proposer. Agreeing on a destination could instead be sufficient. Equal payloads cannot establish that two requested occurrences are interchangeable.

**A limit on what the owner can know.** After manual offers west, label could be silent, about to decline or about to contradict it. All three histories so far are identical. Any irreversible action taken now must be the same in all three. One cannot simultaneously promise prompt action despite silence, consideration of arbitrarily late dissent and no retraction. This remains true with a perfectly deterministic queue. Waiting one more turn merely moves the example beyond that turn.

A decision can safely close when no still-admissible answer could change the promised outcome, or when the stated rule ends eligibility. The latter can deliberately change which answers count. For the two equal advisers I would keep east pending, refuse a conflict and mark a required missing answer incomplete on abandonment. If the application cannot tolerate waiting, give one participant responsibility or ask the operator. Losing interest in a preview can be cheap. A required veto disappearing should never silently turn into consent. A newly attached adviser might join the next decision. Reopening this one requires a deliberate fresh decision. Even waiting for everyone can fail if one adviser waits to see the very navigation it is meant to authorize.

[Promise.race](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/race) follows the first settlement, including rejection. [Promise.allSettled](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled) reports every settlement in a supplied collection. Neither identifies the entitled parties or determines whether an error may release an action. A rule about delivery is insufficient without a rule about the task.

### What crosses a boundary

**Recommended guarantee.** For a given decision, preserve the outcome and consequential actions under changes the author's promise treats as incidental. Compare the same eligible participants, evidence, offers, withdrawals and relevant time limits. If the promise includes first arrival, a deadline or an explicit author order, preserve that evidence and explain its influence. A slower provider may genuinely see different observations. Identify whether a decision uses the original snapshot, later evidence or must be reconsidered on change. Equivalent outcomes need not imply identical progress displays.

- **Author or library.** Specify the affected resource and scope, the intended participants or eligibility rule, allowed outcomes, what closes the choice and what happens on missing evidence. A single local writer rarely needs any extra controls. If two extensions both assume exclusive navigation, diagnose that before activation where possible.
- **Provider.** Distinguish returning content, offering advice, declining, failing and taking action. Declare when an answer is final, what it depends on and whether it may start further work. Delivering a label need not end a route recommendation. A script with an unrestricted alternate way to act defeats a narrow permission.
- **DSJ.** Preserve the originating use and choice through delay and replacement. Explain pending, admitted, refused, withdrawn, late and superseded responses. Check that the decision is still entitled to act at dispatch. Contain consequential loops across delayed work as well as immediate calls to the extent promised. A budget may truncate legitimate chains. A continuing animation is different from a growing chain of requests.
- **Host.** Own application routing, operational authorization, interlocks, external correlation and evidence about delivery or cancellation. A local decision about submitting an intent cannot guarantee one execution outside the work. Operation deadlines, retries and recovery stay outside the graphics DSL.

In a second trial two views each believed they could act on one activation. An in-memory recorder saw west twice under identical deliveries or west **and** north under opposite deliveries. Each local race chose once. A shared inclusive decision refused both. Two independent view selections can be entirely appropriate. If the task is one operation, resolve responsibility at its actual scope, possibly in the host. A unique decision in each view is insufficient. A further test let a delayed manual reply address a new east by name. The new decision accepted west instead of its own north. Remembering the original, already closed decision prevented the substitution.

An author should be able to read *east 17 requested advice from manual and label, manual offered west, the owner closed on first offer, label's north arrived after closure*. In the old fixture the final result alone cannot establish whether label declined, was silent or tried to disagree. If an outward effect escaped early, record that separately. Revising a selection cannot retrieve it.

## Start with a drawing

The [earlier exercise](behavior-composition-review.md#from-one-pump-to-another-project) tested adoption and maintenance of an existing fade. An author could never invent the pump response with its controls. This time the [offline workbench](../../experiments/behavior/cooperation/README.md#build-the-pump-response) has a stationary drawing and **zero rules**. It supplies two sample inputs, a turn or distance mapping, a lamp, a separate fault caption and four basic actions. There is no pump sequence or combined start, stop and fault command.

The question is how little an author must invent at once. Start with “what changes on the drawing?” Select travel and light. Work backwards from each visible result. Make the important cases disagree on purpose before trusting the design.

1. **Give running a visible meaning.** When running, approach one illustrated turn per second. Take two seconds for a full change. When stopped with fault clear, approach zero in one. Decelerating from half speed now takes half a second. A fixed duration from every interruption would be another defensible choice.
2. **Add a fault.** Set travel to zero immediately on a known fault. The first rule also applies when running and faulty. It even covers a missing fault observation. The editor finds both overlaps. The author narrows the first rule to *running and known clear*. One can instead assign priority explicitly, at the cost of understanding what it masks.
3. **Handle unavailable evidence.** If fault status is unknown, or running is unavailable with fault clear, mark motion unknown. Retain the illustrated pose, accrue no travel and restart the rate from zero on usable evidence. A known fault still stops the illustration with running unavailable. A recovered running observation alone cannot establish that the fault has cleared.
4. **Add the second response independently.** Pulse light on known fault, clear it on known clear and mark it unknown otherwise. The fault caption stays visible through a dark half-cycle. Merely losing the running observation should leave the fault pulse in phase.
5. **Challenge it.** Stop partway up the ramp. Restart during deceleration. Interrupt again with a fault. Lose one observation, then both. Recover in two stages. At the same time in a second replay, recover stopped instead of running.

![A response built from eight rows, with fault interrupting motion at three seconds](../../experiments/behavior/cooperation/workbench.png)

These are illustrative display decisions. The [vision](../product-vision.md#2-product-boundaries) leaves actual equipment state and alarm handling with the supplier. A motionless blade could mislead an operator during uncertainty. Keep loss conspicuous and distinguish *fault indicated*, *observed stopped* and *motion cannot be inferred*. A host supplying measured speed, a latched fault, a stale flag or actual shaft position can require a different design. The trial trusts paired samples and does no interpolation across a gap.

### What an author can check

| Time | Evidence and visible result in the [browser trial](../../experiments/behavior/cooperation/create.mjs) | What to change if that is wrong |
|---|---|---|
| 2 s | One second after starting, rate 0.5. Stop begins. | Change the upward ramp or its activation. Check units before changing the drawing. |
| 2.25 s | Rate 0.25 as running returns. Acceleration resumes there. | Change how interruption treats the current rate. |
| 3 s | A fault stops the illustration at 0.671875 turns. Light starts high. | Change the fault response. Applying the ordinary stop rule would add travel. |
| 3.75 s | Running unknown. Fault still on. Pulse low, caption still active. | Inspect what starts the pulse and what owns its phase. |
| 5 s | Running has returned. Fault remains unknown. Motion remains unknown. | Inspect which evidence is missing. A faster ramp cannot supply it. |
| 7 s | One second after full recovery, rate 0.5. Change the 6 s sample to stopped and the rate is zero. | Review recovery from current evidence against resuming the interrupted response. |

The browser check entered eight rules through controls. It narrowed a fault rule and found an uncovered *stopped and faulty* case outside the recording. It changed the pulse period in text, read it in the controls, edited acceleration visually, undid that edit and rejected an unsupported action without replacing the preview. A fresh window used the original text on a belt. The drawings consume the same illustrated travel in turns and pitches respectively. Rebinding a rate requires a compatible meaning and scale. A belt reporting actual distance or a project lacking fault evidence cannot inherit that assumption by renaming a property.

[Arithmetic checks](../../experiments/behavior/cooperation/author.test.mjs) compared travel and final rate with a separate quarter-second calculation on all 729 histories of three paired samples at fixed times. These steps align with the chosen rates and sample boundaries. Another example used pulse for travel and gradual change for light. This exercises composition from familiar operations. It leaves arbitrary curves, many simultaneous observations, continuous quality evidence and real rendering untested.

### A valid edit that starts the wrong clock

Replace *while fault is on, pulse* with three identical pulses for running on, off and unknown while faulty. Every individual input still matches exactly one rule per output. All nine isolated observations agree. The two tables even select the same action with the same arguments. Compare every ordered pair of those observations 0.75 seconds apart.

| Result of splitting the rule | Count |
|---|---|
| Pairs examined | 81 |
| Different light at the second observation | 6 |
| Different travel histories in the comparison | 0 |

All six differences keep fault on and change running. The trial gives a newly entered row a new pulse. The original stays low at 0.75 s. The split version restarts high. In the extreme, repeated irrelevant changes can keep resetting the visible cue. [Try the edit](../../experiments/behavior/cooperation/README.md#a-change-to-try-after-the-repair).

Could we always preserve the clock for identical commands? In the [opposite example](../../experiments/behavior/cooperation/author.test.mjs) the inputs represent faults on two different machines. The first clears exactly as the second begins. One shared “any fault” pulse stays low at 0.75 s. A lamp required to draw attention to a newly indicated machine starts high. Combining the two identical commands would lose that activation.

**An author should be able to say what continues.** If the unit of interest is one uninterrupted fault, let the three cases feed the same ongoing response. If each change should attract attention, restarting can be right. A tool that splits a condition for readability should preserve the first meaning or disclose the change. Neither identical text inside the branches nor different row identities can decide. This strengthens the earlier [transition detector finding](behavior-composition-review.md#from-one-pump-to-another-project). It also bears on preparing, combining and optimizing seemingly equivalent expressions.

### How much authoring machinery is justified?

| Starting point | Where it helps | Where I would change approach |
|---|---|---|
| Direct manipulation and a relationship | Bind a level, choose a range, preview a ramp, draw a path. Keep simple work small. | Show what the edit affects when a measurement, accumulated phase and target pose could all explain the same handle. |
| Cases for a result | See overlap, missing evidence and interruption. Keep unrelated outputs separate. | Even six independent three-valued observations give 729 combinations at one instant. Factor common conditions. Inspect relevant examples and uncovered cases. Avoid requiring authors to fill a global table. |
| Timeline or named modes and transitions | Coordinate a reveal, restart a sequence or describe a local gesture. | A fixed clip alone says little about an interruption halfway through. Multiplying modes for every combination of selection, connectivity, draft and motion hides independent choices. |
| Published behavior or component | A colleague supplies a tested interruption policy, accessible control, or a presentation with its own private geometry. | Expose supported changes, examples, requirements, defaults and failure paths. An opaque preset that needs copying for a routine timing edit is a poor reuse boundary. |
| Expression, specialized provider or permissioned script | Supply an unfamiliar mapping, custom path history or algorithm that simple controls cannot express. | Require an inspectable interface and effects, with evidence limits. Keep general program flow, custom storage and operational recovery out of ordinary graphic authoring. |

[Camunda's decision table examples](https://docs.camunda.io/docs/components/modeler/dmn/decision-table-hit-policy/) distinguish unique matches, first match and collecting several matches. These are useful alternatives even for a visual editor. None specifies the lifetime of a pulse selected by a match. The experiment tests one editing method. It supplies no reason to require a table, mode machine or graph for every author.

**My proposed threshold for approachable creation** is that a graphics author can describe visible outputs, conditions, time, interruption, local memory and missing evidence, exercise them with examples and replace one part without writing a scheduler or callback protocol. The author must understand what the signals mean, the difference between a current condition and a new event, and whose state or authority an edit affects. An ordinary author should be able to combine a gradual response with unfamiliar conditions without waiting for a new library release. A specialist can expose a new response under the same public expectations.

Visual and text edits need the same meaning for case coverage, history, ownership, override scope and undo. A compact expression can be easier than a panel full of switches. Keep valid specialist content and its connections through neighboring edits, with a route to its source or capable editor. Tools should expose what they cannot interpret. This trial edits only its own small language and rejects unknown actions. The [previous fade](../../experiments/behavior/review/README.md#try-the-authoring-exercise) retained a known text-only curve. Neither establishes full round-trip fidelity.

The Playwright script had the eight rows in advance. A person starting with a drawing has to discover that decomposition. Give unfamiliar authors the drawing and intent without rows, ask them to predict the dark interval and recovery, then have a second author change the flash without moving the blade. Compare a direct canvas workflow, cases and an editable library example by erroneous predictions, unintended edits and successful diagnosis. The evidence cannot yet establish approachability.

## Authoring a panel that can close

Begin with the fields a person sees. Put the **measured** frequency next to an editable **draft**. Add an explicit submission and a separate line for **what was submitted and what the host says about it**. Give the operator a way to tell which equipment each belongs to. Walk through a failed request before styling the success case.

| Authoring action | Choice to expose | Useful default division of work |
|---|---|---|
| Bind the measurement and create the editor | When to initialize, reset or discard a draft. Indicate later measurement changes alongside edits. | A control can own the draft. A measurement update alone has no edit authority. |
| Wire an explicit action to a supplied operation | Intended destination, quantity, eligibility, what gets copied and whether another request may start. | Scene supplies the target. A reusable control can capture a submitted copy and follow a receipt. Host validates and authorizes. |
| Show progress, result and missing feedback | Which replies exist, what they prove and whether the newest draft differs from the submitted one. | Use the host's actual distinctions. Keep acceptance separate from physical observation. |
| Place the panel in the work | Is closing a temporary absence, a draft discard or retirement? Is another view observing the same request? | The enclosing work decides which owner survives. The host determines what authorized evidence can be recovered. |

In the [panel comparison](../../experiments/behavior/cooperation/panel.test.mjs), A measures 30, submits 32.5 and receives acceptance. The operator edits to 35. Measurement reaches 32.5. The request still has only acceptance. Connectivity is lost, A closes and B receives a draft of 24. A's host record changes to rejected. Reopening A offline shows unknown feedback. When evidence returns it shows rejection of **32.5** and the actual measurement **32.5**. One close policy retains **35**, another discards it. Neither resubmits. If the host has lost the receipt, reconnecting cannot reconstruct the result. Regaining permission alone cannot supply it either.

A second comparison permuted four changes during absence in **24 orders**. With a retained session and a queryable receipt they all reopened with measurement 23, draft 27 and completed submission 25. Retiring that use and creating another A inherited none of its interaction history. The earlier [press test](behavior.md#from-a-press-to-external-feedback) still applies between activation and dispatch. These trials assume stable in-memory identities and a cooperative host. They cannot establish safe retry, concurrent-terminal exclusion or status persistence.

A local panel can be built by connecting these relationships. Package it as a component when its private layout, focus, edit and feedback policies must travel together. Expose a smaller reusable response when different layouts can supply the same public interaction. A library author can carry the hard cases and examples. A scene author should be able to choose retention and routing without implementing correlation. If no surviving owner or authorized host lookup exists, tell the author that the desired reopening behavior is unavailable.

## Editing a moving composition

Consider the station's east pump. Equipment evidence supplies the motion target. Acceleration and deceleration shape its illustrated rate. Integrating rate gives rotor travel. A known fault can interrupt that path and independently cause vibration and an indication. The parent places the assembly. Hover may change scale around a local pivot. A preview may shift it in screen coordinates. A shared selection can draw an outline here and open details elsewhere.

Calling these nine independent effects hides dependencies. Rate shaping consumes the target. Two separate writers of the final angle would need a different agreement. An outline might follow final geometry while a hit deliberately uses an earlier surface. An annotation provider needs no authority over selection. The [earlier five-transform trial](behavior-composition-review.md#five-authors-move-one-point) established that ordering can change geometry. The new question is which edits to the moving assembly can affect later work.

### A change one author can make alone

In the [live experiment](../../experiments/behavior/cooperation/live.test.mjs), the parent moves one screen unit per second. A separately timed rotor accelerates, encounters a fault, loses evidence and recovers. A local vibration adds a displacement. A new provider supplies another screen displacement through an existing public rule. At four times I chose between toggling pause, toggling suppression, replacing the provider and removing then reinstalling it. I removed the extra use at 5 s.

Across **256 histories and 25 observations each**, the vibration's age, contribution and status and the sampled rotor angle matched the unedited run. After removal the compared position matched too. This is a constructive example of local change under deliberately disjoint dependencies. The rotor is reconstructed from supplied observations. The test assumes independent time and no contention for processing capacity. It does not establish low maintenance cost in a large work.

A second sequence changed the revision of an offset. A local-frame replacement was refused, leaving the old use active. Carrying one second of age into a compatible screen offset gave a displacement of 4.5 at 1.5 s. An obsolete finish and removal could not retire the replacement. Restarting the next revision at 1.5 s gave zero displacement there. **Transferring elapsed time does not transfer permission to finish the new response.** Keeping elapsed time also differs from preserving current displacement, velocity or phase. A change in scale can cause a jump.

For an actual upgrade, first compare requirements, affected callers, timing, coordinate and authority assumptions. Then choose a fresh start, reconstruction from available evidence, a justified transfer, or adoption at a later boundary. Reject or postpone an incompatible attachment before retiring a still-needed supplier where possible. A live upgrade needs stronger evidence than loading a revised work in a fresh session. These experiments make no case for mandatory migration.

### When nothing appears to be happening

The same missing offset can mean different things tomorrow. The [timeline](../../experiments/behavior/cooperation/live.test.mjs) uses twice the provider's elapsed time as displacement, except for one failed calculation.

| Observation | Result in this trial | What the author needs to know |
|---|---|---|
| Hidden at 1 s | Local age 1, position 3, no paint | Is the use still advancing? Can it still receive input? |
| Suppressed at 2 s | Age 2, position 2. At 3 s it contributes 6 again. | Did the composition omit an advancing result? Does it still influence hits? |
| Paused from 3 to 4 s | Holds offset 6 as the parent moves to 4 | Which clock paused? Does the held value still contribute? |
| Observation unavailable at 5 s | Offset omitted. On recovery at 6 s it contributes 10. | What evidence is missing? Can time legitimately advance through the gap? |
| Provider fails at 7 s | This optional contribution drops out. It returns at 8 s. | Did the source fail or the calculation fail? Would a required cue need a conspicuous fallback? |
| Authority withdrawn at 8 s | A finish attempt is refused. At 9 s no contribution is admitted. | What can still run, contribute, publish or start? Who releases resources? |
| Completion, interruption or removal | Other runs show yielding on completion, a fault cutting motion short and removal detaching a use. | Does an end pose persist? Can earlier work return? Is a required consumer now unsupplied? |

Treat **progress, evidence, inclusion, visibility and permission** as separate questions when they matter. A paused response could still contribute while hidden. A suppressed provider might still be authorized to finish a different task. An interrupted activation can end while its owning use remains available for another. A missing requirement at adoption differs from a loss during execution. The table describes one trial's choices. No universal list of mutually exclusive lifecycle states follows.

[Web Animations](https://www.w3.org/TR/web-animations-1/) distinguishes holding an animation's time from combining effects on a property. This is useful precedent for two of the questions. It does not resolve DSJ's observation quality, input rights or request lifetime.

### Removing an effect can leave a decision behind

At 1 s a survey extension joins. It moves the display twice its local age. At 2 s the base center is 2 and the displayed center is 4. A simulated press at 4 lands inside the half-unit region only when the added movement participates in picking. The extension leaves at 2.25 s. At 5 s the compared pose, rotor angle and vibration match the run without it. The **selection still differs**.

A stable base hit surface avoids that selection in the comparison. It also lets a displayed target move away from its hit area. The choice should follow the interaction, including keyboard or assistive activation. [Pointer Events §4.1.4](https://www.w3.org/TR/pointerevents3/) describes boundary events caused by layout changes under a stationary pointer. The test uses a one-dimensional mathematical hit. Browser event delivery, capture, occlusion and delayed spatial picks need separate tests.

This gives a concrete diagnostic path for a nested work. Start at the unexpected details panel, find the shared selection and the activation that changed it, follow the press to the east pump occurrence, inspect the chosen hit surface at that time, then identify the parent's position and the now-removed survey revision. The current dependency graph has lost that edge. A tool should say when it lacks the old geometry, activation, access or provider evidence. Disabling the extension now answers a different question from replaying the press without it.

If selection itself changes geometry or eligibility, a later hover, focus change or gesture can feed the process back. The [prior hover counterexample](behavior-composition-review.md#two-limits-to-automatic-composition) alternated with a stationary pointer. Delaying that cycle by one frame can remove instantaneous recursion while preserving the oscillation. Review boundaries for sampling, capture, cancellation and replacement. A state change or a new owner can also change which requests are eligible. Recheck at the consequential step.

### A problem no pair can reveal

There are two spaces for independent badges. Each requires one for the first half-second of each period. A begins at 0 and repeats every 2 s. B begins at 1 and repeats every 3 s. C begins at 1 and repeats every 6 s. A occupies even starts and C odd starts. All three fit forever under these assumptions.

At 7 s upgrade C to a five-second period. Its output type, target and required space stay unchanged. Every pair still fits. There is no triple conflict at adoption.

| Meaning of the upgrade | First triple demand | Starts that coincide |
|---|---|---|
| Retain elapsed time from 1 s | 16 s | A at 16, B at 1 + 5 × 3, C at 1 + 3 × 5 |
| Restart at 7 s | 22 s | A at 22, B at 1 + 7 × 3, C at 7 + 3 × 5 |

The [finite check](../../experiments/behavior/cooperation/live.test.mjs) examines every half-second boundary through one complete 30 s repeating interval after the change. These intervals cover all changes in demand for this example. Real triggers need not repeat. Passing a brief preview offers weaker evidence.

Sorting the badges can identify a loser. It cannot supply a third space. Options include reserving another presentation, changing the timing promise with consent, publishing a joint summary that meets the task, or refusing the change. If the badges represent required information, silently dropping one breaks its promise. An optional decoration might explicitly permit omission. This is a limit on independent composition even with disjoint state and no direct property conflict.

### Maintaining a larger work

1. **Start locally.** Selecting a result should expose its current contributors, missing requirements, relevant stage and reasons for exclusion. Follow public links to the occurrence, chosen revisions, supplied arguments and intended owner. Show the private internals only where accessible.
2. **Expand where consequences travel.** For a proposed edit, find other users of the definition, shared state, potential and actual reads, decisions still open, resource limits, geometry used for input and outward actions. Group repeated instances by common rule and show exceptions. A dependency can arise through a shared resource even if neither provider reads the other.
3. **Review scenarios.** Compare the old and new work at matched evidence and meaningful times. Perturb delivery, availability, edits during activity and withdrawal. Compare decisions, suppressed alternatives, later interactions and dispatches alongside pictures. Designer, SDK, CLI and external agents need to locate the same changes and evidence gaps. An operator generally needs the current target, status and uncertainty.
4. **Admit an unforeseen use through a real capability.** An independent provider can join the published displacement rule without the drawing author knowing its name. If it needs a private pivot, exclusive drag, different frame or new authority, seek an adapter, a wrapper that owns its own interaction, a compatible interface revision or decline the combination. A wrapper may itself change clipping, focus or placement. Access to a drawing grants none of these extra rights.

Preserve the unaffected parts of a work and require a reason for any reset. When a dependency really changes, preserving the old history blindly can also be wrong. A replaced sensor, a new coordinate frame or a changed selection owner can make earlier evidence inapplicable. A clock, a data source or a host limitation shared by several uses can make them less independent than the drawing suggests. The cost of discovering those dependencies and explaining them at scale remains open.

## Eight approved Behavior directions

The owner formally approved all eight revised directions from [a18e202](https://github.com/clinkzzzzzzzz/dsj/commit/a18e20200fa9a1b3ff986a832d5bf7865e4a9045). The [decision record](../research-directions.md#phase-ii-behavior) closes this research topic. Compared with the [first two investigations](behavior.md#proposals-after-the-first-two-investigations), the final revision retained 2 and 5, amended 1, 3, 4, 6 and 7, and replaced the wording of 8. It withdrew the implication that scoped callbacks, coherent publication and a conflict check during notification suffice.

| Direction | Approved conclusion | Evidence and limits |
|---|---|---|
| 1 · Reusable behavior | Let authors build responses from simpler relationships, test them locally, replace a part and publish independently useful behavior with its own interface and revisions. | The pump can be built incrementally. A reusable behavior can have uses and activations without placement. A component supplies placement. Keep a simple binding direct. No mandatory Behavior object or editor follows. |
| 2 · Evidence for change | Distinguish current conditions, transitions and occurrences. Preserve the necessary grouping, multiplicity, ordering and time evidence. | The first eligible arrival matters in a race and can be incidental elsewhere. Avoid requiring one total order for all work. |
| 3 · History | Make what starts, continues and ends a history discoverable. Distinguish progress from participation, visibility, availability and permission where they can diverge. | The split pulse, paused offset and retained draft have different continuity needs. Avoid requiring a lifecycle declaration for each value. |
| 4 · Public composition | Publish how effects, state and interactions combine, including stages, frames, interruption and withdrawal. Check joint obligations across relevant histories and declare what happens when they cannot be met. | Delayed badge contention and geometry-dependent selection cross provider boundaries. Available descriptions may be insufficient to establish full compatibility. Expose uncertainty. |
| 5 · Operational target | Preserve the intended use and destination through activation, dispatch and feedback. Separate ending local interest from canceling an external operation. | A living session can outlast a panel. A new binding needs its own authority. Status recovery and execution guarantees depend on the host. |
| 6 · Review and diagnosis | Include relevant past causes, future consequences and reasons an eligible alternative lost, was excluded or remains unknown. | A coherent final selection can hide a lost proposal or retired hit surface. Scope recording to the promised task, evidence and permissions. |
| 7 · Reuse and change | Preserve or deliberately remap dependencies, timing, ownership and authority through extraction, local refactoring and upgrades. Review continuity and authority separately for live changes. | A harmless-looking split can restart a clock. Carrying age must not revive an old permission. A fresh load can suffice. |
| 8 · Consequential follow-ups | For each consequential choice identify its responsible scope, coherent evidence, eligible participants, what counts as an answer, when and how the choice closes, and when further work or outward effects are allowed. Explain supersession and bound runaway consequences across delays. | Stale-work checks cannot decide who was entitled to compete. Permit a sole writer, independent results, deliberate order, races or collective decisions as the task requires. Avoid a universal wait, queue or rollback promise. |

### Scope of approval

The approval covers creating and reusing a response independently of a drawing (1), preserving evidence, history and public obligations through composition and change (2–4, 7), and preserving and explaining consequential choices through feedback (5, 6, 8). Giving one control the decision and everyone else observation rights remains one possible way to satisfy direction 8.

The enduring idea is still an authored relationship that can become independently reusable. The new evidence adds a test for its public meaning. **Which changes to timing, collaborators or editing structure may change the outcome, and which should leave it alone?** A supplier can make that answer simple. A pulse can promise to follow one continuous fault. A control can promise to submit only on explicit activation. A more elaborate mechanism has to earn its cost.

**Remaining uncertainties** include the ordinary-author learning threshold, suitable control vocabulary, which promises can be checked automatically, cross-owner coordination, loss and recovery guarantees, migration, termination, memory and diagnostic costs. The [open questions](behavior-open-questions.md#questions-after-the-third-investigation) carry these forward into research on Designer, execution, host integration, rendering and scripts. No scheduling strategy, syntax, file layout, package boundary or general extension mechanism is selected.
