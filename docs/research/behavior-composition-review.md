# What travels with a behavior?

**Phase II · First follow-up for [PR #6](https://github.com/clinkzzzzzzzz/dsj/pull/6) · 24 December 2026 · [Eight revised directions approved](../research-directions.md#phase-ii-behavior)**

[Initial investigation](behavior.md) · [Try the experiments](../../experiments/behavior/review/README.md) · [Final investigation](behavior-authoring-and-cooperation.md) · [Open questions](behavior-open-questions.md)

[Domain boundary](#what-an-author-can-own) · [Extract and publish](#from-one-pump-to-another-project) · [Composition](#five-authors-move-one-point) · [Nested selection](#how-east-overwrote-west) · [Implications](#what-the-product-needs-to-preserve)

**Subsequent investigation · 25 December.** [Who gets to decide what happens next?](behavior-authoring-and-cooperation.md) extends the authoring and composition trials. The competing proposal result below holds during synchronous notification. [Delayed proposals](behavior-authoring-and-cooperation.md#one-selection-two-authorized-replies) can instead select different targets without a diagnostic. The [approved revision of direction 8](behavior-authoring-and-cooperation.md#eight-approved-behavior-directions) accounts for this correction.

## What changed

**I would give independently authored behavior a distinct place in the domain.** An author should be able to select a response, give it an interface, publish it, use it inside another response and replace it separately from the drawing. The first report [left naming optional](behavior.md#a-smaller-common-understanding) without establishing what identity and promises had to survive those operations. A simple binding still suffices to color a tank. No universal object, new base type or particular declaration form follows.

**I also withdraw the implication that the original annotation example was sufficient evidence of independent composition.** The reviewer's nested selection produced west's manual with east's label. The result depended on which provider was registered first. I reproduced it on [the submitted commit](https://github.com/clinkzzzzzzzz/dsj/blob/a5343cb9045597a9f475cae0e52b53fb877e5531/experiments/behavior/events.test.mjs#L47-L73). The fixture protected individual replies while leaving a partly processed selection free to start more work. Even a corrected final picture can hide differences in which providers ran and what they saw.

The [Product Vision](../product-vision.md) and the owner-approved component and values directions still fit. What follows distinguishes observations, examples and proposals. The [historical table](behavior.md#proposals-after-the-first-two-investigations) records the proposals from the first two rounds. The owner approved the subsequent revisions in [a18e202](https://github.com/clinkzzzzzzzz/dsj/commit/a18e20200fa9a1b3ff986a832d5bf7865e4a9045).

## What an author can own

Start with an editing request. **Keep the pump, replace how Find draws attention to it, and use the old response on the new valve.** Replacing the component risks changing its ports, geometry and interactions. Copying today's intensity loses the next Find. Copying the event handler can retain a reference to the old pump. A useful unit of reuse is the promise *on each activation, show a decaying emphasis with this timing and interruption rule*. The caller can choose the event and the visual result.

In conversation, “the tank's behavior” can describe everything it does. For authoring, I recommend a narrower distinction where an independent edit is meaningful.

| What the author refers to | Identity that matters | Example |
|---|---|---|
| A local response | The relationship in its owning work. No public name required. | Fade this ring on Find. |
| A reusable behavior | A definition with a public promise, requirements and a chosen revision. | Locate consumes activations and produces an intensity. It can be published without a drawing. |
| A use of that behavior | Who uses which definition, how it is supplied, what it may affect and who owns any history. | Use Locate twice with separate Find histories, or let one use feed two displays. |
| A particular activation | The event and, if needed, the response it began in this live use. | The second Find supersedes the first fade. A delayed end of the first must leave the second alone. |

These distinctions can be recovered from context. A static literal needs none of this machinery. A current-value mapping can be reusable and stateless. Reading the intensity property neither starts a new fade nor authorizes an edit of its start time. A trigger can cause work even if the intensity remains 1.

### The boundary with Component

Apply the [owner's placement test](component-composition.md#which-definitions-are-components). Can the author place this definition in a parent frame and sibling order? A pump, a reusable ring or a hit region qualifies. Locate has no position. It can be tested with a simulated event and clock, used inside another behavior or owned once by a station and read by its pump and overview. A definition in a library has no running clock. A live use needs an owner and whatever inputs its promise requires. Neither the owner nor the target has to be a shape.

A drag response might require a hit surface, a coordinate conversion and permission to propose a move. Those requirements constrain where it can be used. A reusable control that supplies that surface, private drawing, focus policy and draft together is often better published as a component. Separating the drag from it earns its cost only if another drawing can supply the contract. A visual author should still be able to find the drag by selecting the control.

| Alternative | Where it works well | What the Find edit exposes |
|---|---|---|
| Copy a preset or inline the rules | Independent one-off variants. No library dependency. | A later correction has no discoverable adopters unless tools preserve a link. |
| Always package the drawing and response together | A control whose hit area, feedback and state must evolve together. | A valve needs a different visual target. Wrapping every target introduces questions about layout, focus, clipping and life after removal. |
| Attach a named response to a compatible target | A constrained drag or a local animation. The receiving shape is easy to find. | Which attachment owns the shared start when a second target joins and the first leaves? |
| Share an ordinary definition and distinguish how it is used | A stateless mapping, stateful response, coordinated sequence or adapter to a target. | Needs discoverable inputs, effects, dependencies and ownership, even if the implementation specializes them. |

I favor the last alternative with direct attachment as an authoring convenience. A general definition mechanism can deliver it. A distinct language construct would earn its cost if it materially improved discovery, checking or editing. A nonspatial “component” would still need to distinguish placement from use. The examples provide no reason to reopen the accepted definition of Component.

[WPF's Behavior implementation](https://github.com/microsoft/XamlBehaviorsWpf/blob/main/src/Microsoft.Xaml.Behaviors/Behavior.cs#L118-L142) illustrates one attachment per instance. [React's custom Hooks](https://react.dev/learn/reusing-logic-with-custom-hooks) illustrate shared logic with independent state at different uses. Neither pattern alone tells a library consumer how to join an already running response. These are precedents, with no framework comparison implied.

## From one pump to another project

[Open the offline exercise from a checkout](../../experiments/behavior/review/README.md#try-the-authoring-exercise) · [Browser checks](../../experiments/behavior/review/authoring.mjs) · [Trace comparisons](../../experiments/behavior/review/extraction.test.mjs)

![A pump halo at 75 percent and a valve underline at 25 percent, using the same extracted response with different events. The editable text contains the fade but neither drawing.](../../experiments/behavior/review/authoring.png)

**What we actually tried.** In Chromium an author can remove and create a local fade on P-101. Find arrives from the equipment list. The pump displays the resulting intensity on its halo. Every Find starts a two-second linear fade from full intensity. A time slider replays sample events. The exercise is specific to this response. The controls and JSON illustrate editing operations, with no proposal for saved DSJ syntax.

1. **Extract.** Move duration, repeat rule and curve into a named revision. State the need for an event, elapsed seconds and a supported fade calculation. Return intensity. Keep the list route and halo in the caller. Immediately put a use of the new definition where the local response was. Undo restores the local form.
2. **Distribute.** Save the response text. It contains neither pump identity, graphic, current intensity nor current activation. The receiving environment must understand the fade. Transferring this small definition works because both contexts already provide that capability.
3. **Adopt.** The browser test opens a fresh context, removes its sample pump response, pastes the actual download and applies it to XV-04. A map's Locate event and the valve's underline supply the other side of the agreement. The valve author needs to know what starts the response and how to interpret its output, with no need for the pump's hierarchy or equipment list.
4. **Customize.** Give the valve a three-second duration. The pump and the shared text stay unchanged. Restore omission to use the definition's default again. A text-only power of 2 survives visual duration edits and restoring the default. At 1.5 s after one event, a two-second linear fade gives 25%, the squared curve gives 6.25%, and the squared curve with a three-second duration gives 25%. Matching one sample can conceal two different edits.
5. **Evolve.** Revise the repeat rule and adopt it only on the valve. Keep the pump on its selected revision. Unsupported fade requirements leave the previous use intact with a diagnostic. The editor retains the attempted text for repair.

The prototype uses a fixed pair of drawings, one local rule shape, one built-in calculation and private copies of adopted content. It replays from the start. It has no general capture analysis, package resolver, lossless source editor or live state migration. The fresh context has the same lab code. This is a check of separation within a compatible environment. It is no test of learnability or independent implementations.

### A release can change meaning without changing its interface

The [finite comparison](../../experiments/behavior/review/extraction.test.mjs) chooses any subset of event times 0, 1, 2 and 3 s. At eleven half-second samples through 5 s, the local rule, extracted use and valve use matched a separate calculation from the most recent event in **all 176 observations**. Supplying the same events here isolates the extraction from the different routes.

A second revision ignores events while active. An event exactly at the end starts a new fade. The interface and final sample agree on every run. **Eight of 16 histories and 30 of 176 samples differ.** With starts at 0 and 1 s, at 1.5 s the first revision gives 75% and the second 25%. A single-activation example would never expose the change.

An explicit two-second override and an omitted duration also agree until a new revision changes the default to three seconds. At 1.5 s the upgraded uses then give 25% and 50%. The distinction between *inherit* and *fix at today's value* from [component forwarding](component-composition.md#two-identical-pictures-two-different-upgrades) survives extraction.

**Recommendation for libraries.** Publish how to use the response, its timing and interruption guarantees, failure treatment, necessary permissions, required resources and compatible dependencies. Include small traces with expected outcomes for the cases that distinguish the promise. Keep the selected revision with the work. Show affected uses, preserved overrides, new requirements and changed outcomes before adopting a replacement. An independent copy is useful when the adopter wants to own future changes. Label that break in the update path. A compatible update to the saved work and migration of a running history deserve separate decisions.

### Where extraction changes the answer

A real response may also read the enclosing panel's clock, a private anchor, a theme, a shared selection or the closing event. Crossing the new boundary requires a decision for every captured relationship.

| What the original rule used | Extraction choices |
|---|---|
| A private helper or another reusable behavior | Carry the private helper if permitted or keep a declared dependency on the selected revision. Preserve how many stateful uses there are. |
| A site event, current reading or time basis | Accept it from the caller with its evidence requirements. Do not replace an occurrence with a Boolean selection or substitute wall time for a pausable clock. |
| A ring, transform, local state change or request route | Return a result, require a compatible public target or publish a permitted intent. Keep application-specific wiring and authority with the caller. |
| A private condition that cannot be supplied, such as the containing panel closing | Keep the response local, expose a deliberate input or extract the complete control. Diagnose the lost dependency before committing. |

The fixture rejects an added dependency on `pump.panelClosed`. It recognizes only its known fields. Detecting free references in a general work would also require inspecting outgoing uses, implicit context and authority, including references through other definitions. An opaque script may only be portable with its original owner or a stronger provider contract. Editing tools should preserve unresolved content and identify what blocks the extraction.

### A behavior inside another behavior

A station author now combines transition detection with Locate. Which event should restart the fade? Compare two readings of “flash on trip for the selected pump.”

```text
A   supplied trip → detect entry into trip → pass if selected → Locate
B   supplied trip and selection → detect entry into their conjunction → Locate
```

Start with a pump already reporting trip, no highlight and no selection. Select it while trip remains true. A stays dark. B flashes. A answers “did the pump enter trip while selected?” B answers “did this view enter the condition where a selected pump is in trip?” Either may be wanted. Neither changes the plant alarm lifecycle.

For four adjacent known Boolean pairs, taking the first as a baseline, the [composition test](../../experiments/behavior/review/extraction.test.mjs) found a visible difference on **47 of 256 histories**. The same source names, output kind and child response survive. Moving the guard changed which history the detector kept. A missing observation should be handled explicitly. This trial has no gaps and cannot identify an onset during a gap.

This is a reason to preserve **where** the condition acts during extraction. Watching all pumps and filtering their results differs from starting to watch one pump when it becomes selected. Likewise, a newly opened overview can read the remainder of an existing fade if it joins that use. A fresh use receiving future events only starts dark. Sharing the name or even the event source cannot specify that choice.

## Five authors move one point

The [earlier property work](property-composition-review.md#2-where-independent-behaviors-meet) showed that a vendor badge can coexist with a trip outline. Try a harder case. Five independent terms determine the **same** displayed position. The caller wants equipment rotation about the hub, hover magnification, vibration along the station's x axis, an optional vendor correction in station coordinates and movement by the containing scene.

In the [point experiment](../../experiments/behavior/review/pump.test.mjs), the rotor tip starts eight drawing units from its hub. Read each line as a contribution to the same result.

```text
tip relative to hub                  (8, 0)
drive turns a quarter turn           (0, 8)
hover scales about the hub by 1.5    (0, 12)
fault displacement in parent axes    (4, 12)
vendor compensation in parent axes   (4, 10)
scene places hub at (100, 40)        (104, 50)
```

**Measured.** Applying transforms in registration order gave **46 distinct points** across 120 orders. Twelve gave (104, 50). With the above rule, every one of **326** arrangements across all 32 subsets matched an independent calculation in final coordinates. The counts describe a single point with exact quarter turns, uniform scale, fixed origin and a translating parent. They establish no general ordering for transforms.

The rule leaves room for an unknown supplier. The two offsets can trade places or a third authorized offset can join them. They are additive in one frame. If vibration were meant to grow with hover, it would belong before scale. A bearing adjustment in rotor coordinates would rotate with the shaft. A screen-fixed label on a rotating station would require another conversion. A single priority number cannot specify those meanings.

[CSS transforms](https://www.w3.org/TR/css-transforms-1/) provide an ordered composition of coordinate systems. [Web Animations](https://www.w3.org/TR/web-animations-1/) combines effects with preceding values. A DSJ work could use nested groups, explicit formulas, ordered contributions or specialized preparation. The question for a library consumer is which stage they read, which operations are allowed there and who settles the result. A wrapper can add an effect to the complete placement. It cannot implicitly rotate one private blade.

### Remove the intervention, keep the movement

Pin the sample tip at (200, 80) in a temporary preview. Underneath, the shaft turns another quarter, the hub moves ten units right and a replacement vendor term contributes +3 vertically. Removing the preview reveals **(102, 43)**. Withdrawing the vendor leaves **(102, 40)**. Saving the pinned point, restoring yesterday's base or freezing all participants when masked would each change the answer. The example samples specified poses. It does not simulate the mechanics of a rotating shaft.

| Situation | What independence can reasonably promise |
|---|---|
| Add, configure or replace a compatible offset | Keep every other term and its history. Recompute dependents. Reject a duplicate identity and a competing exclusive rotation. A declared position in a composition is separate from permission to occupy it. |
| A contributing response fails or lacks a required capability | Distinguish a missing dependency before activation, an unavailable input, a failed calculation and deliberate inactivity. Apply the declared local fallback or expose that the result is incomplete. Preserve unrelated results. |
| A preview masks a result or an animation is interrupted | State whether time continues, and which prior work or completion loses authority. Show the hidden results, the visible replacement and the predicted result of removing it. |
| A response finishes or a provider disappears | Holding an end pose, yielding to the current base and ending a use are distinct. A remaining reader that requires the withdrawn output needs a new supplier, a documented fallback or a diagnostic. |
| One effect reads another | Preserve whether it reads a base, an earlier stage, a final result or prior state. Check for new instantaneous cycles and altered frame assumptions after a change. |

For an explanation, select the affected point and expose the calculation above alongside the masking preview and revision of each contributor. A tool can suppress one term in an isolated replay and compare outcomes. The resulting difference depends on the other terms, so it cannot always assign each author a fixed share of the displacement. Independence means another author can change their part without editing someone else's rules or silently resetting unrelated histories. It cannot promise unchanged outputs to a consumer of the changed result.

### Two limits to automatic composition

**One output cannot always meet both specifications.** A selection author asks for glow of at least 0.8. A supplied trip indication calls for a pulse from 0.2 to 1. Taking the maximum yields 0.8 to 1 while selected. No ordering can make the trough both 0.2 and at least 0.8. Renegotiate the presentation, give the cues separate channels or flag an unresolved conflict. In the trial an unavailable pulse calculation leaves a steady indication for a known trip. Loss of trip status itself would be a different case. Separate logical cues still need visibility and legibility tests.

**The result can change what triggered it.** A marker covers x from 0 to 10. Hover moves it four units right. With a stationary pointer at 1, repeatedly testing the displayed marker yields enter, leave, enter, leave. At 12, either hovered or unhovered can persist depending on the previous state. A fixed hit region removes both effects in the [arithmetic check](../../experiments/behavior/review/pump.test.mjs), at the cost of a possible mismatch with the artwork. A drag may instead claim input through release or cancellation. The author needs to know what is picked and when. Even a property graph with no instantaneous cycle can feed an interaction back through the rendered geometry.

## How east overwrote west

The [review case](../../experiments/behavior/review/reactions.test.mjs) calls `select('west')` synchronously from the manual provider while east is being processed. Both orders passed through the same public operations. The [original function](../../experiments/behavior/review/before.mjs) is preserved as a failing comparison.

| Registration | Final selection | Manual | Label |
|---|---|---|---|
| manual then label | west | manual west | **label east** |
| label then manual | west | manual west | label west |

With manual first, the sequence is precise.

1. East sets the selection and starts manual run 1. The label has not started.
2. The nested call selects west. It starts manual run 2 and label run 1. Both publish west.
3. The east manual finishes. Its run 1 completion correctly loses to run 2.
4. The **old east iteration resumes**. It starts label run 2. The label check treats that work as newer because it began later. The selection still says west.

This is neither an out-of-order network reply nor a simultaneous measurement. A single synchronous call stack is sufficient. The check answered “is this the latest invocation of this provider?” It also needed to answer “is the selection that authorized this invocation still entitled to start it?” Capturing the original list of readers alone would still give east the same stale work to resume.

### Is a queue enough?

Start at north, then select east with one immediate redirect to west. Add two observers, pin and count, for four registrations in all 24 orders. In this task every observer is promised both inspections. A read during notification can see the current selection with pending entries. It must never present a previous result as current. Count each registration order once per column.

| [Trial](../../experiments/behavior/review/reactions.test.mjs) | Ends with a wrong result | Skips an east delivery | An east callback can still read a north annotation |
|---|---:|---:|---:|
| Original nested calls | 18 | 0 | 24 |
| Interrupt older work and reject old completions | 0 | 18 | 24 |
| Queue the redirect around the original function | 0 | 0 | 24 |
| Invalidate the group, stage replies and decide the follow-up together | 0 | 0 | 0 |

The first row fails whenever manual has someone after it. Interruption fixes the final state by skipping those observers. That can be legitimate for a replaceable preview, but a counter promised every event loses information. Queuing the next selection delivers every event. The first provider can still read a sibling's north annotation while the selection says east. Conversely, replacing every affected annotation with “loading” up front can fix that read independently of how redirects are scheduled. The table tests these specific combinations. It does not rank entire execution models.

[Redux's store documentation](https://redux.js.org/api/store) explicitly allows listeners to miss intermediate states during nested dispatch and specifies when membership is sampled. [SCXML](https://www.w3.org/TR/scxml/) instead finishes related internal steps before another external event and admits nonterminating sequences of internal steps. Those contracts solve different tasks. DSJ needs to distinguish an interest in current selection from a promise to observe every activation. Same-thread delivery, deferred delivery and stable registration order alone establish neither guarantee.

### One candidate for this inspection panel

The [revised example](../../experiments/behavior/review/inspection.mjs) is deliberately local. The [original tests](../../experiments/behavior/events.test.mjs) exercise it too. Its assumptions are trusted callbacks, one selection owner, one possible next selection and distinct annotation names.

- **Begin a selection.** Identify its participating uses. Invalidate earlier lookups together, even on a repeat of the same name. Publish the selected identity and pending entries together. Alternatively a product could keep an old, clearly identified complete result until a replacement is ready.
- **Notify.** Synchronous reads see the pending group. Stage immediate replies so a later observer cannot depend on an earlier observer happening to finish first. Accept later results only for the matching selection and provider use, once. A new provider joins on the next selection. Removal withdraws its rights immediately. A thrown error fails that contribution.
- **Decide what follows.** A nested selection proposes a next action. Discard proposals from withdrawn or failed providers. Complete this group's immediate results. Admit one eligible proposal. Diagnose competing proposals, leaving the current selection intact. A deliberate owner policy could instead combine, order or refuse them. Callers need to know whether returning from a request means proposed or already effective.
- **Bound failure.** A test alternates east and west indefinitely. After four steps the chosen test limit stops the chain, reports the pending target and permits an unrelated later selection. The limit can also truncate a legitimate chain. It neither proves termination nor catches cycles spanning asynchronous tasks, multiple owners or frames.

In the synchronous competing case, manual proposes west while label proposes north. A queue by itself ends at north or west according to registration order. The revised example reports both contenders and keeps east in either order. This refusal is appropriate for an exclusive decision with no tie rule. It would be wrong for two independent notifications that were both promised delivery.

The synchronous proposal is contingent on finishing the callback successfully. A provider can still call out before it fails. A [recorder](../../experiments/behavior/review/reactions.test.mjs) retained “open west” after the corresponding internal proposal was dropped. Keep computations and proposals separate from authorized outward effects. Check eligibility at dispatch. Never promise that abandoning a visual update rolls back an external call.

### A stale cause can initiate fresh work

In a [separate delayed callback](../../experiments/behavior/review/reactions.test.mjs), an east lookup wants to redirect to south. West is selected before the callback runs. An unrestricted selection call successfully starts south. All current annotations now agree with south. Even the final consistency test passes. Rejecting the late east result cannot repair the unintended selection.

Giving the lookup a way to propose a selection **only while that lookup is current** leaves west intact. Without supersession the same proposal reaches south. The trial contrasts a trusted owner entry with a narrower permission. It has no sandbox. A provider holding both can bypass the restriction.

**Recommendation.** Preserve the responsible cause through any consequential follow-up. Distinguish observing, returning a result, proposing a change and deciding it. State which reads are coherent, whose membership counts, what repeated events mean, what revokes further work and when effects may escape. Keep a trace of accepted, rejected and superseded actions where required. These obligations apply across components and scripts. The example selects no queue, transaction mechanism, global evaluation order or general conflict policy.

## What the product needs to preserve

| Participant | What a useful review should reveal |
|---|---|
| Component and behavior authors | Preview a response with simulated events, clock and target capabilities. Show what it captures before extraction. Distinguish replacing the response, changing one use, sharing one live result and editing all callers. |
| Scene authors and operators | Identify the contributing rules, their scopes and why one is pending, hidden, failed or denied. The operator should see a coherent selected target and the status of its details without having to reconstruct provider order. |
| Designer and text authors | A direct edit of duration should preserve a custom curve and event route. Show which occurrence and revision the edit affects. A specialist effect can need a custom editor while still exposing its requirements and a public explanation. |
| SDK, CLI and external agents | Resolve dependencies through callers. Compare revision promises, who may act, event histories, visible results and outward intents. Include negative cases such as selecting an already active pump, a redirect during notification and a provider disappearing during a lookup. |
| Runtime, host and rendering providers | Preserve these observable distinctions through preparation, batching, replacement and cancellation. Expose missing capabilities before activation where possible. Keep live state and external authority separate from the published response. |

An explanation of the wrong label should be able to say *east started manual, manual proposed west, west invalidated east, then an east label tried to start*. An explanation of the wrong redirect needs the originating lookup, its retirement and the authority used to start south. A list of current property values supplies neither answer. Recording everything indefinitely would go beyond the evidence and the product's responsibilities.

### Scope of the first follow-up

This investigation [strengthened 1 and 4 and added 7 and 8](behavior.md#proposals-after-the-first-two-investigations), retaining the earlier proposals on time, history, operational targets and inspection, including their limits. The follow-up supplies a reason to support behavior as independently authored content, to preserve its meaning during extraction and upgrades, and to specify how responses can cause further responses. It gives no reason to make every behavior placeable, make every rule public or turn every computed property into a stateful use.

The hardest remaining tests involve actual authors, a third-party library with transitive dependencies, mixed permissions, and coordination between multiple independent owners. The [remaining questions](behavior-open-questions.md) include failure cases the single-owner experiment cannot resolve. None of the probes evaluates production performance, provider isolation or a live industrial system.
