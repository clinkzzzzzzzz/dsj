# Can a second author extend the pump?

**Values, properties, bindings and dependencies · Independent follow-up · 24 December 2026 · Proposals for owner review**

[Original comparison](values-properties-bindings-dependencies.md) · [Product Vision](../product-vision.md) · [Accepted directions](../research-directions.md) · [Repeat the checks](../../experiments/values/review/README.md) · [Decisions](#decisions-for-the-owner)

## What changed

A library author supplies a pump. The station engineer customizes its appearance. A vendor adds a maintenance indication. The motor can stop, an alarm can pulse, a signal can fail and the operator can focus the pump at the same time. Which of those authors should have to edit the others' formulas?

**I withdraw the preference for Model R as a whole.** The first comparison paired one design for describing properties with one way of combining behaviors. Those choices can vary independently. It also judged one alarm against one base. That said little about adding an independently maintained capability later.

I now favor **one way to inspect a named property, explicit authority for each operation and a declared way to combine contributions where needed**. Keep a literal or a single binding simple. Give drawing authors a way to publish places where other authors can contribute without acquiring control of the drawing. Keep a one-way read distinct from a command or a request. This revises proposals in PR #5. All [owner decisions](../research-directions.md) stand.

## 1. What deserves the name Property?

A property is useful when someone needs to address a characteristic of a particular use. An inspector should be able to ask the same questions of an input, an editable setting, a derived output or a readable part of state.

| What the author sees | What the inspector needs to distinguish |
|---|---|
| `Pump.ink` is green | Inherited green, a pinned green argument and an expression returning green have different edit and upgrade consequences. |
| `Pump.speed` is 600 rpm | The parent may replace its supplier. A measurement association confers no right to write a speed. |
| `rotor.angle` is 54° | An instantaneous result can be read-only and have a history. A designer might be allowed to change its pivot or initial angle. |
| `Pump.out` is at (64, 32) | A consumer may attach to a public point. The implementation may have no editable vertices. |

**The strongest case for uniform properties** is that a new provider can participate in discovery, selection, connections, diagnostics and bulk edits without special tools for its origin. One query should recover the address in context, value kind, permitted operations, configured supplier, current result if available, reasons and consumers. Each tool can present a subset. Public inspection stops at the promised boundary.

**The strongest case for explicit roles** is preventing a valid read from being mistaken for an edit capability. Supplying an argument, changing a definition, editing a draft and advancing a behavior are different acts. A generic write operation justified only by the value type is unsafe. The distinctions need to survive even if the language has a single declaration form. An unnamed arithmetic intermediate needs no public address.

The [appearance probe](../../experiments/values/review/appearance.test.mjs) exposes seven fields first as a uniform set and then via separate options, inputs and outputs. Both yield the same small inspection records by design. Both can feed either composition policy below. This is a constructive compatibility check. It cannot rank author comprehension or the maintenance cost of a large provider ecosystem. A uniform internal representation remains competitive.

## 2. Where independent behaviors meet

Separate **who may contribute**, **how results combine** and **what can be shown simultaneously**. One owner can define a policy without writing all the contributions or enumerating their authors.

```text
library color → theme → local choice → equipment treatment → body
alarm status + pulse result                              → alarm outline
focus                                                    → focus ring
authorized vendor contribution                           → service badge
```

These placements of cues are choices for the test. The goal is to preserve the requested distinctions. A graphic might use other visual channels or a combined symbol with a clear legend.

**Measured.** Across 432 [pump configurations](../../experiments/values/review/appearance.test.mjs), ranked contributions and direct formulas agreed under both field organizations. A single fill with mutually exclusive replacement tokens dropped at least one of alarm, focus and service in **252** configurations. Four separate results preserved all requested cue identities. This counts logical results. No pixel or legibility claim follows. One sufficiently expressive composite paint could encode several cues. Merely adding z-order, opacity or a clip above four independent results could also conceal them.

The vendor could add, remove or replace its badge while the failed pulse left a steady trip indication. Two simultaneous claims to the exclusive badge at equal rank were ambiguous. Giving the vendor a higher rank on the alarm outline instead deterministically hid the alarm. **Determinism cannot authorize an override.** Public contribution rights must say which result they affect. Require explicit resolution for competing exclusive claims.

**Scaling the test.** Eight independent indications each report active, inactive or failed. A designer wants both a details marker and a separate incomplete-data cue. Of 6,561 combinations, 6,050 contained both an active indication and a failure. Collecting active and failed identities preserved both sets under reversed registration. Removing the oil indication left all other identities intact. The combination rule stayed fixed. Discovering every cause still requires accounting for every contributor. The counts describe the test space. They give no frequency estimate for a plant.

| Operation | Where it fits | Cost or limit |
|---|---|---|
| Choose one | Theme and local style, explicitly prioritized alternatives | Distinguish deliberate withdrawal from failure. Expose the hidden base and why a candidate won. |
| Collect | Indications, annotations, independently removable decorations | Give contributions scoped identities. Define duplicate treatment, ordering where visible and what happens when space runs out. |
| Compose in order | Transforms, filters, blending | Name the input stage, frame and order. Registration order is a poor accidental contract. |
| Reject or redesign | Two owners require incompatible exclusive results | Adding a new kind of effect to a sealed component may require a new public capability or an outer composition. |

For a closed drawing a local expression is often clearer. For independently authored extensions a published collection or ordered effect can avoid editing a central formula on every addition. Ranked properties also support this when their permitted contributions and operations are explicit. An open-ended global priority list couples otherwise independent authors to every future participant. Publishing a universal list of extension points in advance has a similar cost.

### When the picture hides a change

In [Chromium](../../experiments/values/review/gesture.mjs), a replacement effect held translation at 200 while the base changed to 90. Removing replacement revealed **96** because a +6 effect was still present. Removing both revealed **90**. Combining scale and translation in opposite orders gave translation components **10 and 20**. The [Web Animations effect stack](https://www.w3.org/TR/web-animations-1/#effect-composition) explicitly combines an effect with an underlying value. [WPF](https://learn.microsoft.com/en-us/dotnet/desktop/wpf/properties/dependency-property-value-precedence) also separates changing a current value from replacing its source.

What transfers is the need to distinguish a configured source, the input to an effect and the final result. An effect reading its own final result can introduce a cycle where reading the preceding stage would be well-defined. The browser's order and WPF's precedence rules are examples. Neither decides who has permission to replace a plant indication.

## 3. Behavior needs more than a current value

The [shaft trace](../../experiments/water/trace.mjs) starts at 1230, 1380 and 1530 rpm. At the station's illustrative scale, hide the rotor from second 1 to second 3. At reappearance its angle modulo 360° is **54°** if it advanced, **123°** if paused and **0°** if restarted. The [arithmetic check](../../experiments/values/review/appearance.test.mjs) compares hypothetical policies. It selects none. Eliminating a hidden read is safe for a pure unselected expression. Applying the same optimization to a stateful use can change its next visible result.

A binding answers what supplies a result. A behavior must additionally identify which use owns history, what may change it, and how suppression, withdrawal and replacement affect it. A sampled function of time can be pure. Integrated travel, a latch and a draft need history. An event can cause a transition even when its payload repeats. A script returning a declared calculation differs from one issuing an effect. Opaque scripts cannot guarantee complete dependency inspection.

Keep the [accepted independent histories](../research-directions.md) and explicit sharing. A replacement under the same name must not revive an old callback. The [prior occurrence probe](../../experiments/composition/occurrences.mjs) already demonstrated this for a repeated request. Decide pause, reset, ordering, migration, cancellation and script permission in the behavior study. A final property value cannot reconstruct those choices.

## 4. Which loops really matter?

A pipe end and a label can each either follow the other or use a constant in each of two modes. That gives four rules per coordinate. The [guard probe](../../experiments/values/review/guards.test.mjs) exhausts all 16 pairs.

| Check | Pairs identified as cyclic | Interpretation |
|---|---:|---|
| Ignore guards and take all references | 9 | Conservative, including two false rejections for a shared mode |
| Evaluate only shared mode zero | 4 | Misses three pairs that fail in the other mode |
| Check both modes of one stable external selector | 7 | Exact for this fixture |
| Allow the two reads to see independent modes | 9 | Both apparent false alarms can now really occur |

**Revision.** Prohibit unresolved instantaneous recursion in ordinary one-way calculations. Allow an author to express complete alternatives selected by one independent, stable mode with acyclic reads in each. This could simply be a choice between two whole layouts. Keep the union for impact analysis. A tool unable to prove a more intricate condition can explain the uncertainty and ask for an independent driver. This is a limit of that validation strategy.

The guard must also be checked. `x ← x > 0 ? −1 : 1` has no consistent result. Reversing the constants gives two. A dynamic reference needs a bounded set of legal targets or a checked resolution at use. Changing the selected target must change its dependencies even if the value stays equal. Guard against actual reentry and fail the affected calculation with its path. Evaluating just one successful frame is weak admission evidence.

An equation `w = 2w − 20` has one solution, 20. Repeated assignment from 21 reaches 1044 after ten steps. As a transition reading previous state, the same arithmetic describes a well-defined sequence given an initial condition. Simultaneous layout, instantaneous reads and feedback through committed history deserve different checks. [CSS custom properties](https://www.w3.org/TR/css-variables-1/#cycles) count fallback references when detecting cycles. [Modelica equations](https://specification.modelica.org/maint/3.6/equations.html) impose conditions on the equation systems for alternate branches. These are coherent choices for different tasks. Neither implies a general solver in DSJ.

**New risk.** A proof that two branches exclude one another depends on both seeing the same selection. Two reads of the same changing source can break that assumption. Distinguish consistency of the decision within a displayed result from simultaneous physical sampling at the plant.

## 5. How much evidence should travel?

An ordinary calculation needs a typed payload when usable, plus a way to propagate unavailability or failure. An observed source also has an identity and may carry quality and timing. Preserve distinctions a consumer relies on. Require explicit support when a calculation needs comparable sample times, qualified readings or other evidence. Do not manufacture these guarantees for a bare point list.

The [source list probe](../../experiments/values/review/evidence.test.mjs) compares storage for explaining 4,096 displays, each using 32 source IDs. All IDs and indexes use four bytes. It reads every entry back.

| Lists retained at each boundary | Copy IDs | Share known lists and index them |
|---|---:|---:|
| One level | 512 KiB | 528 KiB |
| Twelve levels forwarding the same lists | 6,144 KiB | 704 KiB |
| Twelve levels with distinct lists | 6,144 KiB | 6,336 KiB |

These are allocated array payloads. Neither approach must be used. Counts exclude the observations, time summaries, evaluation, explanation text, lookup costs, indexes for finding consumers and historical retention. The test measures no latency or total memory. One quality-only change affected one display for a private input and all 4,096 for a common input. Sharing evidence does not remove that consequence.

The [dryer experiment](values-properties-bindings-dependencies.md#a-dryer-with-two-sources-of-heat-load) needed the earliest and latest sample times to check a time span. A summary can answer that question cheaply. In the new probe, one of two bad inputs recovered. The time interval and combined validity stayed identical, but the list of failed sources changed. A fresh read would misexplain the old frame.

**Implication.** Preserve which revision, occurrence, association and observations an explanation describes, or say which details are unavailable. A sealed supplier can report its public failure and evidence guarantees while withholding private contributors. Host permissions may further restrict tracing. Distinguish a current explanation from guaranteed historical reconstruction. The [vision](../product-vision.md#2-product-boundaries) leaves history and reporting to the host. Measure actual cost for common and exceptional queries before prescribing what to materialize.

## 6. Where calculation responsibility ends

The [association test](../../experiments/values/review/association.test.mjs) asks for measured pressure on A relative to ambient, in MPa. Of seven constructed descriptions, five matched the unit spelling. Only one was directly suitable. Recognizing kPa added one usable source after scaling. The wrong reference, a setpoint, a different channel and absent metadata require more than a unit check. A sample from B presented with A's complete description and equal numeric value was indistinguishable from A.

[The international metrology vocabulary](https://jcgm.bipm.org/vim/en/1.2.html) distinguishes quantity kind from dimension. [WoT Thing Description](https://www.w3.org/TR/wot-thing-description11/) permits an optional unit string. A universal unit algebra would still leave commissioning work.

- **Ordinary author.** Offer compatible sources and familiar conversions. Show the source, target unit and any scale, including percentage versus ratio. Require an explicit display mapping for pressure to ink or flow to travel.
- **Project or library.** Name the required kind, reference, allowed scale and precision where they matter. Make offset conversions and assumptions inspectable. Keep clearly labeled estimates possible. Do not force the author of a static label to model quantities.
- **Host.** Supply authoritative calibration, alarm decisions, business calculations and guarantees about physical meaning. DSJ may present a local comparison with stated limitations. It cannot certify the measurement or infer a missing physical reference.

Keep the [decimal counterexamples](values-properties-bindings-dependencies.md#quantities-and-conversions). They justify separating formatting from comparison and testing declared conversion boundaries. They do not justify a full engineering calculation language or a particular numeric representation.

## 7. When a drag can be direct

A handle can identify an intended edit even when the visible value is computed. In the [pointer probe](../../experiments/values/review/gesture.mjs), the real Station.p2 base was 73. A paused +6 translation and 2× scale put its proxy at screen x 158. A single 16-pixel drag changed the base to 81. Reopening the source with the effect intact gave **174**. Writing back the visible coordinate gave **186**. Changing scale during a separate drag canceled that gesture. Undo restored the original source exactly.

Prefer a direct reversible gesture when the selected handle has a unique, permitted target and scope. Show the base and effective result when they diverge. Make a suppressed edit visible with a guide or preview. A pump move can keep its pipe attached. A published span handle can edit a parent argument without traversing private geometry.

Ask for intent when the operation branches. In the [radius example](values-properties-bindings-dependencies.md#editing-the-relationship) gain, offset and disconnection agree under the pointer and differ at zero. Offer these at the point of ambiguity. Make replacement deliberate. Preserve unfamiliar expressions and use preview-only overrides for simulation. Test handle discovery, number of interruptions and silent wrong changes with people. The browser check used a single rectangle, horizontal motion, scripted pointer input and a paused effect.

## 8. Two correct patches can change the wrong source

Both patches target the [existing station](../../experiments/language/water.dsj). The following shows only their changed meanings.

```text
A   Station.p2.drive     b.rpm → choose(b.run, b.rpm, c.rpm)
B   Transfer.transfer.c  south → north
```

A wants the south tachometer during coast-down. B wants train C reassigned to north. The [test](../../experiments/values/review/revision.test.mjs) rechecked the target and old expression after B. A's patch still applied exactly. Every version passed the checker. Across 48 frames A matched the original, and A+B matched B. The trace never exercises coast-down. Changing only the running indication at 4 s revealed **600 rpm for A and 0 rpm for A+B**. Both meters still read 55 m³/h.

A tool can identify the changed upstream association and the downstream consumers, including the dormant arm. If A meant *follow C wherever installed*, the merged result is correct. If A meant *always south*, it is wrong. A useful change request can express either intent.

| Verification | What it establishes |
|---|---|
| Resolve target, prior rule, owner, callers and public permissions again | The edit is still applicable in this revision. |
| Compare the resolved path through callers, selected definition revisions and host descriptions | Report changed assumptions, including indirect effects of another author's edit. Ask for review only where relevant. |
| Check stated invariants and try selected, dormant, missing and recovery cases | Find contradictions with expressed intent. Record what was never exercised. |
| Consult the commissioning authority | Resolve physical identity, mislabeled sources and unstated priorities. |

Apply the same standard to visual gestures, text, SDK edits and external agents. A whole-project revision guard can detect that something changed. Simply relocating the local edit on the new revision can still be wrong.

## 9. How much complexity should authors see?

A static circle needs a radius and paint. A bound circle needs to show its rule and current outcome. An independently extended control needs more information because more people have authority over it. Put the extra decisions at the point where an author introduces that dependency.

Three further compatibility risks deserve attention.

1. A library can keep the same name and type while changing a public read from base to final appearance, introducing feedback in callers. Two public aliases may also lead to a single editable target. [QML aliases](https://doc.qt.io/qt-6/qtqml-syntax-objectattributes.html) illustrate the shared target. Show which value a read means and detect overlapping edits where the provider exposes that relationship.
2. A provider can keep every field while changing a badge's composition order, the omissions it forwards or the evidence it reports. Review these changes against actual consumers on upgrade.
3. A visually hidden change can alter later behavior. Conversely, a quality change may require a new explanation with no repaint. Pixel comparison, current value equality and behavioral equivalence are separate tests.

These are design implications. No large third-party ecosystem, human usability study, production performance or general solver was tested.

## Decisions for the owner

**Supported as directions for review**

1. Give named properties common discovery and inspection. Separate read, supply, edit and effect authority. Keep provider representation open.
2. Prefer one simple supplier by default. Allow independently authored contributors where a public contract defines their combination, failure and withdrawal. Never give a contributor automatic authority to displace another.
3. Separate instantaneous dependencies from history. Permit demonstrably safe alternatives selected by a coherent independent mode. Preserve possible and actual reads for different inspection tasks.
4. Require enough evidence and unit meaning for the promised display. Keep detailed tracing conditional on available evidence and permission. Support direct edits through unambiguous handles and verify consequential changes across callers.

**Keep open.** Test a unified Property authoring vocabulary against explicitly named roles with unfamiliar providers. Compare missed edits, time to explain a hidden result and upgrade mistakes. Try genuinely independent extensions on the same constrained drawing and check visual legibility. Test a late rebind during a hidden animation, changing selections during evaluation, opaque providers and permitted diagnostics on a large host. These trials should decide how much composition, dynamic checking, precision, explanation storage and lifecycle policy DSJ needs.

No recommendation in this review is an approval, a syntax decision or a production implementation.
