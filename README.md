# DSJ · Data · Scene · Junction

DSJ connects data with visual expression. The [Product Vision](docs/product-vision.md) describes a development kit for authoring, reusing and running interactive industrial graphics.

**Phase IV · Step 1 — One Moving Mark** is ready to try. Construct a Document in TypeScript, edit and reopen its `.dsj` source, prepare a Work and run it with simulated data in Node or a desktop browser. This first vocabulary covers one directed mark and a rotation driven by a named speed input. No device, Designer or external service is required.

## Run the example

Use Node.js **22.23.1** ([.nvmrc](.nvmrc)) and npm **10.9.8** from the repository root. With nvm, `nvm install` selects the pinned Node version. Use `npm install --global npm@10.9.8` if your npm version differs.

```sh
npm ci
npm run dev
```

Open [the local viewer](http://127.0.0.1:4173/). Press Play if reduced motion is enabled. Choose **0 s**, **1 s**, **2 s**, **3 s** and expect **0°, 60°, 60°, 30°**. At 2 s the reverse reading has just arrived. The next second takes the mark back to 30°. **Inspect Work** shows the exact delivery loaded by this viewer.

![DSJ Runtime paused at 2 s with the mark at 60 degrees and a reverse input of −300 rpm](docs/images/one-moving-mark.png)

## Build, replay and verify

```sh
npm run build
npm run --silent dsj -- run build/site/mark.work.json examples/trace.json
npx playwright install --only-shell chromium
npm run check
```

`npm run check` runs formatting checks, the strict build and the Node and real Chromium tests. Linux CI uses `npx playwright install --with-deps --only-shell chromium` to install browser system dependencies as well. Use `npm start` to serve the current build on loopback. Stop the server with Ctrl+C.

[Follow the Step 1 guide](docs/one-moving-mark.md) to create a project, change a literal and a binding, deliver the revision without rebuilding the viewer, reproduce failures and inspect test evidence.

- [SDK example](examples/create.ts) · [Editable project](examples/rotor.dsj) · [Revision](examples/revise.ts) · [Observation trace](examples/trace.json)
- [Product code](packages/dsj/src) · [Browser host](demo) · [Tests](tests) · [Continuous checks](.github/workflows/check.yml)

## What comes next

The [approved sequence](docs/research/first-milestone.md#order-of-work) continues with shared definitions and inputs, the editing loop, embedded use and intent, then independent handoff. Repeated components, Designer, partial streams, file replacement within a session and host operations are future work. The SDK and formats remain provisional. This simulation makes no site or equipment-control claims.

The owner concluded Phases I–III with [PR #7](https://github.com/clinkzzzzzzzz/dsj/pull/7). The historical reports and disposable experiments remain separate. Some of their tests deliberately reproduce failures. The product build and tests use their own examples and have no dependency on `experiments/`.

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
