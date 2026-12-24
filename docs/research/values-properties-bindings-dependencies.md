# Values, properties, bindings and dependencies

**Phase II · Domain modeling and architecture design · 23 December 2026 · Revised 24 December · For owner review**

**[Follow-up investigation](property-composition-review.md).** The second round separates property identity from behavior composition. It revises the preference for R, the single-rule proposal and the blanket rejection of possible cycles. [Current decisions for review](#owner-decisions) appear below.

[Product Vision](../product-vision.md) · [Accepted directions](../research-directions.md) · [Component study](component-composition.md) · [Reproduce the experiments](../../experiments/values/README.md) · [Owner decisions](#owner-decisions)

[Competing models](#what-should-be-uniform) · [Quality](#quality-and-failure) · [Heat recovery](#a-dryer-with-two-sources-of-heat-load) · [Conversions](#quantities-and-conversions) · [Authority](#what-the-relationship-authorizes) · [Dependencies](#dependencies-without-choosing-an-evaluator) · [Host](#connecting-a-project) · [Designer](#editing-the-relationship) · [Verification](#explaining-and-verifying-a-change)

## Executive recommendation

At nine seconds in the [water station](../../experiments/language/water.dsj), the tank contains 64.8 m³. Its capacity is 120 m³. The author can draw it 54% full. **Has it reached the high limit?** The source for the limit is unavailable. Falling back to a plausible 68 m³ would turn an unanswered question into a definite *normal*.

**Give named properties a common inspection model.** A target can have one simple supplier or an explicit policy combining independently owned contributions. Let a component argument, a drawing property and a named calculation use the same typed reads, failure rules and inspection tools. Read access, supplying an argument and changing state convey different authority.

Make a **binding** inspectable and replaceable as part of the authored Document. A binding supplies a result in one direction. A reference can also select a definition, a geometric feature or a resource. Each use still has to say what it does with the selection. Attaching a pipe, applying a material and sending a request have distinct consequences.

Keep ordinary values simple. Preserve what is known about observations along the reads that actually contributed. Resolve defaults from argument presence **before** evaluating those reads. An unavailable connection remains connected.

These proposals refine the [accepted component directions](../research-directions.md#phase-ii-component-and-composition). They leave placement, encapsulation, independent histories and specialized execution intact. All notation below illustrates meaning. Only the examples identified as using the Phase I reader were parsed.

## One pump in three settings

An author can give Pump a speed of 600 rpm on a bench, a calculation on a test stand and a tachometer at a plant. The library author can use the same declaration for all three when the drawing only needs a speed and a way to handle loss.

```text
Pump
  accepts speed in rpm, running as Boolean
  accepts ink as Color, green when omitted
  publishes out as an outlet point in Pump coordinates

  rotor.rate  ← spinForDisplay(speed)
  rotor.fill  ← ink
  status.text ← choose(running, "RUN", "STOP")

Station
  bench.speed   ← 600 rpm
  test.speed    ← motorSpeed / gearRatio
  service.speed ← line.shaft
  pipe.from     ← attach(service.out)
  pipe.material ← apply(Current(line.flow, line.pressure))
```

The three speed examples omit the other arguments for brevity. A running indication is independent of shaft speed. A control labeled **verified measured speed** could additionally require an observed source with declared quality support. A literal could exercise that control in a labeled simulation. It could not satisfy that deployment requirement.

### Smallest vocabulary

| Term | What the author needs to know |
|---|---|
| **Value** | A member of a type, such as a Boolean, a speed or a contour. Two equal speeds can have different origins. |
| **Declaration** | Names something in a scope and says what uses are allowed. An input declares what callers may supply. An option is a convenient name for a configurable argument with omission rules. Parameter covers either. |
| **Reference** | Identifies a declaration, use or exposed member in context. Reading it, attaching to it and replacing its supplier are separate acts. |
| **Binding** | A continuing rule supplying a target from a read or expression. Keep the target, rule and source location available even when the current value is constant. |
| **Observation** | An external report about a source, including whatever evidence the host provides. A read can yield a usable value or a reason it cannot do so. |
| **Dependency** | Something whose change could affect a result, its validity or its explanation. A dependency can follow from a binding or from the meaning of a use. |

A **field** can simply be part of a record. A property such as `rotor.rate` is a named target on a particular use. At the Rotor boundary it is an input, just as `speed` is at the Pump boundary. Their types, permitted suppliers and owners differ. A **derived value** names a calculation for reuse. Publishing its result makes it an **output**. A public contour adds geometric promises. **Local state** needs an owner because identical current inputs can yield different results after different histories.

Take a single target, `rotor.fill`. It can read a literal, an input, an option, another object's exposed `housing.fill`, an expression, a color reported by an instrument, a local highlight selection mapped to color or the current result of a pulse animation. Each supplies a color or a reason it cannot. Reading housing fill requires explicit exposure. The instrument requires a host association. Selection and a stateful pulse need identified owners for their histories. A color binding itself grants none of those capabilities.

### What should be uniform?

| Same task | U · Uniform typed properties | R · Roles with shared supply rules | S · Separate observation and configuration interfaces |
|---|---|---|---|
| Connect speed | Bind the speed property to any compatible source. Its descriptor governs access. | Supply a typed argument. Read the resulting speed in a calculation. | Pass an observation to a measured port. Lift a literal or calculation into an appropriate test source. |
| Make alarm color take precedence | Give the fill property a base and an alarm contribution. Withdraw the latter when inactive. | Give fill one expression selecting pulse or base, or draw an independent alarm outline. | Map process observations to a display record, then style the drawing from the record and fixed settings. |
| Publish an outlet | Expose a read-only point property with attachment metadata. | Expose a geometric result. An attachment consumes it in a frame. | Publish geometry separately from the data interface. |
| Inspect or change one use | A generic inspector lists the property's contributions in priority order and shows which wins. | Inspect the selected rule and trace its reads across public interfaces. | Inspect the source connection and then the mapping from data to the drawing. |

**U is the strongest alternative.** Tool authors get a consistent catalog, and independent theme, interaction and animation authors can participate without rewriting a common expression. [WPF's documented precedence](https://learn.microsoft.com/en-us/dotnet/desktop/wpf/properties/dependency-property-value-precedence) gives animations priority over local values, including bindings. Such a model can protect read-only members and handle failure correctly. Its cost is explaining which contribution wins, which remains underneath and when a layer may withdraw. If U allows just one authored rule and specializes the different uses, much of the disagreement becomes a choice of representation.

**S makes evidence requirements hard to overlook.** It fits a library of instruments that always needs source identity, quality and time. It complicates a reusable rotor driven sometimes by a constant, sometimes by a derived rate. A mapping boundary that passes only numbers loses the information needed for [the dryer](#a-dryer-with-two-sources-of-heat-load). Preserve demanding contracts selectively under R.

**Can we dispense with Property altogether?** Inline the calculation of `fraction` in the [tank](../../experiments/language/water.dsj#L11). The same level and capacity still determine the same liquid extent. Name the calculation again and a second indicator can share it. Neither operation needs a mutable property. Removing the identity of the target `liquid.fraction` would cost us the ability to inspect its writer or replace just that relationship. R keeps that address and the supplier's contract. A shared inspector can ask every kind of target about both.

In the [matched probe](../../experiments/values/water.test.mjs), U and R agreed on all 12 default and forwarding cases and on the results and reads of all 27 alarm combinations. Allowing a failed alarm contribution to withdraw exposed a usable base in eight cases. The experiment supports a distinction between **inactive and failed**. I initially favored R because a single local rule suffices for most station targets. The [second comparison](property-composition-review.md#2-where-independent-behaviors-meet) shows that uniform properties and distinct roles can both support simple rules and independently authored contributions. Neither has demonstrated a long-term advantage.

## What a read means

Separate three questions. **What can this expression produce?** Check types and use constraints. **Who supplies it?** Resolve names, authority, defaults and capabilities in this revision. **What did this use get?** Show the result, the evidence behind it and any reason for failure in this execution.

| Belongs with | Examples and boundaries |
|---|---|
| Type and allowed operations | Finite numbers, Booleans, strings, distinct enumerations and colors. A color needs defined interpretation for mixing. A state enumeration should reject a misspelled member. Text formatting does not change a quantity. |
| Spatial meaning | Points have a frame, vectors a direction and magnitude, transforms a source and destination. Translation moves a point and leaves a displacement unchanged. A path can be open. A clip may require a closed contour, winding rule and accuracy. |
| Quantities and structure | Quantity kind and unit constrain operations. Named records and collections constrain fields and elements. A process train can expose independent readings per member. Reading its pressure need not depend on the quality of its speed. Distinguish an empty collection, an absent optional member and an unreadable source. |
| Declaration or use | Scope, expected frame, accepted suppliers, editable range, public access, omission and update capability. A reference to a specific component, material or asset must satisfy the required public contract and revision. Referencing a component creates no placement. |
| Observation or evaluation evidence | Actual source, simulated or substituted origin, quality code, relevant times and causes, when known. A derived result can have several contributors and no meaningful single sample time. A diagnostic can explain their roles without copying them into every number. |

**Should measurements have a type?** A speed is a speed in ordinary arithmetic. An observation *of* speed has additional operations, such as asking for sample age. Require access to such a report explicitly where needed. A bare speed cannot manufacture evidence. A speed read from an observation retains its dependency on availability and relevant quality through ordinary arithmetic and forwarding. An output used in a time-sensitive calculation must preserve the promised timing information across its interface. Refuse that use if the promise is absent.

Attaching one quality and timestamp to every value makes even literal geometry pretend to be sampled, complicates equality and invites invented times for combined results. Passing scalars and one null marker alone conceals loss, errors and source changes. Allow simple calculations to propagate failures without explicit tests at every operator. Offer deliberate inspection of evidence and cause where a decision needs it.

### Presence is resolved once

1. At a call, distinguish omission from a supplied literal, reference or expression. Forwarding an optional argument passes that distinction through each boundary. A wrapper that deliberately supplies its own default takes responsibility for it.
2. At the declaration that owns the default, use it only for omission. Reject an unsupplied required argument. Where absence is a meaningful option, retain it until an explicit consumer handles it. Zero, false, empty text and an empty list are supplied values if their types allow them.
3. Evaluate the selected supplier. A missing source, failed calculation or invalid sample cannot reopen argument selection. Removing a connection is a Document edit.

The [previous implementation](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/src/runtime/effective-component-props.ts#L31-L62) layered defaults, authored settings, legacy bindings and derived results. [Deleting an override](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/src/runtime/component-property-store.ts#L109-L137) could reveal an older value. Its [audit](https://github.com/yushun1990/dsj/blob/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2/docs/reviews/cam-t/source-audit.md#L317) reports no final property notification through loss and equal recovery. This is historical evidence. The new experiment uses a separate zero-speed trace.

### Quality and failure

| What happened | Proposed meaning and response |
|---|---|
| Description absent, incompatible or missing a required capability | Identify the unresolved requirement before activation where possible. Preserve the authored connection for repair. A missing ability to report time differs from one report with unknown time. |
| No sample yet, communication lost, or a value withdrawn | The connected reading is unavailable. Retain the reason the host supplies. Never infer a stopped pump. |
| Malformed payload, nonfinite value, invalid or uncertain status | Reject a malformed reading. Preserve reported status even with a numeric payload. Exclude bad readings and, by default, uncertain readings from an unqualified current result. A deliberately qualified indication can show what is known. |
| Stale observation | Apply a declared age rule only with a suitable clock and time meaning, or honor an explicit host status. Keep the previous reading distinguishable from current evidence. |
| Failed expression | Report the operation and its inputs. Diagnose constant impossibilities early. Zero division, overflow or an impossible geometric result at run time invalidates the affected calculation. |

**Strict by default, selective by construction.** Arithmetic, comparison and a complete sum require every operand they use. Keep contributing causes traceable. Check both conditional arms for legal references, types and capabilities. Evaluate the condition and only the selected arm. If the condition is unavailable, neither arm wins. Apply the same principle to short-circuit Boolean operators. Testing availability itself must be possible even when the payload is absent.

A partial sum must announce its coverage. A neutral brightness during pressure loss can keep valid flow legible while marking pressure unknown. A held reading needs an explicit age or unknown-age indication. An estimate or alternate source must disclose substitution and the original problem. Such choices govern presentation or a separately named derivation. They cannot turn a failed observation into a healthy measurement.

[OPC UA DataValue](https://reference.opcfoundation.org/specs/OPC-10000-4/7.11) distinguishes status, source time and server time. Source time can reflect the last **change**. An unchanged reading with an old change time need not be stale. A minimal host might supply only a value and presence. DSJ can check type and observed loss, preserve unknowns and enforce declared requirements. It cannot assert verified quality, freshness, synchronized sampling or an outage the host never reports.

## A dryer with two sources of heat load

A fictional dryer recovery panel can display a heat meter or a rough estimate. A second panel uses the same temperature difference for inspection. The meter and estimate happen to show **168 kW**. Changing the selector changes the explanation even when the number stays fixed.

```text
inlet  176 °F ─→ 80 °C ─┐
                        ├→ difference 20 K ──┐
outlet  60 °C ──────────┘                    ├→ estimate 168 kW ─┐
flow     2 kg/s ─────────────────────────────┤                   ├→ selected load
factor   4.2 kJ/(kg K) ──────────────────────┘    meter 168 kW ──┘    + origin
```

The estimate requires comparable sample instants, each at most ten seconds old and at most two seconds apart. These are invented display requirements. The factor is an authored simplification. No equipment operation or assertion of physical accuracy follows.

At 100 s, the inlet, outlet and flow samples are from 94, 99 and 100 s. Each reading qualifies individually. A difference carrying only the latest temperature time, 99, makes the estimate look valid. The actual span is six seconds. The inspection panel can still show both temperatures and their times. The estimate must report the mismatch.

[Exhaustive check for this fixture](../../experiments/values/heat.test.mjs) · Of 1,331 integer triples from 90 through 100, 179 passed the pairwise rule. Testing the earliest and latest contributing times agreed every time. Carrying only the latest temperature time admitted **360 extra triples**. A time interval suffices for this particular check. It cannot identify a swapped meter, certify a common clock or answer every provenance question.

Loss of the selected meter leaves a failed meter reading. Explicitly choosing estimate avoids that lost input. Replacing east's flow with west's equal reading passed the numerical calculation and changed the source trace. Only a stated circuit requirement or an intended-source check can call the change wrong. This is a reason to retain both the selected rule and evidence about its inputs.

## Quantities and conversions

Use enough dimensional checking to reject additions, comparisons and assignments across incompatible kinds. Allow ratios of compatible linear quantities, scaling and a small set of well-defined products. Give less common operations named signatures. A library can declare a domain quantity or record with its allowed conversions. Inferring arbitrary compound units everywhere adds algebra, offset rules and unfamiliar errors. Dimensional equality alone still admits mistakes such as confusing electrical frequency with shaft rotation.

| Case | Proposed policy |
|---|---|
| Same kind and unit | Ordinary arithmetic within the type. A unitless count or gain carries no implicit engineering unit. Check range independently. |
| Compatible linear units | Permit automatic scale conversion to a declared target when unambiguous and precision is adequate. Show the conversion on inspection. Reject unknown units pending a supplied description or mapping. |
| Percent and ratio | `54%` means a ratio of 0.54. Bare 54 has no automatic percent interpretation. Normalization to a bounded range and clamping are explicit. Preserve out-of-range readings. |
| Instants, durations and rates | Subtract comparable instants to get a duration. Specify cycles, turns or angle per duration. 600 rpm is 10 turns/s or 3600°/s. The [station helper](../../experiments/language/check.mjs#L10-L15) draws 60°/s at 0.1°/s per rpm. That slowdown is an authored mapping. A motor's electrical Hz needs further information to infer shaft speed. |
| Pressure, volume and flow on a drawing | Map a pressure range to a color ramp. Multiply volume/capacity by a drawn height for a proportional indicator. A tapered vessel may require calibration to indicate true height. Map signed m³/h to local travel per second with an explicit display scale. Drawing coordinates require a frame. Physical lengths require a declared drawing scale. |
| Offsets or site-specific meaning | Explicitly convert temperature points. Subtract points to obtain a difference, applying no offset to differences. A raw register, calibrated signal or pressure relative to a reference needs an identified host or authored conversion. Never infer one from the label. |

[UCUM's special units](https://ucum.org/ucum) illustrate why a table of multipliers alone is insufficient. The [NIST conversion](https://www.nist.gov/pml/owm/si-units-temperature) gives exactly 10.3 °C for 50.54 °F in decimal arithmetic. Direct binary evaluation of `(F − 32) / 1.8` gave 10.299999999999999 in the probe.

Across [1,401 decimal thresholds](../../experiments/values/README.md#a-dryer-heat-recovery-display), that calculation missed 366 exact equalities under `≥`. Rounding to one decimal first accepted **all 1,401** readings one hundredth of a degree Fahrenheit below the thresholds. Scaled integer comparison agreed at all 4,203 tested points. This extends [Phase I's ratio evidence](evidence.md#previous-runtime-and-threshold-comparison). **Compare before formatting, honor declared precision at thresholds and avoid a global tolerance.** Where precision is insufficient, disclose it or consume the host's authoritative condition. The experiment selects no general number representation.

## What the relationship authorizes

**Make authority explicit at each target.** An authored assignment sets a literal or selects a rule for the revision. A reference identifies something. An expression calculates a result. A binding keeps that result associated with a target as its dependencies change. A simple binding can be just a read. When a published target admits several contributions, identify the permitted operations and who controls their composition. A binding needs first-class inspection and deliberate edits. It need not be a separately named object, a value passed around at run time or a subscription.

| Relationship | Supplier and authority | Specific obligation |
|---|---|---|
| `fill ← ink` | The definition owns this link. The caller owns any ink argument. | Resolve an omitted option at its owner. An explicit equal color stays pinned on upgrade. |
| `height ← level / capacity × extent` | The author owns the formula. A host might supply level while the parent supplies capacity. | Preserve all contributing causes. Reading height grants no right to modify level. |
| `opacity ← running ? 1 : 0.3` | The author owns the choice. The running signal selects an arm. | Unknown running is a failed choice. A caller may supply the signal without editing the rule. |
| `rate ← spin(speed)` | The expression supplies rate. A behavior can own a separate angle result. | Changing speed changes the rate. It conveys no authority to overwrite accumulated angle. |
| `from ← pump.out` | The pipe's owner chooses the attachment. Pump publishes the outlet. | Keep the feature identity, role and frame conversion. A snapshot point would stop following the pump. |
| `clip ← vessel.contour` | The consuming drawing selects a public result. The provider owns its construction. | Check contour, frame and fill rule. Bounds or painted alpha alone cannot fulfill the request. |
| `material ← stream` | The author selects a compatible resource or configured material. Application belongs to the target stroke. | Check the selected revision, target and parameter rules. Applying it consumes geometry. Reusing its name alone shares no history. |

A **configurable** member need not support live replacement. Let ordinary value inputs and visual parameters accept compatible literals, references and expressions by default where changes have defined meaning. A font choice could require fresh layout. A provider identity, child structure or asset needing different capabilities may require preparation. Expose that restriction. A valid constant expression can still supply a fixed setting. Never silently freeze a changing source. A provider offering live color adjustment and one accepting only a fixed color are interchangeable only for callers satisfied by both.

Public visibility, authorship, ability to bind and permission to mutate answer different questions. A read-only public result can vary every frame. A private gain may be editable inside its definition. A caller can bind a public input without being allowed to change its source. Treat an attempt to override a derived output as an error. Offer a published variation point or an explicit definition edit. Reject overlapping writers to an entire record and one of its fields unless an explicit construction combines them.

### Conflicts worth making visible

- **Alarm and expression.** Select a complete paint from alarm and base, or retain base fill and animate an independent outline. Define what loss of alarm status does. The owner of composition chooses the priority. Authoring order and last write are unreliable ways to express it.
- **Telemetry and operator input.** Keep the latest measurement and a private draft. An incoming value can mark the draft's starting point as changed. Preserve the draft. Submitting it requests an operation from the host. Receipt, rejection and later equipment observation remain distinguishable.
- **Script and binding.** An approved script can supply a declared result or participate through an explicitly owned state change. Reject a competing write to a bound fill. A script calculation needs declared reads or a conservative dependency description. Opaque internals limit the explanation to that boundary.
- **Local editing.** Two controls can edit one explicitly shared draft through its owner. A geometric inverse can propose one constrained upstream change. Neither needs a pair of reciprocal bindings. Reserve a two-way shorthand for a later demonstrated case with shared authority, invertible meaning and conflict handling.

[Ignition Perspective tag bindings](https://docs.inductiveautomation.com/docs/8.1/ignition-modules/perspective/working-with-perspective-components/bindings-in-perspective/tag-bindings-in-perspective) offer optional write-back, quality overlays and fallback after a write. The convenience is real. A portable DSJ measurement may come from a read-only point list or an API with a separate operation and feedback. A measurement association alone must confer no write permission.

## Dependencies without choosing an evaluator

Keep two answers available. **What could change this?** Include potential reads from all arms, declared extension inputs and implied requirements such as frames, fonts and selected revisions. **What mattered this time?** Show the guard, selected arm, relevant observations, quality, policy and outcome. A dormant read belongs in impact analysis. Its outage alone cannot break the selected calculation. A changing guard always matters.

[Angular computed signals](https://angular.dev/guide/signals) track actual reads. Its [computed implementation](https://github.com/angular/angular/blob/20.0.0/packages/core/primitives/signals/src/computed.ts#L119-L148) checks for reentry and compares results. These are useful tactics for conditional work. They cannot by themselves find an error in a branch that has never run. [Excel's calculation documentation](https://learn.microsoft.com/en-us/office/client-developer/excel/excel-recalculation) distinguishes dependencies from a revisable calculation order. Recover the former in DSJ even if preparation eliminates an intermediate result.

```text
volume ──→ fraction ←── capacity        limit
  │             │                         │
  ├──→ label    └──→ liquid extent        │
  └────────────────→ high? ←──────────────┘
                       └──→ indicator
```

At 5 s, the [station sample](../../experiments/language/replay.mjs) gives 70.8 ≥ 68 m³. A design mapping high to red can explain its red indicator. At 9 s the limit loss reaches only the comparison and indicator here. At 8 s volume loss reaches all three branches. A shared calculation may serve multiple consumers. Recompute or reuse it in the correct occurrence with the correct evidence.

| Time of check | Questions |
|---|---|
| Authoring and preparation | Do references resolve in their scopes? Are exposure, types, frames, writers and possible cycles valid through nested arguments and results? Which consumers require a particular capability or revision? Which checks need a host description? |
| With live input | Which guard won? Is this observation usable and recent enough? Is the divisor zero, a frame singular or a computed path degenerate? Did quality, provenance, clock eligibility or selected source change with identical numbers? |
| After an edit or rebind | Recheck affected callers, defaults, results and dependencies. Resolve the new association, withdraw old evidence and distinguish late reports from current ones. Editing a placement in a shared definition affects each occurrence. Changing one caller's argument affects only its dependents. |

**Geometry shares dependency reasoning.** Moving a pump changes the outlet in pipe space through both transforms. Recalculate the dependent route, distance-dependent material coordinates, bounds and picking where relevant. A tint edit need not change the route. [SVG's coordinate systems](https://www.w3.org/TR/SVG2/coords.html) show why the same numbers can represent different points. DSJ also needs the attachment identity. Singular mappings, precision, containment, paint order and simultaneous layout constraints require specific checks. A constraint system that solves positions together must own those outputs explicitly. It cannot rely on repeatedly assigning properties until they settle.

### A false alarm and a real cycle

In the [layout probe](../../experiments/values/layout.test.mjs) an external Boolean selects which coordinate leads. In both pairs, the label and pipe end can each read the other.

```text
both      label ← follow ? end + 10 : 120
pair A    end   ← follow ? 100      : label − 10
pair B    end   ← follow ? label − 10 : 100
```

A has a definite answer in both modes. B works when follow is false. When true, it offers no independent coordinate. Checking only the starting mode misses B. Rejecting every possible loop also rejects A. A can instead use `driver ← follow ? 100 : 110`, `end ← driver` and `label ← driver + 10`.

**Revised after the [mode experiment](property-composition-review.md#4-which-loops-really-matter).** Reject unresolved recursion among immediate results. A common independent selector read consistently can justify A. B still permits a real cycle. When the distinction cannot be established, report the chain and guards and offer a common driver. Require enough information about dependencies through public outputs to check callers without private access, or conservatively assume all relevant inputs. Recursive placement, solver-owned constraints and feedback through a previous state are separate questions. No specific graph, scheduler or update strategy follows.

## Connecting a project

A component author declares what the drawing can consume and tries labeled sample inputs. A scene author discovers compatible descriptions and binds a public argument to a logical project member. The project owns the association. The host controls what exists, what is visible, how to read it and which operations are permitted.

```text
service.speed ← east.shaft ← selected project source and member
                              point list   Tach_27
                              simulator    east fixture / shaft
                              device       Line E / pump 2 / measured speed
```

These are alternative mappings of one requirement. Preserve a host-scoped source identity and member, description revision or equivalent compatibility evidence, kind, unit and promised capabilities. Labels and browse paths can change. Distinguish a display label from an identifier even when a point list offers only a key. Retain relevant host descriptions, ranges, status meanings, time basis and operation distinctions when available. Make missing descriptions visible. A scene author can supply an explicit project interpretation for an untyped point, with its origin recorded. That interpretation cannot guarantee what the host will deliver.

A flat list can satisfy one member. An API record can supply several independently qualified members. A simulator should disclose its origin. A host using ClinkZ WoT, SWEEM or another platform can preserve richer resource identities and metadata without imposing a device hierarchy on Pump. [WoT Thing Description](https://www.w3.org/TR/wot-thing-description11/) separates property, action and event descriptions. That distinction transfers. No particular support in a named platform is presumed.

Use the same scoped selection, type checks and reference tracing for internal and external reads. Only the latter require external resolution, authority and evidence about supplied observations. To replace Tach_27, edit the project association, list every affected use and validate the new identity, intended equipment, member, unit and quality requirements. A compatible label change can refresh discovery. A repurposed unit, ambiguous member or revoked capability needs a diagnostic and renewed validation. If support disappears during use, withdraw dependent claims and keep independent displays available. Never reconnect by label similarity or silently substitute simulation.

## Editing the relationship

An author drags a circle from radius 20 to 24 at a reading of 10. The saved rule is `radius ← level × 2`, with the scale in drawing units per unit of level. The question for Designer is **what should survive the next reading?**

| [Tested edit](../../experiments/values/edits.test.mjs) | Now, 10 | Later, 5 | Zero | Lost | Consequence |
|---|---:|---:|---:|---|---|
| Change an exposed gain to 2.4 | 24 | 12 | 0 | Unavailable | Preserve proportional motion. |
| Add a drawing offset of 4 | 24 | 14 | 4 | Unavailable | Change what zero looks like. |
| Replace with a fixed radius | 24 | 24 | 24 | 24 | Disconnect the drawing from level. |

These are computed lengths before the shape's own validity checks. [A direct drag](property-composition-review.md#7-when-a-drag-can-be-direct) can work whenever a handle uniquely designates an allowed edit. If the intended change is ambiguous, show **Driven by level × 2** and offer *Edit gain* when exposed, *Edit formula*, *Add offset* or *Replace with fixed radius* as applicable. Preview scope, the effect at zero and the lost-data case. An author-defined inverse can target a particular writable parameter. Validate the inverse, range and resulting forward value against the current reading, frame and revision. A changed basis or zero divisor cancels that edit. Never infer permission to edit telemetry.

[QML's property binding documentation](https://doc.qt.io/qt-6/qtqml-syntax-propertybinding.html) describes how a static assignment from script can remove a binding. In DSJ that removal should always be a deliberate change to the authored rule. The same principle applies beyond handles.

- **Move a connected pump.** Preserve its pipe attachment and the author's bend. Offer changing the port or detaching explicitly when editing the endpoint. [Phase I](authoring.md) showed the cost of saving a second start coordinate.
- **Edit through several definitions.** Follow exposed arguments to the owning literal, default or formula. Show the other affected uses. Offer a placement override only where permitted. Reset restores omission. Otherwise enter the definition or explicitly expose a control. Respect sealed suppliers.
- **Adjust a live material.** Change a local tint or pressure-to-brightness mapping. Show pressure separately. A simulated pressure override belongs to a labeled preview and expires with it. Saving or exiting preview must preserve the authored binding.
- **Preserve unfamiliar expressions.** Offer the original text and source location. Keep unrelated edits local. For concurrent changes, re-resolve the owner, use, target and prior rule against the new revision. Stop on ambiguity, changed meaning or conflicting writes. Distinguish an incomplete buffer from the last verified preview. Make each accepted change undoable with the same revision checks.

## Explaining and verifying a change

Designer can present short answers with a path to details. SDK, CLI and external agents should be able to obtain the same facts without running arbitrary code. Offline inspection gives authored rules and possible consumers. Explaining a particular frame additionally needs the matching revision, occurrence, inputs, capabilities and relevant live state.

| Question | Useful answer |
|---|---|
| Why is the tank red? | Identify the actual paint rule, selected condition, level, threshold, units and quality. Show any overlay. Distinguish a local comparison from a supplied plant alarm. |
| Why is the rotor stationary? | At 4 s shaft A is zero. At 5 s its reading is lost. At 6 s zero is measured again. Separate input, computed rate, held angle and any display suppression. |
| Which measurement controls this pipe? | Flow supplies direction and travel. Pressure controls brightness and bend. The pump supplies its endpoint. Rebinding flow on the drawing leaves the site's total alone. |
| Who uses the high limit? | List potential paths through each placement to comparison and indicator, distinguishing active consumers. Show that extent is independent. |
| Why is editing disabled? | Identify the controlling rule, its owner, the scope being inspected and the nearest allowed edit. Give a public explanation even when internals are sealed. |
| What would a replacement affect? | Compare resolved relationships, conversions, guards, authorities, possible consumers and occurrences before and after. Show lost capabilities and preserved neighbors. Equal screenshots are insufficient. |

A diagnostic should locate the writer and offending read, state expected and actual meaning, show the affected path and offer a concrete repair. For example, *Station.p2.drive expects shaft speed. b.flow supplies volume per time. b.rpm and c.rpm fit. Check the intended machine.* Neither a human nor an external agent should be forced to choose from labels alone.

### A wrong edit that passes the replay

Consider a new commissioning request for [the middle branch](../../experiments/language/water.dsj#L156). Use C's tachometer while B reports running. During coast-down, retain B's measured speed. Leave the meter and valve on B.

```text
intended   drive ← choose(b.run, c.rpm, b.rpm)
mistaken   drive ← choose(b.run, c.rpm, b.rpm × 0)
```

The [edit test](../../experiments/values/edits.test.mjs) used `*` for multiplication in the existing reader. Both edits type-checked, had the same observed field reads for true, false and unavailable guards, and produced identical scopes, marks and routes in all 48 frames. [The sample adapter](../../experiments/language/replay.mjs) always sets B running. Changing **only** that flag in the 4 s sample exposed **1010 versus 0 rpm**, with the same 55 m³/h meter. A measured speed can persist after a running indication clears.

An inspection of the intended result could follow this path through the accessible definitions.

```text
Transfer/transfer/p2/pump/rotor.rate     101°/s
  Pump.speed ← Branch.drive              1010 rpm
  Station.p2.drive                       b.run is false, so read b.rpm
  Station.b ← Transfer.middle            shaftB at 4 s, simulated
  unselected                             c.rpm
```

Give an editing tool the target revision, owner, old rule, intended branch behavior and unchanged neighbors. Resolve the patch, review the semantic difference, check every caller and test a witness for each changed branch, including unknowns. Verify undo. Report unexercised conditions when evidence is incomplete. The [earlier AI trial](domain-language.md#external-ai-authors) caught valid unchanged edits. Here even a real change with the expected source names escaped replay. This tests a verification method. No new AI benchmark was conducted.

## What the experiments establish

The [12 checks](../../experiments/values/README.md) are executable counterexamples and comparisons. The station edits used the old reader and replay. The other trials use small handwritten calculations over the earlier samples or invented inputs. Two further results qualify the recommendation.

- The existing [delivery fixture](../../experiments/water/trace.mjs) anticipates missing A. A strict total agreed at all 12 recorded samples. Injecting loss on B at 4 s made the original arithmetic return 32 m³/h. The strict total identified B as missing. The recorded trace alone could not establish the rule for other meters.
- Retaining the last numeric zero while changing its quality through loss and recovery produced **zero** payload changes and **two** quality changes. An implementation may avoid repainting identical pixels. It must still update affected explanations and quality-dependent consumers.

These first experiments do not test a general type system, live host, editor transactions, user comprehension, throughput or rendering. S is a conceptual alternative. The [additional tests and browser probe](../../experiments/values/review/README.md) address independent contributions, conditional modes, evidence costs, editing and concurrent changes.

## Owner decisions

| Proposed direction for review | What would justify changing course |
|---|---|
| **1. Unify property inspection.** Preserve distinct permissions and specialized relationships. | Compare uniform declarations with explicit roles in human authoring and provider integration trials before favoring a single organization. |
| **2. Identify who controls composition.** Default to a single supplier. Permit independent contributions through explicit public capabilities. | Test ranked layers, ordered effects and dedicated visual cues where several authors must extend a sealed drawing. |
| **3. Preserve evidence required by each use.** Distinguish missing and failed results. Keep explanations tied to the relevant observations and permissions. | If hidden requirements cause integration errors, make observation contracts more prominent. Measure retention costs on large works. |
| **4. Check quantity kinds and allow unambiguous scale changes.** Require explicit visual mappings, offset conversions and threshold precision. | Prefer explicit conversion everywhere if automatic scale choices confuse authors. Expand dimensional inference if repeated manual product signatures cause errors. |
| **5. Keep possible and actual dependencies inspectable.** Admit proven acyclic alternatives under one stable selector. | Broaden validation only if needed for real dynamic layouts. Test inconsistent reads, opaque providers and changing selectors. |

**Next investigations.** Behavior must define drafts, state transitions, alarm animation composition, event ordering, history, cancellation and rebind behavior. Runtime must test coherent observations, freshness changes without new numbers, retirement of obsolete inputs, specialization and the cost of retaining explanations. Language and Designer should test these choices with human and external tool edits, including guarded changes across files, precision diagnostics and explicit inverses. Host integration needs real capability descriptions and authority boundaries. This study selects no grammar, file format, execution strategy, module boundaries or technology.
