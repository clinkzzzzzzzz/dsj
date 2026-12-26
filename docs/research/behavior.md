# Behavior in industrial graphics

**Phase II · Initial behavior investigation · 24 December 2026 · [Eight revised directions approved](../research-directions.md#phase-ii-behavior)**

**Research complete.** The owner approved all eight directions from [a18e202](https://github.com/clinkzzzzzzzz/dsj/commit/a18e20200fa9a1b3ff986a832d5bf7865e4a9045). The [final investigation](behavior-authoring-and-cooperation.md#eight-approved-behavior-directions) records how the conclusions changed after testing delayed competition, creation from an empty rule list and changes during execution.

**First follow-up.** [What travels with a behavior?](behavior-composition-review.md) tests independent publication, overlapping effects and nested selection. It corrects a limitation of the annotation experiment. The [historical table](#proposals-after-the-first-two-investigations) preserves the conclusions reached at that point.

[Product Vision](../product-vision.md) · [Accepted directions](../research-directions.md) · [Reproduce the experiments](../../experiments/behavior/README.md) · [Open questions](behavior-open-questions.md)

[Inspection belt](#the-mark-that-came-back) · [Alternatives](#how-much-model-do-we-need) · [Authoring](#from-a-drawing-to-a-reusable-response) · [Composition](#a-second-author-arrives) · [Time and events](#when-does-a-change-count) · [Lifetime](#which-history-survives) · [Operations](#from-a-press-to-external-feedback) · [Verification](#what-can-we-explain-and-verify)

## The decision in brief

A pump slows its illustrative rotation during a trip. At three seconds the trip has cleared. Two versions now read the **same speed** and show the **same rate**, yet the blades are **94.5° apart**. A reviewer inspecting only the current expression inputs could miss the entire consequence of the edit.

**Use behavior to describe what a graphic does as its inputs, time and interactions change.** An author who colors a tank from its level has given it behavior. The existing binding can express all of it. After [testing extraction and reuse](behavior-composition-review.md#from-one-pump-to-another-project), I also recommend supporting behavior as a distinct role for an independently identifiable definition. A response can have a public promise, revision and uses separate from any drawing. This leaves the language form open and imposes no universal Behavior object.

**The useful test is what can be forgotten.** After two histories that look alike now, try the same next input. Could the picture, a hit, an explanation promised to an author or a request to a host differ? If so, preserve the distinction somewhere, obtain it from a capable supplier or narrow the promise explicitly. Sometimes a single accumulated number suffices. Sometimes even the current picture and that number together lose information. A finite replay can disprove equivalence. Agreement on one trace cannot prove it.

### What is already settled

- The [vision](../product-vision.md#1-product-commitments) commits to device-free creation, equally important text and visual authoring, a small declarative language for dynamic graphics and a separate, permissioned scripting path. The host and external systems retain operational authority.
- [Phase I and component composition](../research-directions.md) give us the authored Document, shared declaration and publication semantics, placeable components, explicit public capabilities and independent histories unless sharing is intentional. A scene is an entry role.
- [The nine values directions](../research-directions.md#phase-ii-values-properties-bindings-and-dependencies) cover common inspection, separate permissions, simple supply and public composition, one-way bindings, dependency distinctions, observation evidence, quantities and precision, reversible edits and verification across callers.

I found **no conflict** with these decisions. The [component study](component-composition.md#which-identities-matter) traced a placement through nested uses. The [values study](values-properties-bindings-dependencies.md#dependencies-without-choosing-an-evaluator) traced possible and actual reads. This report investigates [what #5 left open](values-open-questions.md#behavior) when an earlier read, event or intervention still matters.

### How I tested the idea

Keep the intended task fixed and vary one assumption at a time. Can the same result be obtained with different arrangements of state? Can a second author change just their part? What disappears if delivery, painting or callbacks are combined? Can an incorrect result be detected even when current values agree? Compare these outcomes before deciding which vocabulary an author needs.

The [experiments](../../experiments/behavior/README.md) combine an earlier reader and two-station replay, new hand-built simulations, finite enumerations and real browser input. The examples assume invented display requirements, trusted fixture code and simulated sources. No operators were observed. The external systems cited below are documented precedents, without a comparative implementation or product endorsement.

## The mark that came back

Imagine inspecting film on a reversible belt. A camera reports spots at the inlet. The strip view shows positions from 0 through 4. A detail view should let an operator select either of two spots at the same coordinate.

A spot **a** arrives at 0 s, **b** at 1 s and **c** and **d** at 2 s. The last two have identical payloads and distinct identities. The belt advances two drawing units each second, then reverses after 3 s. Settle each interval before placing new spots. The diagram separates coincident identities vertically.

![At two seconds four spots are visible. At three seconds a leaves the window. At four seconds only the version retaining hidden positions shows all four again.](../../experiments/behavior/belt.svg)

At 3 s both pictures agree. At 4 s spot **a** should return from position 6 to 4. Dropping its drawing was harmless. Dropping its last recoverable position also removed a selection target.

**Two working interpretations.** Ask an archive for the intervals since each spot arrived and sum those intervals at inspection time. Or maintain shared signed travel and remember its value at each arrival. Current travel minus that origin gives the position. The first supports seeking with no retained animation state in the view. The second can consume increments as they arrive. It requires no archive, but a late reader will need the origins too.

In the [belt experiment](../../experiments/behavior/belt.test.mjs), the two methods agreed on visible identities, positions and unlocatable spots at all six boundaries of **1,024** five-interval paths. Treating exit as deletion lost a later visible spot on **273** paths. Each interval was −2, 0, +2 or unknown. These counts describe the constructed space. They say nothing about plant frequencies.

Even keeping total travel can be insufficient. Travel by `2, 0, 0` or `0, 2, 0`. Both runs finish at 2, stopped, with the same arrival times and payloads. Spot **b** ends at 0 in one and 2 in the other. A decorative repeating texture might need only travel modulo its pitch. A selected spot needs its own history or an authoritative position.

**Limit of the illustration.** The fixture knows exact increments and correlates arrivals with interval boundaries. An unknown interval makes all earlier positions unknown, even after movement reports resume. Later spots can start relative to the inlet again. Integrating a sampled speed in a real installation cannot establish the physical location of a defect. For that task, require plant-supplied positions or a suitable tracking service. A host could supply the entire current set, reducing the DSJ behavior to a straightforward mapping and local selection.

Unbounded retention is also a poor promise. A one-way process with guaranteed exit permits retirement. Reversal may require a supplied removal event, a known return bound, a replay service or a stated limit with incomplete coverage shown. The test establishes none of those limits.

## How much model do we need?

Consider a request to show moving spots, select one and show its latest inspection detail. The following alternatives can all produce the intended picture given suitable inputs. They put the burden in different places.

| Starting point | How it handles the task | Where the cost appears |
|---|---|---|
| Bind the picture to a supplied present state | A tracking service publishes spots and the selected detail. Properties and expressions can describe every visual result. | Excellent when the service already owns the facts. Asking it to own individual hover, reveal and interruption histories couples it to each display and complicates offline reuse. |
| Attach responses directly to targets | On arrival add a marker. Animate its position. On activation open a detail panel. | Easy to discover on a drawing. Where does a second view get old markers? Which handler may replace an open panel? Shared behavior can outlive any one target. |
| Compose streams and time functions | Combine travel with arrivals, accumulate origins, switch the detail source on selection, sample at display time. | Good for continuous inputs, filtering and replay. Subscription start, missed events, ordering, buffering and sharing determine the visible result. These choices can be hard to find in a local inspector. |
| Give the inspection an explicit controller | Name the selection, loading, ready and unavailable states. Agree which events can move between them. Supply results to both views. | Strong for competing responses and cancellation. Encoding every combination of unrelated conditions in one controller makes small additions intrusive. Continuous motion still needs a time relation. |
| Author a timeline | Key the panel reveal and synchronize labels, highlights and camera. A marker follows travel as its progress input. | Excellent for choreography. A playhead alone cannot decide whether crossing a cue twice should send an intent, or which request a reply describes. |

[Qt Quick Behavior](https://doc.qt.io/qt-6/qml-qtquick-behavior.html) gives a property one default animation and lets a matching transition supersede it. [ReactiveX](https://reactivex.io/documentation/operators/combinelatest.html) distinguishes recomputing on either input from sampling companions on one trigger. [SCXML](https://www.w3.org/TR/scxml/) gives states and concurrent transitions explicit event semantics. Each makes a different decision easy to express. None determines who tracks a spot across a gap.

### A smaller common understanding

Separate **how the author finds a rule** from **what executing it means**. A canvas action, a textual expression, a reusable definition and a state diagram could expose the same relationship. A script could implement several. Ask only the questions relevant to the use.

| Author's intent | What must be understood | What can stay simple |
|---|---|---|
| Show level divided by capacity | Read two values. The expression computes the fraction and a binding supplies it to the named property. | No clock, retained history or start action. |
| Pulse while a supplied indication is active | A function of current status, a shared clock, period and origin can suffice. | No private timer per mark. “Begin bright on each activation” adds an onset to remember. |
| Turn blades with varying speed | Specify the display mapping and what interval each rate covers. The angle can depend on past rates, gaps and resets. | The binding to the resulting angle is still one-way. |
| Show detail on every activation | Distinguish an occurrence from a held selection or a change of that selection. Define the permitted response. | A simple open action may already be enough. A local draft or interrupted load has an owner and a lifetime. |
| Submit a setting | Capture the intended destination and value, emit a permitted request once for that action and display correlated feedback. | No writable measurement or operational workflow follows. |

The same value can be a configuration, a current observation or the result of a long history. The property inspector should lead to the applicable rule in each case. Animation describes how a result varies over time. Interaction describes a response involving the user. Script describes how logic is provided. These overlap. They would make a poor list of mutually exclusive kinds.

**Recommendation.** Make a response independently nameable, inspectable and reusable when someone must configure, replace, share or diagnose it as a unit. Use the existing definition semantics. A named response needs no placement. A separate hit region with its own frame can be a component. Whether authors benefit from a dedicated declaration, a library of typed operations or a more general controller remains open.

## From a drawing to a reusable response

An author draws the discharge path, chooses moving bands, selects **Flow**, and tries forward, zero, reverse and missing samples. A preview exposes the direction, display speed and what happens at loss. A material author may already have chosen the pitch, clock, missing-data treatment and behavior on reshaping. Ordinary use can inherit those decisions. Show them on inspection and when a proposed replacement would change them.

| Task | Visual entry | Meaning the text and tools must retain |
|---|---|---|
| Make the tank follow level | Connect level, preview a threshold and adjust the scale. | The level source, comparison, unit conversion and display mapping remain distinct. Loss of the limit leaves level usable. |
| Reuse a reveal | Choose a group, an activation and a duration. Drag the end pose. | Record the target, allowed trigger, pose, timing and interruption choice. Keep the live playhead out of the saved pose. |
| Coordinate two parts | Select the two strips and choose one travel source. Reset the detail ruler. | Identify the shared travel and the local zero separately. Copying a strip should show whether the link is retained. |
| Expose inspection | On the housing, choose to open the local panel or forward an inspection intent. | Preserve the event, destination, originating use and authority. An outer author can route an exposed event without opening the housing. |
| Change one placement | In east, edit a published argument. Show other affected uses before a definition edit. | Preserve omissions, caller overrides, private boundaries and intended source associations. A fork takes on future maintenance. |

These are proposed interactions, without evidence of learnability. For routine tasks, try a direct edit with immediate preview and undo. Reveal more choices when a second contribution, explicit sharing, ambiguous target or operation makes them consequential. A reversible handle can set a known parameter while motion is paused in preview. If dragging a moving spot could retime the belt, change its inlet or detach the marker, show those choices where allowed. Dragging a measured defect cannot relocate it in the plant.

A text author should be able to package the same relationship, use an expression for a mapping and expose only a small set of controls. A visual author needs access to that expression, callers and diagnostics even if no specialized form exists. Keep unfamiliar valid content intact. Expose an unavailable extension, its requirements and a source location. Replacing the rule with its displayed value must be deliberate.

### Extract a response without copying the drawing

A station author wants **Find** in an equipment list to highlight the corresponding pump briefly. Start with one local rule. Give the ring full intensity on Find and fade it to zero over two seconds. A second Find starts again at full intensity. Selecting the same row twice must still work.

To reuse it, select that response and inspect what it captured. Publish the Find event and duration as inputs. Keep the latest start time private to each use. Offer the changing intensity to the caller. Let the caller choose a ring, a label or an allowed material contribution. The reusable part needs neither the pump's name nor the authority to change its alarm outline. Packaging the ring itself with geometry and hit order would be a different task.

| Elapsed time | 0 s | 1 s | 2 s | 3 s |
|---|---|---|---|---|
| East receives Find at 0 and 1 s | 1 | 1 | 0.5 | 0 |
| West receives Find at 0 s only | 1 | 0.5 | 0 | 0 |

This is a worked prediction for a linear fade sampled just after any event. The [follow-up exercise](../../experiments/behavior/review/README.md#try-the-authoring-exercise) tests this timing on a pump and a valve. A single shared start would brighten west again. An old completion clearing east at 2 s would end its new fade early. Several labels intended to pulse together can read one result. Make that sharing visible when duplicating or extracting the rule.

The [vision's language levels](../product-vision.md#1-product-commitments) let ordinary mappings and conditions stay in L1 and the trigger, animation and small local memory in L2. A custom L3 response could consume the same event under its own permissions. The example needs no script, new file type or mandatory timeline editor.

### An edit that outlasts its condition

In the [edit trial](../../experiments/behavior/edit.test.mjs) a text author adds an option, initially 0.1, to the [old pump](../../experiments/language/water.dsj) and changes its illustrative rotation. This uses the previous experimental grammar only.

```text
rate <- spin(speed, choose(fault, tripScale, 0.1))
```

A simulated inspector edits the option to 0.05. Reopening gives exactly the independently edited text, including the conditional. Undo restores the source byte for byte. The trial assumes that slowing a decorative cue was intended. An author relying on motion to compare speeds would have reason to reject that choice.

Both [right pumps](../../experiments/composition/twins.dsj) use the middle train. The indication is true for the intervals starting at 1 and 2 s. At 3 s the shaft reads 1100 rpm. Both versions now give 110°/s. The earlier 970 and 920 rpm contribute `(970 + 920) × (0.1 − 0.05) = 94.5°` of difference.

| Comparison across the four pumps | What the old reader and replay found |
|---|---|
| Original versus added conditional at 0.1 | All marks agreed at 48 quarter-second samples. Injecting unavailable trip status on the middle train at startup gave **89°/s versus unavailable**. Even equal alternatives added a required read in this evaluator. |
| Change 0.1 to 0.05 | Only the two right rotors changed. Inspection routes, readouts and other marks stayed equal. |
| From 3 s through the last sampled frame | The angles at 3 s were **278° and 183.5°**. Only accumulated angle differed thereafter on those marks. |

The conditional experiment starts both versions from the beginning. A change applied to a running work could preserve angle from the adoption instant, replay under the new rule or start over. Those are different requests. Saving a revision answers none of them. The trial tests source editing and replay, without a visual editor or live migration.

## A second author arrives

A sealed pump exposes an outlet and an inspection event. A station supplier exposes the event with its origin and offers a collection of annotations. A maintenance vendor wants a manual preview beside the station label. The pump author never anticipated manuals.

1. **Add and configure.** Route the public event to the preview. Supply a permitted document lookup and a position in the station's coordinate frame. The label keeps its own rule. No private pump part, measurement write or operation authority is needed.
2. **Combine.** Let both providers observe an inspection. Collect their results by identity. Allocate space or specify what happens on overflow. If the panel has just one exclusive area, require an explicit choice, a selector or a different layout. An unannounced priority can conceal another author's contribution.
3. **Replace.** Check the new provider's inputs, output guarantees, timing, failure treatment and required permissions. Revoke the old provider's right to publish. A new preview may start inactive until the next inspection, or need a current selection and an initial load. Subscribing to future events alone cannot recover past ones.
4. **Remove.** Withdraw its contribution and retire its work. Keep the selection and other readers if their owner survives. Restore the current underlying result, including changes made during suppression. Restoring a saved old value can erase another author's edit.

In the [annotation test](../../experiments/behavior/events.test.mjs), a second inspection of **east** starts a second lookup. Its failure remains visible when the first lookup succeeds late. Removing the manual leaves the label and selection. Installing another manual under the same name leaves it inactive. An old removal and old completions cannot erase its later result. The test uses controlled callbacks and a declared failure result. It does not contain or stop arbitrary provider code.

**Correction.** The [original fixture](../../experiments/behavior/review/before.mjs) passed those tests but could show west's manual with east's label when a provider synchronously selected west. The old selection could start a new invocation after it had been superseded. The [follow-up comparison](behavior-composition-review.md#how-east-overwrote-west) separates preventing late publication, preventing obsolete work from starting and protecting what other participants can read. The test now uses [one revised candidate](../../experiments/behavior/review/inspection.mjs).

### One event, several effects

| What meets | Appropriate question | Example consequence |
|---|---|---|
| Two presentation contributions | Can the owner select one, collect both or apply them in an explicit order? | A highlight and a badge may coexist. A transform needs an input stage, frame and order. Reading the final transform while producing it can introduce instantaneous recursion. |
| One occurrence, several observers | Are responses independent? | A label and a preview can each react. Neither gains permission to consume the event for everyone else. |
| Several routes into one local action | How many actions did the author intend? | Two paths forwarding the same activation should toggle a particular panel once under a one-toggle contract. Another activation of that pump should toggle it again. |
| Several proposals to control the same gesture, state or request | Who decides which can proceed? | A station pan and a pump drag may need exclusive capture. An observing overlay should acquire no right to submit. Reject an unresolved conflict before issuing effects. |

In the [routing example](../../experiments/behavior/events.test.mjs), the first activation reaches the panel by two paths and the second by one. Acting on every delivery toggles **three** times. Collapsing by pump toggles **once**. For one panel, keeping the identity of each originating activation produces **two** transitions and returns to the initial picture. That picture alone would also pass a test in which nothing happened. A different contract could intentionally open two distinct panels from one activation. There is no universal rule to discard repeated payloads.

**Boundary of extension.** A wrapper can add external artwork, hit regions and behavior around a published placement. It cannot reliably highlight a private blade, infer a public event from an internal click, make an inaccessible outline compose, or see through an undisclosed clip. Ask for a revised public capability, substitute a compatible component or change the design. Even a permitted external overlay could obscure an important cue. Recheck the composed view.

The [prior appearance trials](property-composition-review.md#2-where-independent-behaviors-meet) distinguished a failed, withdrawn and suppressed contribution. Add **still working**, **interrupted** and **finished** where they change what can happen next. A failed pulse may leave a steady indication. A suppressed pulse may still advance. A completed reveal may hold its end pose until released. These are questions to ask each supplier, with no requirement for a common enumeration.

## When does a change count?

### A level, an edge and a report

“Show the supplied trip” depends on the current level. “Flash when it becomes active” asks for a transition. “Mark every detection” asks for occurrences. An initial true reading can satisfy the first without proving a recent transition. A recovery from unknown to true establishes the current indication, with no evidence of when it began. Offer an explicit response on first observation or recovery if wanted. A timestamp or quality change can matter even when the payload repeats.

[Ignition's tag documentation](https://docs.inductiveautomation.com/docs/8.1/platform/tags/tag-event-scripts) distinguishes value changes, quality changes, initial notification and missed events. [OPC UA monitored item queues](https://reference.opcfoundation.org/specs/OPC-10000-4/5.13.1.5) illustrate how a one-item buffer can deliver the latest data while intermediate updates disappear. A “current speed” feed can satisfy a readout yet fail a requirement to observe every reversal. A consumer cannot recover missing detections by sampling that feed faster.

Require only the delivery evidence the task needs. For repeated external reports, ask whether identities survive reconnection, which order is meaningful, how to recognize repeats of a delivery and how gaps are reported. Two identical messages without such evidence could be a duplicate or two events. Treat any count as a count of received messages or report incomplete coverage. A local identity can trace forwarding within DSJ. It cannot certify upstream delivery.

### Simultaneous for whom?

A tank is at 60 m³ against a 68 m³ limit. A source supplies a replacement pair, 76 and 84. Both complete readings are below the limit. Installing volume first briefly computes `76 ≥ 68`. A highlight started by that comparison can survive long after the transient disappears.

The [pair test](../../experiments/behavior/events.test.mjs) uses four values and every below-limit pair where **both** members change to another below-limit pair. Of 14 directed changes, **10** can start the highlight in one delivery order and leave it off in the other. If the host promises one coherent replacement, expose only that replacement to the comparison. If these were two independently meaningful observations, combining them by paint frame could hide an actual reported crossing. Matching timestamps alone establish neither grouping nor synchronized sampling.

**Proposed reasoning rule for execution.** A reader should be able to follow a response as if these questions had been answered, even when the work is prepared, parallelized or sampled later.

1. Which still-live source, gesture or prior action supplied this occurrence? What order, grouping and time information did the supplier actually promise?
2. What history was committed before it? For held rates, settle the preceding interval at its old rate. Make a coherent group of new facts available together. Keep guards and dynamic selections consistent within the decision.
3. Which responses are enabled, with which permissions? Resolve competing changes at their owner. Publish the resulting state and record the authorized intents before a callback can observe a half-applied change.
4. Which follow-up occurrences did this cause? Treat immediate replies as responses to an established action. Recheck eligibility before delivery. Draw from a coherent result when needed.

Preserve promised ordering. For simultaneous inputs, either order works if both give the same observable results and effects. Otherwise the response needs a rule. A detail view could clear its old markers before showing new detections, or clear **including** those detections. Show the difference in preview. If the host provides only arrival order, use it only for a task that accepts that interpretation. Do not derive precedence from provider registration, drawing order or incidental timing.

A boundary of this kind need cover only related results. It need not impose a global clock or one queue. It does exclude an unbounded immediate chain such as “open requests focus, focus requests open” when both always emit, even if no property changes. A guard that acts only on entry can break the loop. Check obvious cycles, contain and diagnose unresolvable chains and avoid repeating outward effects. Merely deferring them by a frame can turn recursion into a visible oscillation. [SCXML's execution semantics](https://www.w3.org/TR/scxml/) deliberately finish internal steps before the next external event and allow a sequence that never finishes. DSJ needs a failure policy even with an acyclic property graph.

### What the paint clock can omit

In the [shaft test](../../experiments/behavior/time.test.mjs) retain first and last paints at 0 and 12 s. Choose any subset of the eleven intermediate second boundaries. The source always supplies twelve one-second intervals, including loss and recovery. Compare accumulated illustrative angle before reducing it modulo 360°.

| Policy | Result across 2,048 schedules |
|---|---|
| Sum the recorded intervals on demand, or update accumulated travel on every change and paint less often | Both gave the same answer at every requested boundary and ended at **297°**. |
| Read only at paints and extend the previous displayed rate until the next paint | **2,044** disagreed at some paint and **2,036** disagreed at the end. An endpoint comparison missed eight disagreements. |
| Look only for a painted lost reading | **1,024** schedules never painted the one-second loss, even with correct angle accounting. |

Skipping a presentation and discarding input history have different consequences. If a loss must remain noticeable after recovery, require a persistent indication or host-supplied record. Correct phase cannot guarantee that anyone saw a transient. A blinking indication sampled at the same phase each time can look steady. Keep a legible alternative for reduced motion and sparse displays.

This fixture assumes exact sample boundaries and holds angle on loss. The archive, an incrementally maintained total and a source supplying absolute travel are all plausible. One last rate cannot justify motion through a reporting gap. A live view needs a policy for silence.

### Time, interruption and late observations

Keep the meaning of time with the use. An observation can carry source or change time. Receipt order describes delivery. An elapsed clock can drive a local reveal. A virtual playhead can be paused, accelerated or sought. A presentation time samples the result. These can coincide on a bench. An old [OPC UA source timestamp](https://reference.opcfoundation.org/specs/OPC-10000-4/7.11) may mean the value last **changed** then. It does not necessarily say when the instrument last confirmed it.

In a [constructed freshness trial](../../experiments/behavior/time.test.mjs), the host supplies comparable sample seconds and increasing sequence numbers. Each good sample permits two seconds of illustrative travel at 3 units/s. With no second sample, the rate expires at 2 s and distance holds at 6. At 4 s the same number becomes usable again. A late older report is ignored for current motion. Uncertainty at 5 s stops integration until 6 s. At 7 s the result is **12**, with no backfill. A delayed historical display could use a different policy and revise its past. The display must say which claim it makes. Neither a bare number nor network silence proves a physical stop.

A new response can also interrupt motion. At 400 ms a panel has opened 40 of 100 units. A close starts. At 600 ms it can be at **80** if closing jumped to the old target first, **32** if it took a new full second from the visible pose, or **20** if it kept speed magnitude. The [linear calculation](../../experiments/behavior/time.test.mjs) illustrates interruption choices, without testing easing or velocity continuity. State what happens to the superseded completion. An old “opened” callback should have no authority to focus a panel now closing.

[Web Animations](https://www.w3.org/TR/web-animations-1/) separates sampling a timing function from combining effects on a property. A fixed timing function can be seekable. Changing timing parameters, integrating measurements or deciding whether to emit on a crossing adds other requirements. Scrubbing backward in Designer should recompute or replay into a simulation with a recorded intent sink. It must never issue or reverse real operations. If required earlier inputs are missing, expose an unknown interval or offer an explicit fresh start.

## Which history survives?

**Tie continuity to what the history is about.** The same placement may have a color supplied by a library, an angle following a shaft, a shared inspection selection, a local draft for a device and an outstanding lookup. A single reset for “the component changed” can lose unrelated work. Keeping everything by placement name can carry a request to a different machine.

For the Find example, distinguish the saved definition, the particular use inside east's right pump in this session, and the fade started by the second activation. Another use on that very pump can have a different start. Re-evaluating a duration or rebuilding a drawing need not create a new use. Ending one and creating another under the same name must not revive its callbacks. A path can locate a use for editing without proving continuity at run time.

| Change | Suggested response for these examples | When a different answer fits |
|---|---|---|
| Create, duplicate or open in preview | Initialize each use independently. Distinguish no observation yet, a supplied initial state and the first event. Copy configuration, with no pending callbacks. | Join a named shared selection or use a compatible checkpoint deliberately. |
| Hide, clip, mask or reduce detail | A concealed mark can still return. Continue required histories or reconstruct them. Recheck hit and focus eligibility separately. Cancel a gesture whose surface is withdrawn. | A local reveal may pause or restart by design. Closed decorative effects can end. Rendering optimization alone should never choose the policy. |
| Suppress, interrupt or remove | Suppression can leave the owner running. Interruption settles or cancels the particular run. Removal retires its rights and releases its resources. | Finish, reverse, restart, queue or blend according to purpose. Do not accidentally resume a retired completion. |
| Lose a reading or disconnect | Withdraw claims needing that evidence. Distinguish unknown from measured zero. Keep independent channels, local edits and known request status distinguishable. | A held display needs a qualifier. A precise position may need a fresh reference even after rate recovers. |
| Change source or operation destination | Retire old delivery paths. Review the histories that depended on that association, even if payloads match. Invalidate an unfinished activation. | A verified change of transport for the same source may preserve continuity. Changing only a brightness sensor need not clear an equipment draft. |
| Replace a target, provider or work | Check the new contract. Prefer a visible fresh start for histories without a justified mapping. Separate old drafts or warn before loss. | Transfer may be useful with compatible state, identity, authority and time basis. Reopening an updated work does not promise seamless migration. |
| Close or destroy | End private subscriptions, animations, captures, pending deliveries and resource claims. Invalidate late callbacks. | A longer-lived owner can retain shared state or a host-tracked request. Closing the view cannot withdraw a sent operation by itself. |

The [earlier hidden rotor](property-composition-review.md#3-behavior-needs-more-than-a-current-value) reappears at 54°, 123° or 0° under advance, pause or restart. This is a reason to make a reusable definition's policy discoverable. It supplies no general default for every behavior.

### Shared by whom?

Two rulers show one signed distance. Detail sets a local zero at 2. After another +2, detail shows 2 and overview 4. Removing detail leaves overview following the source. When overview closes at 6, a −2 movement occurs with neither reader present.

In the [subscription trial](../../experiments/behavior/belt.test.mjs) one station-owned listener gives **4** on reopening. A listener whose lifetime ends with the last reader gives **0** on a fresh start. Both have one listener while both views are open and none after their owner ends. One can promise continuity across an empty view. The other costs less idle work. This counts listeners on one in-memory source, without a connection or leak measurement.

Publish the sharing scope, rights to reset and behavior when readers leave. A participant can choose a private offset without changing anyone else's zero. Reset of the shared origin itself belongs to the shared owner. If one reader disconnects, keep its local availability separate from the shared source's health. A returning reader may need a fresh snapshot plus subsequent events with a known boundary. Reusing the same definition, equal arguments or a cached material implies none of this.

## From a press to external feedback

Suppose a control already has a draft for east's right pump. The operator begins pressing **Apply**. A rebind changes the destination while the button remains on screen. Which pump did the operator mean? An unambiguous receipt identifier will be useful later. It cannot repair a request sent to the wrong destination.

The [browser trial](../../experiments/behavior/press.mjs) drives a single button with Playwright in Chromium 156. The button captures the pointer. Memory counters record where each strategy would have sent an activation. There is no operation connection.

| Input | Act on release and click | Click using current route | Check the original binding lifetime and require release inside for a mouse |
|---|---|---|---|
| Press and release on A | A twice | A | A |
| A changes to B during press | B twice | B | Canceled |
| A changes to B and back | A twice | A | Canceled |
| Release outside after capture | A twice | A | Canceled |
| Space on A | A | A | A |
| Space held across A → B | B | B | Canceled |

[Pointer capture](https://www.w3.org/TR/pointerevents3/) redirects subsequent pointer events. It says nothing about the intended machine. The test exercises one conservative choice on mouse and Space only. A control should support semantic activation, including keyboard and assistive input, without assuming a pointer sequence. Establish the intended target at the relevant interaction boundary. Show why input was canceled and let the operator act anew. Evaluate touch, capture loss, focus, overlapping hits, delayed picks and non-pointer activation separately.

### The interval before dispatch

In the [control simulation](../../experiments/behavior/requests.test.mjs) interleave press, release and dispatch, in that order, with two changes, A → B → A. Of ten possible orders, **seven** cross a change between press and dispatch. In **three** of those, the destination name at dispatch matches the one at press. Checking identity only at release also leaves a later gap before dispatch.

The fixture retires an old binding on every change. It checks the intended use and draft at release and checks the still-active submission at dispatch. Only the three uninterrupted orders send anything. This is a local admission rule. A real host might change the meaning of A without informing the display. Require the host to resolve and authorize the intended operation and target under its own current rules. DSJ cannot supply that guarantee alone.

### The interval after dispatch

```text
measured frequency ──────────────────────────────────────────────► measured readout
operator edits ──► local draft ──► submitted copy ──► host request
                     │                    ▲                │
                     └─ later edits       └── matched feedback
```

In the four-control trial, east submits 32.5 Hz and then edits its draft to 35. A rejection concerns **32.5**. West still holds 24. All measured readouts remain 30. Next, a request for 35 is accepted. Even a new measurement of 35 leaves that request pending under a host contract with separate completion. The matching number alone gives no cause. If the host confirms only receipt, show “received, outcome unavailable.” Claim acceptance, completion or an equipment change only to the extent that the corresponding evidence supports each claim.

- Record enough information before calling out to handle even an immediate rejection. A repeated dispatch of the same local submission should have no additional effect. Two deliberate submissions are a separate policy question. The trial permits one pending request per control while the next draft remains editable.
- Match the session, live use, relevant binding lifetime and particular submission, or an equivalent unambiguous correlation. In the trial every public ticket field repeats after A → B → A. The old reply still belongs to a retired recipient. A completion followed by a delayed acceptance cannot reopen the completed request under the trial's status rules.
- On disconnection, show the limits of known feedback. With no reliable outcome, distinguish unknown from failed. After replacement, an older request may still matter to an operator. Provide access to authorized host status if available, without attaching its result to the new draft or implying cancellation.

[Ignition Perspective actions](https://docs.inductiveautomation.com/docs/8.1/ignition-modules/perspective/working-with-perspective-components/component-events-and-actions) illustrate that invocation order need not be completion order. [ReactiveX Switch](https://reactivex.io/documentation/operators/switch.html) illustrates withdrawing interest in an old source as soon as a new one is selected. That fits the illustrative manual preview. Withdrawing local interest in an operation cannot undo its external effect. Host policy owns authorization, interlocks, timeout, retry, durable tracking, recovery and actual cancellation. These examples offer no end-to-end delivery guarantee.

## What can we explain and verify?

An inspector could start with **Both versions read 1100 rpm. Why is this rotor at 183.5°?** The following explanation is reconstructed from the edit fixture. It is a target for tools, without a proposed trace format.

```text
TreatmentPlant / east / right / pump / rotor    edited preview, 3 s
current shaft     middle.rpm via rightSpeed → drive → speed     1100 rpm
current rule      trip false, ordinary scale 0.1                 110°/s
prior intervals   [0,1)  890 × 0.1                             +89°
                  [1,2)  970 × 0.05  trip true                 +48.5°
                  [2,3)  920 × 0.05  trip true                 +46°
origin            fresh preview, 0° at 0 s, simulated samples
edit              Pump.tripScale default 0.1 → 0.05
also observed     west/right changed, left rotors unchanged in this replay
```

There are three different questions here. **What might matter?** Include the conditional option, every caller and eligible route. **What matters now?** The ordinary scale is active. **What still matters from earlier?** The inactive option contributed to the accumulated angle. The [accepted dependency direction](../research-directions.md#phase-ii-values-properties-bindings-and-dependencies) can accommodate this distinction. A current list of actual reads alone cannot explain it.

A compact running total can be enough to continue and insufficient to explain every interval. Preserve the promised explanation or say where it stops, for example “angle carried from checkpoint, earlier observations unavailable.” Include the revision, instance context, active contributors, cause of a transition, relevant time basis and quality, subject to permissions. A sealed supplier can report its public guarantee and failure without disclosing private readers. Never substitute today's readings for a past frame.

### A change a person or an external agent can check

Suppose the task is “slow the right-hand illustration during the trip in east only.” The previous edit is type-correct, reversible and **wrong for this instruction**. It touched west too.

| Stage | Useful checks and limits |
|---|---|
| Inspect before editing | Designer, SDK and CLI should locate the authored supplier, allowed edits, public event routes, shared history and all occurrences. If no east-only control exists, report that accurately. Expose an argument through the callers or fork deliberately. |
| Revise the Document | Resolve owner, revision, old rule, affected callers, source associations and scope again after concurrent edits. Show changes in timing, resets, privilege and fallback beside changed text. Recheck undo on the current revision. Treat a preview override as temporary. |
| Verify offline | Check required capabilities, eligible writers, units, references, instantaneous recursion, ambiguous exclusive routes and known response loops. Identify assumptions about dynamic targets and opaque code. Reading or building a work should perform no operation. |
| Replay with simulation | Control time, delivery order, quality, input modality and replies. Compare the sequence of transitions, read paths, cancellations, intents and later frames. Check unchanged neighbors. Exercise dormant guards, equal recovery, no-paint intervals and teardown. Report untested branches. |
| Inspect in context | Runtime and host can show the active association, selected contribution, interrupted response, correlated status or missing evidence. An operator needs concise status and actionable uncertainty. An author may need the route and reason behind it. |

Use the same scenarios across preview, standalone and embedded execution with equivalent capabilities, initial history, ordered inputs and clocks. Vary presentation cadence separately. Headless replay can check logical hits given a simulated target. Actual targeting, visible occlusion, motion legibility and accessibility require further evidence. Neither a matching trace nor a successful build establishes intent, instrument identity, completeness of the host feed or operational correctness.

## What changes as DSJ grows?

- **Language and libraries.** Keep common property discovery while making triggers, allowed effects, history owners and public timing guarantees discoverable too. Changing from notification on every inspection to notification only on selection change breaks a refresh action with the same name and payload type. Changing a reveal from preserving speed to taking a full duration can break coordinated motion. Compare public guarantees and actual callers on upgrade.
- **Scripts and extensions.** A calculation can declare inputs and return a result. A stateful extension must also account for its triggers, owned resources, completion and cancellation. Requesting a host action needs separate permission. Require checked public results, a failure boundary and a way to retire callbacks. Treat hidden time, randomness and undisclosed reads as limits on explanation and reproducibility. An opaque provider may require a recorded output for replay. A declaration alone cannot enforce confinement or termination. Keep L3 separate even if a future execution experiment shares an engine with the DSL.
- **Materials and rendering.** The [water cutaway](water.md#b--a-view-inside-p-101) uses signed travel in 2D and 3D. Reshaping a path can preserve travel from the inlet, stretch a normalized position or pin a mark to a physical coordinate. At distance 6 on a length-10 route, doubling length leaves it at 6 or moves it to 12 under the first two rules. Neither follows from the shader. Expose the relevant frame, origin and resampling rule. A trail with memory may need reset or reconstruction after device loss. A delayed pick needs the matching camera, geometry, use and view revision.
- **Deployment.** Change a reveal duration or a known response in a work on a compatible Runtime. A new material needing depth, a script privilege or an event sequence guarantee may need a new provider. Declare the requirement and test the fallback against the task. Signed arrows could replace decorative motion. A texture cannot replace individually selectable defects. A missing required capability deserves a diagnostic before activation where possible.

The ability to rebuild a drawing does not imply the ability to reconstruct an interaction. Binding all state to a renderer, retaining all history indefinitely and making every property carry an execution lifecycle each impose costs the examples do not justify.

## Proposals after the first two investigations

**Historical wording.** The [first follow-up](behavior-composition-review.md) revised 1 and 4 and added 7 and 8. The third investigation retained 2 and 5, amended 1, 3, 4, 6 and 7, and replaced the broad wording of 8 after the [delayed selection counterexample](behavior-authoring-and-cooperation.md#one-selection-two-authorized-replies). The [approved directions](../research-directions.md#phase-ii-behavior) supersede this table.

| Proposed direction | Reason to adopt | Cost or limit |
|---|---|---|
| 1. Support behavior as an independently identifiable, reusable definition when a response needs its own interface, revision and uses. Keep simple relationships direct. | One response can serve different drawings or participate in another behavior. Placement remains a component responsibility. | A local binding needs no extra declaration. A distinct language construct remains open. |
| 2. Distinguish current conditions, transitions and occurrences. Preserve the order, grouping, multiplicity and time evidence the use requires. | Repeated inspections and a transient tank comparison give different results under seemingly harmless combinations. | Stronger requirements exclude weaker sources. They do not require total ordering of the plant. |
| 3. Give meaningful histories a discoverable scope and continuity policy, including interruption, loss, sharing and retirement. | Reversal, local zero and reopening distinguish histories with identical current pictures. | Libraries must publish consequential choices. A use can rely on defaults or a capable supplier. |
| 4. Make the public rules for competing effects, state and interactions explicit, including relevant frames, input stages, authority, interruption and withdrawal. | The same five transforms produced 46 positions. A panel toggle, capture or request may need one decision. | Some combinations need a wrapper, revised interface or explicit conflict resolution. |
| 5. Preserve intended use and destination through activation, dispatch and feedback. Distinguish withdrawing local interest from canceling external work. | Rebinding can redirect the original press before any receipt exists. | Some interrupted actions need fresh operator input. Reliable correlation depends on the host. |
| 6. Make behavior review include relevant prior causes and future consequences, with explicit limits on reconstruction. | The rotor's current reads omit the effect of the edit. Identical final pictures can conceal different actions. | Retention, disclosure and replay have costs. Promising complete historical explanation would require more evidence. |
| 7. Preserve or deliberately remap captured relationships, dependencies, timing, ownership and authority on extraction, adoption and upgrade. | A repeat rule changed eight of sixteen histories without changing the interface. | Some responses must stay local until a suitable capability is available. |
| 8. Give consequential follow-ups a responsible owner, coherent observations, explicit rights and a policy for conflicts and runaway chains. | An obsolete cause can initiate valid-looking work. Queuing alone can leave mixed observations. | Delivery and interruption promises vary. No global execution strategy or rollback guarantee follows. |

**Implementation choices remain open.** These include the surface vocabulary, declaration forms, Document layout, execution engine, clock and scheduling mechanisms, storage, migration, rendering and host protocols. The [follow-up questions](behavior-open-questions.md) preserve uncertainties about what ordinary authors can predict, what hosts can guarantee and which explanations can be provided affordably.
