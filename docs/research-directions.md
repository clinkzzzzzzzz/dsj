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

## Open technical decisions

The Property and declaration models, DSL syntax, document format, internal representation, storage and implementation mechanisms remain open. This includes validation algorithms, scheduling strategies, constraint solving, rendering backend, execution engine, technology stack and production architecture. The [research reports](research/) and [experiments](../experiments/) provide evidence for these directions. No experimental implementation has been selected for production.
