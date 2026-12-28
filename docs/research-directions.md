# DSJ research directions

The approved [Product Vision](product-vision.md) remains unchanged. It sets the product commitments. The accepted Phase I and II directions below describe what authors, developers and operators should be able to rely on.

**Phase III is complete.** Go to the [four approved decisions](#phase-iii-decisions), [initial technology](#approved-initial-technology), [first engineering milestone](#first-engineering-milestone) or [open technical decisions](#open-technical-decisions).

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

## Phase III decisions

On 28 December 2026 the owner concluded Phase III and approved scoped **Phase IV — Formal Product Engineering**. The approval covers the four revised decisions, initial technology direction and five-step milestone in [PR #7](https://github.com/clinkzzzzzzzz/dsj/pull/7) at [`82ff7c1251524bfef8085f3900a9536b237482ec`](https://github.com/clinkzzzzzzzz/dsj/commit/82ff7c1251524bfef8085f3900a9536b237482ec).

The [original proposal](https://github.com/clinkzzzzzzzz/dsj/commit/409ac7de3ee0bad4f19b2515dc811795aaa114b8) is historical. The [reassessment](research/architecture-review.md) and [review discussion](https://github.com/clinkzzzzzzzz/dsj/pull/7#issuecomment-8092519608) explain the changes to decisions 1–3 and the limits of decision 4. The [readiness report](research/engineering-readiness.md) gives the rationale and alternatives. Approval establishes the following boundaries for engineering. Product acceptance still requires evidence from the integrated tools.

### 1. Initial engineering milestone

Deliver editable industrial graphics on desktop browsers. Another author must be able to create, modify and diagnose a work, and another developer must be able to build, deliver and integrate it using the documented capabilities. Demonstrate [the four-pump station and independently authored tank](research/first-milestone.md#the-demonstration). Once the tools exist, have another author choose a small unfamiliar non-equipment work. Include a hosted binding edit and two simulated observation contracts, one with read-only snapshots and one with ordered partial updates. Demonstrate updates by delivering the revised Work alone to unchanged compatible hosts.

### 2. Authoring, Document and Work delivery

- An editable **project revision** can span source files, resources and pinned dependencies. Preserve relevant source associations, comments, expressions and unrelated content. Check the revision, intended semantic target and affected associations for edits and inverses. Refuse blind replay of stale changes. Recheck and publish affected definitions, references, files and callers together.
- **Document** represents the authored meaning. The SDK must support construction, inspection, modification and validation without Designer or prior text. Emitting project source and reopening it must preserve that meaning.
- **Work** is the independently rebuildable delivery for a selected entry. Within installed Runtime and host capabilities, a developer can update the Work alone. Check the actual content, dependencies, required capabilities and supported semantics at admission. The [delivery trials](research/architecture-review.md#2-how-independently-a-work-can-evolve) show why a declaration alone is insufficient.

### 3. Operations and Runtime

Use controlled examples, simulated catalogs, observations, requests and feedback. The host owns the application, permissions, execution of operations and integration with external systems. External systems retain equipment authority. Validate a candidate before retiring the existing authorized view. Make restart explicit and show the actual state and recovery options if activation fails.

Distinguish the active view, pending load, current inspection and each submitted operation. Correlate results with the responsible choice and lifetime, including errors and status updates. Retire obsolete callbacks and release resources on closure, replacement or loss of authority. Identify who reconstructs each observation baseline and interprets partial updates. Make unavailable evidence visible. [These checks](research/first-milestone.md#recheck-the-review-failures-in-the-product) use simulation. Live operations, arbitrary exchanged executable code, seamless migration and uninterrupted replacement are outside this milestone.

### 4. Initial graphics direction

Start with editable planar graphics using SVG and HTML provisionally. Keep authored geometry, transforms, visual relationships, interaction intent, expected hits, component identity, histories and operational targets meaningful across replacement of temporary display objects. Preserve room for other renderers, advanced effects, GPU acceleration, spatial views and mixed 2D/3D work. The [graphics evidence](research/architecture-review.md#4-svg-and-what-could-survive-a-change) leaves the permanent backend open.

### Approved initial technology

- Use strict TypeScript and ES modules in one repository and npm workspace, with a reproducible toolchain and locked dependencies. Use Node.js for the CLI and engineering tools.
- Use a dedicated declarative domain language. Share semantic capabilities across Designer, SDK, CLI, Runtime and external authoring tools where appropriate. Keep the SDK and browser Runtime integration framework-independent. Support DOM-independent checking and headless execution.
- Deliver versioned, structured Work using checked operations supported by the installed Runtime. Begin browser drawing and interaction with SVG and HTML.
- Automate checks of semantic behavior, engineering correctness and browser integration. Compare with independent expectations as well as across tools.

These are [starting choices](research/engineering-readiness.md#technical-starting-point). Practical evidence can justify changing them within the approved boundaries.

### First engineering milestone

The owner approved [the five objectives, dependencies and review checkpoints](research/first-milestone.md#order-of-work). Begin with **One Moving Mark**, then develop **Shared Definition and Inputs**, **Editing Loop**, **Embedded Use and Intent** and **Independent Handoff**. The [acceptance checks](research/first-milestone.md#acceptance-checks) apply to the product. Some [research checks](../experiments/transition/review/README.md) pass precisely when a failure occurs.

## Open technical decisions

Engineers can refine the design, divide work into reviewable changes and investigate specific uncertainties as they arise. Public APIs and packages, Property and declaration models, grammar, parsing, internal and stored representations, project and Work formats, validation and execution algorithms, scheduling, constraint solving, UI frameworks, rendering backends and optimizations remain open. No experiment is approved as production code. There is no long-term public compatibility guarantee.

Bring changes to the Product Vision, accepted domain commitments, approved boundaries or milestone objectives back to the owner. Ordinary implementation refinements within them need no new approval. The [open-question map](research/first-milestone.md#where-outstanding-questions-go) connects earlier research to engineering checks. [Wider commitments](research/engineering-readiness.md#what-can-start-and-what-must-wait) need evidence specific to the claim.
