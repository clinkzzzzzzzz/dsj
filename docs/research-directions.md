# DSJ research directions

The approved [Product Vision](product-vision.md) remains unchanged.

## Accepted directions

### Phase I

The owner closed Phase I on 22 December 2026 with [#1](https://github.com/clinkzzzzzzzz/dsj/pull/1), [#2](https://github.com/clinkzzzzzzzz/dsj/pull/2) and [#3](https://github.com/clinkzzzzzzzz/dsj/pull/3).

- Prefer a dedicated declarative domain language for authoring industrial graphics.
- Explore whether one language can express both static structure and dynamic behavior, such as a pipe’s geometry and how its flow indicator responds to data.
- Treat **Document** as the semantic representation of an authored work. It captures what the work means across authoring tools.
- Treat human authors and external AI agents as important participants in creating, inspecting and revising works.
- Give textual and visual authoring equal importance. Authors should be able to move between them without losing meaning.
- Leave room for DSJ to evolve as industrial visualization practices and requirements change.

### Phase II component and composition

On 23 December 2026, the owner accepted these domain directions from [the component study](research/component-composition.md) in [#4](https://github.com/clinkzzzzzzzz/dsj/pull/4).

- Share the necessary declaration, reference, argument and publication semantics across reusable definitions.
- A **Component** is a placeable definition. Built-in, authored and third-party components share placement and public capability semantics.
- Preserve encapsulation. Only explicitly exposed capabilities cross a definition boundary.
- **Scene** is a role any sufficiently supplied component can fulfill.
- Give stateful uses independent logical histories by default. Allow authors to express intentional sharing.
- Distinguish omitted configuration from an unavailable measurement.
- Allow specialized internal representations, preparation and execution.

### Phase II values, properties, bindings and dependencies

On 24 December 2026, the owner accepted nine domain directions after reviewing [the initial study](research/values-properties-bindings-dependencies.md) and [the follow-up](research/property-composition-review.md) in [#5](https://github.com/clinkzzzzzzzz/dsj/pull/5).

1. **Common property discovery and inspection.** Provide a consistent way to discover, inspect and diagnose named properties across definitions, components and their uses.
2. **Explicit authority.** Distinguish permission to read a value, supply a value, edit a property, modify state and contribute an effect. No permission implicitly grants another.
3. **Simple supply and independent composition.** Support a single supplier by default. Allow independent contributions through explicitly exposed public composition rules so authors can add, remove, replace and reuse behaviors without unnecessary coupling.
4. **One-way bindings.** Keep reading and supplying values separate from changing local state, executing behaviors and submitting external operation requests. Binding to a measurement grants no authority to modify it or control equipment.
5. **Dependencies.** Distinguish instantaneous dependencies, feedback through historical state and geometric or layout constraints. Support inspection of both potential and actual dependencies. Allow demonstrably safe conditional relationships while preventing unresolved instantaneous recursion.
6. **Observation evidence and data quality.** Preserve the quality, origin, timing, failure information and other evidence each use requires. Distinguish omitted configuration, unavailable observations, invalid results and valid values. Respect encapsulation, host capabilities and permissions while keeping ordinary values simple.
7. **Quantities, units and precision.** Support appropriate quantity checks, meaningful conversions and explicit precision semantics where required. Distinguish physical quantities, visual mappings and presentation formatting. Authoritative calibration, equipment semantics and operational decisions remain with the host and external systems.
8. **Natural and deliberate editing.** Support direct, reversible visual edits when the intended operation and permitted target are clear, even for computed or behavior-driven results. Give visual and textual authoring equal standing. Preserve bindings, expressions and other relationships unless deliberately replaced.
9. **Inspection and verification of changes.** Enable human authors, Designer, the SDK, the CLI and external AI agents to understand, inspect, modify and verify works. Support impact analysis and semantic checks across component boundaries, callers, occurrences, dependencies and source associations. Automated checks cannot establish unstated intent or external business knowledge.

The [outstanding research questions](research/values-open-questions.md) describe what remains to be investigated.

### Phase II behavior

The owner approved all eight revised Behavior directions from [a18e202](https://github.com/clinkzzzzzzzz/dsj/commit/a18e20200fa9a1b3ff986a832d5bf7865e4a9045) in [PR #6](https://github.com/clinkzzzzzzzz/dsj/pull/6). The approval was recorded on 26 December 2026. The [initial study](research/behavior.md), [composition follow-up](research/behavior-composition-review.md) and [final investigation](research/behavior-authoring-and-cooperation.md#eight-approved-behavior-directions) preserve the evidence and corrections.

1. **Reusable behavior.** Let authors build responses from simpler relationships, test them locally, replace a part and publish independently useful behavior with its own interface and revisions. A reusable behavior can have uses and activations without placement. Components supply placement. Keep simple bindings direct.
2. **Evidence for change.** Distinguish current conditions, transitions and occurrences. Preserve the necessary grouping, multiplicity, ordering and time evidence.
3. **History.** Make what starts, continues and ends a history discoverable. Distinguish progress from participation, visibility, availability and permission where they can diverge.
4. **Public composition.** Publish how effects, state and interactions combine, including stages, frames, interruption and withdrawal. Check joint obligations across relevant histories and declare what happens when they cannot be met. Expose uncertainty when compatibility cannot be established.
5. **Operational target.** Preserve the intended use and destination through activation, dispatch and feedback. Separate ending local interest from canceling an external operation. Status recovery and execution guarantees depend on the host.
6. **Review and diagnosis.** Include relevant past causes, future consequences and reasons an eligible alternative lost, was excluded or remains unknown. Make limits on reconstruction clear. Scope recording to the task, available evidence and permissions.
7. **Reuse and change.** Preserve or deliberately remap dependencies, timing, ownership and authority through extraction, local refactoring and upgrades. Review continuity and authority separately for live changes.
8. **Consequential follow-ups.** For each consequential choice identify its responsible scope, coherent evidence, eligible participants, what counts as an answer, when and how the choice closes, and when further work or outward effects are allowed. Explain supersession and bound runaway consequences across delays.

The [open Behavior questions](research/behavior-open-questions.md) carry forward the remaining uncertainties. These directions leave the form of behavior definitions, authoring controls, decision policies, scheduling, history storage and live migration open. They require no universal Behavior object or single conflict policy.

## Open technical decisions

The Property and declaration models, DSL syntax, document format, internal representation, storage and implementation mechanisms remain open. This includes validation algorithms, scheduling strategies, constraint solving, rendering backend, execution engine, technology stack and production architecture. The [research reports](research/) and [experiments](../experiments/) provide evidence for these directions. No experimental implementation has been selected for production.
