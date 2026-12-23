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

## Open technical decisions

Concrete syntax, storage, implementation mechanisms, rendering backend, execution engine, technology stack and production architecture all remain open. The [research reports](research/) and [experiments](../experiments/) provide evidence for these directions. No experimental implementation has been selected for production.
