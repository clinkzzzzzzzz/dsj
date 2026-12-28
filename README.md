# DSJ · Data · Scene · Junction

DSJ connects data with visual expression. The [Product Vision](docs/product-vision.md) describes a development kit for authoring, reusing and running interactive industrial graphics.

**Phase III is complete. DSJ is ready for Phase IV — Formal Product Engineering.** The owner approved the [four architectural decisions](docs/research-directions.md#phase-iii-decisions), [initial technology direction](docs/research-directions.md#approved-initial-technology) and [five-step milestone](docs/research/first-milestone.md) from [PR #7](https://github.com/clinkzzzzzzzz/dsj/pull/7). The repository currently contains research and disposable experiments. Product implementation and acceptance are ahead.

## Start with One Moving Mark

In [Phase IV, Step 1](docs/research/first-milestone.md#step-1--one-moving-mark), create one rotating mark in the SDK without prior text. Emit and reopen the source, check it, prepare and validate the Work, then run the same timed inputs through the Runtime from the CLI and a browser. Check the angles against an independent calculation and show useful failures for a wrong unit, incomplete observation and missing program.

The [next steps](docs/research/first-milestone.md#order-of-work) add reuse and simulated inputs, visual and text editing, host integration and independent handoff. The aim is for another author to change the [four-pump station](docs/product-vision.md#5-a-scenario-for-reviewing-the-vision) and for a developer to run the revised Work without rebuilding a compatible host or Runtime. An independently authored tank and an unfamiliar non-equipment work test whether the same tools serve other tasks.

Deliver working capabilities in reviewable changes with automated tests and documented behavior. Use the [product acceptance checks](docs/research/first-milestone.md#acceptance-checks) as each capability arrives. Some research tests pass by reproducing failures. Keep the examples as evidence and build the product independently of `experiments/`.

## Decisions and research evidence

The [decision record](docs/research-directions.md) preserves the Phase I and II directions and distinguishes approved boundaries from [open design choices](docs/research-directions.md#open-technical-decisions). Consult the [outstanding questions](docs/research/first-milestone.md#where-outstanding-questions-go) when a concrete engineering problem or new requirement warrants further investigation. No additional general research phase is needed.

| Topic | Research | Examples and checks |
|---|---|---|
| Architecture and engineering readiness | [Readiness report](docs/research/engineering-readiness.md) · [Review and corrections](docs/research/architecture-review.md) · [Verification by step](docs/research/first-milestone.md#recheck-the-review-failures-in-the-product) | [Work delivery and two browser hosts](experiments/transition/README.md) · [Review trials](experiments/transition/review/README.md) · [Closure during a read](experiments/transition/review/README.md#close-during-a-file-read) |
| Technical feasibility | [Initial comparison](docs/research/README.md) · [Technical plan](docs/research/technical-plan.md) · [Graphics](docs/research/graphics.md) · [Water works](docs/research/water.md) | [2D and spatial examples](experiments/water/README.md) |
| Authoring and language | [Authoring](docs/research/authoring.md) · [Domain language](docs/research/domain-language.md) | [Editing trials](experiments/authoring/README.md) · [Three sources](experiments/language/README.md) |
| Component and composition | [Placement and reuse](docs/research/component-composition.md) | [Twin stations and rewinder](experiments/composition/README.md) |
| Values and bindings | [Initial study](docs/research/values-properties-bindings-dependencies.md) · [Review](docs/research/property-composition-review.md) · [Questions](docs/research/values-open-questions.md) | [Values](experiments/values/README.md) · [Composition and editing](experiments/values/review/README.md) |
| Behavior | [Initial study](docs/research/behavior.md) · [Composition](docs/research/behavior-composition-review.md) · [Authoring and cooperation](docs/research/behavior-authoring-and-cooperation.md) · [Questions](docs/research/behavior-open-questions.md) | [Motion and events](experiments/behavior/README.md) · [Reuse](experiments/behavior/review/README.md) · [Live changes](experiments/behavior/cooperation/README.md) |

Each experiment guide lists its own dependencies, reproduction steps and limits. Historical reports retain earlier alternatives and counterexamples.
