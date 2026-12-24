# Open questions from values, properties, bindings and dependencies

**Phase II · Research inputs from [PR #5](https://github.com/clinkzzzzzzzz/dsj/pull/5) · 24 December 2026**

The [nine accepted directions](../research-directions.md#phase-ii-values-properties-bindings-and-dependencies) set the domain boundaries. The questions below remain open. The examples explain why they matter and leave the choice of research methods, implementation and priorities open.

## Behavior

The [behavior investigation](behavior.md) revisits these questions. Its [follow-up questions](behavior-open-questions.md) record what remains unresolved.

The [hidden rotor](property-composition-review.md#3-behavior-needs-more-than-a-current-value) could reappear at 54°, 123° or 0° under three different histories. Its current speed alone cannot settle which result is appropriate.

- How can independently authored behaviors be added, replaced or removed when several affect the same target? How should a conflict, a failed contribution and a deliberately inactive one differ?
- Which use owns each history, and when does that history begin and end? When authors intentionally share state, what happens if only one participant resets, disconnects or disappears?
- Which behaviors continue, pause, restart or recover during suppression, invisibility, observation loss and rebinding? What happens to a draft or a pending request when the apparent target is replaced?
- How should repeated events and simultaneous inputs be ordered? How do cancellation, interruption and late completions interact with animations, scripts, one-way bindings and local state changes?

## Components and extensions

The [service badge](property-composition-review.md#2-where-independent-behaviors-meet) could coexist with a trip indication. Granting the same vendor a higher priority on the alarm outline could hide the trip.

- What can an unforeseen extension do with an existing sealed or third-party component while respecting its public capabilities? When would it need a revised contract or an enclosing composition?
- How can multiple providers contribute independently and explain the effective result without exposing private structure or gaining unintended authority?
- Which changes to composition order, default forwarding, history, evidence or the meaning of a public read break callers despite unchanged names and types? How can authors recognize these changes across library revisions or discover two public names that address one writable target?

## Runtime

[Conditional layouts](property-composition-review.md#4-which-loops-really-matter) depended on a consistent selection. The [dryer's sample times](values-properties-bindings-dependencies.md#a-dryer-with-two-sources-of-heat-load) raised a separate question about consistency of physical observations.

- What can consumers rely on when a source, guard or dynamic reference changes during evaluation? What if a new selection yields identical numbers but different dependencies?
- How should freshness changes without new samples affect displays? What happens to obsolete inputs and late events during disconnection, rebinding or replacement?
- How do incremental updates and scheduling costs change with depth, repeated uses, widely shared inputs and independently changing effects?
- What [evidence](property-composition-review.md#5-how-much-evidence-should-travel) needs to travel or survive for inspection and diagnostics? How costly is an explanation of a particular frame, and what can be disclosed when inputs have since changed, expired or become restricted?

## Language and type system

The [property comparison](values-properties-bindings-dependencies.md#what-should-be-uniform) left several declaration models viable. The [pressure case](property-composition-review.md#6-where-calculation-responsibility-ends) exposed limits to checking from units alone.

- Which vocabulary lets authors predict the difference between supplying, reading and editing? Where do uniform declarations or specialized roles help or hinder component authors and tool builders?
- How much quantity information, reference context and [numerical precision](values-properties-bindings-dependencies.md#quantities-and-conversions) can authors and hosts express reliably? Which conversions can be inferred, and how should unknown units, offset scales or insufficient precision be diagnosed?
- How should expressions handle uncertainty, partial results, failures and conditional reads? Which safety claims can be established statically, and which need host descriptions or runtime information, particularly across opaque providers, dynamic references and layout constraints?

## Designer and collaborative authoring

The [pointer check](property-composition-review.md#7-when-a-drag-can-be-direct) had a known edit target. The [radius example](values-properties-bindings-dependencies.md#editing-the-relationship) had three plausible edits. [Two disjoint text edits](property-composition-review.md#8-two-correct-patches-can-change-the-wrong-source) changed an unexercised source association.

- How can authors discover the intended handle and its scope through nested components, changing coordinate frames and behavior-driven results? How should a temporarily hidden edit be previewed or undone?
- When do direct manipulation, a choice of targets or an interruption help people avoid unintended changes? What happens if the reading or transform used for an inverse changes mid-gesture?
- How can visual and textual edits preserve unfamiliar expressions and authored relationships during concurrent work by people, Designer and external AI agents? Which changes in callers, occurrences or source associations can tools flag, and when is author or site knowledge indispensable?

## Graphics and visual composition

The [432 pump configurations](../../experiments/values/review/appearance.test.mjs) counted logical indications. They provide no measure of what an operator can actually see.

- When are simultaneous equipment, alarm, quality, focus and maintenance indications legible? Can a logically preserved cue be hidden by clipping, opacity, blending, occlusion, a transform or another author's material?
- How do independently changing effects combine on [moving strokes and spatial views](water.md#review-the-works), where ordering can affect geometry, lighting, picking and visibility together? How can authors identify the contribution that concealed a cue?
- What meaning survives changes in scale, reduced visual capabilities or the loss of a specialist effect? Which differences would compromise the intended inspection task?
