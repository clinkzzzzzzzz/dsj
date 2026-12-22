# DSJ Product Vision

**Data · Scene · Junction**

**DSJ connects data with visual expression.**

An author draws a pipe once and connects its motion to a flow reading. As the flow changes, the highlights speed up, slow down or reverse. Another author can reshape the pipe, reuse it in a different station and bind it to a different source without recreating the behavior.

DSJ is a DSL-driven SCADA development kit for creating, composing and running interactive industrial graphics. An engineer should be able to draw a pump once, give it behavior, and reuse it across stations. A developer should be able to put the same pump or an entire process diagram inside an existing product. An operator should be able to tell what the plant is doing, what data is missing and what happened to an operation request.

The goal is to make industrial graphics as reusable as software components and as approachable as a drawing. Authors choose the visual style. DSJ keeps the relationship between data, behavior and appearance understandable.

This document records the owner's product direction. Implementation progress, release scope and acceptance are tracked separately.

## 1. Product commitments

### Create without a device. Compose with real project information.

A **component author** can draw a pump, expose speed and running status as inputs, animate the rotor and verify the result with sample values. The author needs no device identity, live connection or knowledge of a customer's platform.

A **scene author** brings the component library and project resources together. When a host supplies a catalog, the author can browse available signals and operations, inspect their descriptions and bind them to component instances. A point list, an API, a simulated source and a rich device model should all be viable starting points. Integrations with ClinkZ WoT, SWEEM and third-party platforms should preserve useful source information without requiring a single device model. Authors can work from descriptions before live data is available.

A **developer** can generate, inspect, check, build and run a project without opening Designer. The developer can embed the result, supply data and operations, and respond to events using the host application's own conventions.

An **operator** can inspect equipment, open a local control panel, submit a request and see the available feedback. The display must distinguish a requested setting from a measured value and an accepted request from a confirmed equipment change.

### Reuse behavior as well as drawings

Authors can combine pumps into stations and stations into plant diagrams. Each instance retains its own bindings, interaction state and pending edits. Changing a frequency draft on one pump must leave every other pump untouched.

A reusable component can be previewed or run on its own when its requirements are met. A scene can participate in a larger composition. “Scene” describes the author's task and the role of a running view. Whether scenes and components share a technical representation remains open.

### Give visual and text authoring equal standing

Use the canvas for geometry, direct manipulation and composition. Use visual controls for routine settings. When a small expression is clearer than a complex form, make the expression easy to write, inspect and preview.

A project must have a complete, documented text representation that people, external tools and AI assistants can read and generate. An engineer can adjust a layout visually, a tool can update bindings across many instances, and the engineer can reopen the result without losing valid behavior. Visual edits must preserve valid text-defined content outside the controls' expressive range.

| Authoring element | Responsibility |
| --- | --- |
| Document | Describes project structure, drawings, component definitions and instances, layouts, resources and references to behavior. |
| DSL · L1 | Expresses data references, bindings, conversions, arithmetic and conditions. |
| DSL · L2 | Describes relationships between values and visual properties, animation, event responses and simple local interaction state. |
| Custom scripts · L3 | Provide an extension path for complex logic in an established programming language, subject to runtime permissions, state and lifecycle rules. |

The DSL is a small declarative language for dynamic visual behavior. A blink interval belongs in it. Request timeouts, retries, device state recovery and business workflows fall outside it. A reusable control can manage its own pending interaction so scene authors can use it directly. Custom scripting remains separate from the DSL.

### Support standalone and embedded use

| Capability | What it lets people do |
| --- | --- |
| Designer | Draw, compose, bind, edit DSL, simulate inputs, preview and diagnose behavior. |
| SDK | Create and inspect projects programmatically, integrate graphics and extend supported capabilities. |
| CLI | Check, preview, build and run projects from a terminal or automated workflow. |
| Runtime | Load and render a work, execute its behavior and manage dependencies, state, events, scheduling and resource lifetimes. |
| Component libraries | Organize and reuse industrial graphics, their interfaces, behavior and required resources. |

These are user-facing capabilities. Packaging and module boundaries remain open. Browser-based authoring and execution are the initial platform focus. Hosts should be able to embed a component or scene with minimal language and framework requirements. Integrating authoring tools into a host is also a design goal. Its scope needs feasibility research.

### Update works independently of the host

A work is the content selected to run. When a compatible Runtime and the required resources are already available, supplying the work alone should be enough. A host may read it from a file, a database, a network response or memory. Standalone use requires no Designer or separate playback product.

An engineer can add a station, change a binding or revise an animation and load the updated work **without rebuilding or redeploying the host application or Runtime**. The work itself may need validation, compilation or preparation. When a revision requires an unavailable capability, the host must be able to identify what is missing. Seamless replacement of an active session and migration of live state remain open questions.

A portable build can bundle definitions and resources. A work must declare any dependencies the environment needs to supply. Users choose how to distribute, deploy and operate their works.

## 2. Product boundaries

DSJ owns the industrial graphic and its interactions. The host owns the surrounding application. External systems retain authority over equipment and business operations.

| Within DSJ | Outside DSJ |
| --- | --- |
| Draw a process diagram, open an equipment panel and emit a request to view device details. | Implement application routing, equipment records, forms and work orders. |
| Display supplied trends, support a time-range selection and communicate the selection to a host. | Define analytical datasets, aggregate business metrics, maintain history and produce reports. |
| Map supplied alarm status to a visual indication. | Own the alarm lifecycle, escalation policy and notifications. |
| Collect a setpoint, submit a request and display feedback. | Authenticate users, authorize and execute commands, enforce interlocks and control the process. |
| Create libraries, resolve dependencies and build portable works. | Operate a marketplace, sharing service, distribution network or hosting platform. |

A scene can ask to show device details. The host decides whether to open a page, display a panel or leave the intent unhandled. DSJ need not know the host's routes.

## 3. Design principles

**Preserve the meaning of industrial data.** Configuration, measurements, derived values, unavailable data, requests and feedback have distinct meanings. A missing measurement must never silently become a default. If a tank's high limit is unavailable but the level is valid, keep showing the level and make the unavailable comparison clear.

**Make behavior inspectable.** An author should be able to find out why the tank is red, which rule controls its fill and which source supplied the value. Visual configuration and equivalent DSL must agree. Preview, standalone execution and embedded execution should produce the same behavior under equivalent inputs and capabilities.

**Keep state and effects predictable.** Separate authored definitions, prepared results and live instance state. A view that closes or changes its bindings must release its resources. Late feedback from a former binding must not change a new instance.

**Design for visual range from the beginning.** Start with practical 2D drawing, composition, interaction and continuous data-driven animation. A pipe can express flow direction, speed and color at the same time. Authors should have room to create anything from sparse process diagrams to richly animated equipment while preserving legibility and truthful feedback.

Advanced features can arrive incrementally. **Their feasibility and extension costs must influence the first technology choices.** Evaluate paths, clipping, masks, blending, effects, editable vector import, custom rendering and mixed 2D/3D work before accepting constraints that would make later expansion costly. The first release can cover a smaller set of effects.

**Compare future capabilities as seriously as initial effort.** Evaluate established drawing approaches alongside GPU vector rendering and real-time scene engines. Test whether an author can still edit a curve, bind data to its appearance and reuse the result after adding advanced effects. Explore how 2D graphics could interact with 3D space, including occlusion and selection. Additional engineering effort is justified when evidence shows that it enables valuable creative work or avoids a costly redesign.

## 4. Open questions for technical research

| Question | Evidence needed for a decision |
| --- | --- |
| How much visual range can each candidate support? | Distinguish native support, public extensions, substantial custom work and hard limits. Demonstrate the uncertain cases, including a clipped animated tank and many independently changing components. Identify what would require replacing core parts. |
| How should the DSL execute? | First investigate compiling to the scripting language and sharing its execution engine. Compare alternatives on diagnostics, traceability, isolation, performance and deployment. Keep compilation, script execution and application runtime responsibilities distinct. |
| How should authoring and integration work? | Show a text–visual editing round trip, a device-free component, a scene bound to host resources, and integration into a host using a different framework. Compare embedding the full Designer with exposing selected authoring capabilities. |
| How much headless execution is useful? | Automated checking and building are required. Compare options for behavior verification and image generation, including a headless browser. Whether DSJ needs a separate execution environment remains open. |
| What should be shared across visual environments? | Explore mixed 2D and 3D use without forcing a common geometry model. Defer mobile presentation until a suitable operator workflow is understood. Native desktop products are outside current scope. |

Technology, document format, scripting language and internal models remain open. Compare candidates against the same authoring, integration, telemetry, rendering, maintainability and deployment needs. Prior work supplies scenarios and failure cases. It carries no default compatibility obligation.

## 5. A scenario for reviewing the vision

An engineer creates a pump from a drawing and simulated inputs. A colleague uses it twice in a station and places that station twice in a plant. A tool updates the four bindings in text. The engineer reopens Designer, adjusts the pipe layout and checks the result.

In the embedded view, an operator submits 32.5 Hz for the east station's right pump. The host rejects the request. Only that control shows the rejection. The west station's right pump still holds its unsent 24 Hz draft. Neither pump's measured frequency changes because of the request. The operator can see what happened without knowing how the host talks to the equipment.

That is the value of DSJ in one workflow. The drawing, its behavior and the author's work survive reuse, editing and integration. The plant remains under the authority of the systems responsible for it.
