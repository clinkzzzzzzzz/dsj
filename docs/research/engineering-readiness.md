# DSJ engineering readiness

**Phase III complete · Assessment revised 26 December 2026 · Engineering direction approved 28 December 2026**

[Product Vision](../product-vision.md) · [Accepted directions](../research-directions.md) · [First engineering milestone](first-milestone.md) · [Reproduce the handoff](../../experiments/transition/README.md)

[Owner decisions](../research-directions.md#phase-iii-decisions) · [Evidence](#what-happened-at-the-handoff) · [Architecture](#one-work-across-the-product) · [Technology choices](#technical-starting-point) · [Readiness by area](#what-can-start-and-what-must-wait)

**After independent review.** The [six concerns and five reproductions](architecture-review.md) narrow what the [first proposal](https://github.com/clinkzzzzzzzz/dsj/blob/409ac7de3ee0bad4f19b2515dc811795aaa114b8/docs/research/engineering-readiness.md) established. The browser picker violated the separately tested replacement policy. The original editing and observation checks missed a wrong-target undo and assumed an already assembled sample. [New trials](../../experiments/transition/review/README.md) preserve these cases. The recommendations below incorporate the corrections.

**Ready for Phase IV — Formal Product Engineering.** Build a small browser kit with which one engineer can author a moving pump, another can rebind it in a repeated station, and a developer can load the changed work into an unchanged application. Include a real visual edit, independent text edit, device-free preview, headless build and an operator interaction with simulated feedback. Deliver that workflow before expanding the component inventory.

The project is ready to build this capability. It has no product implementation to ship. At [the merged baseline](https://github.com/clinkzzzzzzzz/dsj/commit/207db34d49bb78ee475fe44ccc1cf62cbfd7743d), the repository contains the license, documents and six experiment families. There is no shared product build, editor, installed Runtime, compatibility suite or supported host contract. Those are engineering deliverables. Another broad survey would provide little evidence about their most important risk, which is losing the meaning of a work as it passes between tools and environments.

## Approved architectural decisions

The owner approved the revised direction in [PR #7](https://github.com/clinkzzzzzzzz/dsj/pull/7) at [`82ff7c1`](https://github.com/clinkzzzzzzzz/dsj/commit/82ff7c1251524bfef8085f3900a9536b237482ec). The [decision record](../research-directions.md#phase-iii-decisions) defines the scope of approval. This report explains the tradeoffs. Proposed mechanisms, alternatives and questions about expanding scope remain available for engineering judgment.

| Decision | Approved direction after review | What could warrant a wider scope |
|---|---|---|
| **1 · Milestone** | Keep the desktop-browser [four-pump handoff and tank](first-milestone.md#the-demonstration). Add a small unfamiliar non-equipment task chosen by another author, a hosted binding edit and two distinct simulated observation contracts. | The extra checks expose special cases in tools and hosts. A need to import commissioned artwork would call for real artwork and import fidelity checks. |
| **2 · Authoring and delivery** | Preserve source associations across one coherent editable project revision, possibly many files. Support independent SDK creation and editing of a semantic Document. Rebuild and validate the selected Work for compatible environments. | A guarantee of long-lived compatibility would require migration and provider evidence. |
| **3 · Operational boundary** | Retain simulated observations and requests, host authority and explicit restart with visible recovery. Check the actual candidate before teardown. Give each load attempt, inspection and operation its own response rules. | A failed restart may leave a stopped view. Uninterrupted upgrades, live writes or arbitrary code would trigger the [additional conditions below](#what-can-start-and-what-must-wait). |
| **4 · Graphics** | Keep editable planar graphics. Test that hit, focus and geometry semantics survive independent views and display changes. Start provisionally with SVG and HTML. | If ordinary paths must enter shared depth, test that scene before fixing the graphics interface. A bounded spatial view remains an option. |

### What carries forward

I reviewed the six merged investigations and their PR discussions against the [decision record](../research-directions.md). I found no contradiction that requires reopening an accepted direction. Several earlier technical preferences need narrower scope.

| Research | What governs the first build | What the evidence leaves open |
|---|---|---|
| [Technology](https://github.com/clinkzzzzzzzz/dsj/pull/1), [authoring](https://github.com/clinkzzzzzzzz/dsj/pull/2) and [language](https://github.com/clinkzzzzzzzz/dsj/pull/3) | Prefer a dedicated declarative language. Give visual authors, text authors and agents the same Document meaning. | The earlier Player proposal, successive renderer preferences and candidate grammars remain historical alternatives. |
| [Components](https://github.com/clinkzzzzzzzz/dsj/pull/4) and [values](https://github.com/clinkzzzzzzzz/dsj/pull/5#issuecomment-8022098045) | Keep placement, exposure, history ownership, evidence, one-way supply and edit authority distinct. Support public composition. | The [follow-up correction](https://github.com/clinkzzzzzzzz/dsj/pull/5#issuecomment-8021420042) left Property representation open and withdrew blanket rejection of potential dependency cycles. |
| [Behavior](https://github.com/clinkzzzzzzzz/dsj/pull/6#issuecomment-8088631798) | Allow a reusable response without a drawing. Preserve the evidence, continuity and authority needed to explain consequential choices. | The [delayed competition case](behavior-authoring-and-cooperation.md#one-selection-two-authorized-replies) rules out relying on a synchronous conflict check. It leaves multiple valid cooperation policies. |

## What happened at the handoff

The [earlier plan](technical-plan.md#5-architectural-alternatives) contrasted an extended graphics document, live definitions and a compiled work. The last two can coexist. A developer can load checked definitions as data and prepare fast local structures on demand. The important decision is **what must cross the host boundary when the work changes**.

I connected [the language example](../../experiments/language/water.dsj) and [the twin stations](../../experiments/composition/twins.dsj) at the merged revision. I changed just the east station's right shaft to use a conditional backup and moved the east placement. I compared ahead-of-time JavaScript functions with a data tree evaluated by installed JavaScript operations. The two browser hosts used the same diagnostic projection. Only the generated module route accepted new executable content, from the test server. The data route used a local file.

![The reduced inspection panel in a React host after the work-only change](../../experiments/transition/panel.png)

At four seconds the two right pumps still show the same 55 m³/h. East now shows 600 rpm and west 1010 rpm. The browser panel deliberately keeps the four cards in fixed positions. The Node checks compare the underlying positions as well as values and routes.

| Verified in this study | Implication and limit |
|---|---|
| [Ordinary JSON serialization](../../experiments/transition/handoff.test.mjs) lost the old program map and callable getters. Explicit preparation carried six reachable definitions and 28 expressions. Both deliveries matched the earlier replay across 576 comparisons of 40 marks and four routes. | Define a deliberate exchange of meaning. Both paths used the earlier traversal and motion logic. This measures neither independent correctness nor a speed advantage. |
| In [plain HTML and React](../../experiments/transition/browser.mjs), changing a served module's bytes and importing the same URL again in the same page kept 1010 rpm. The server saw only one request to that URL despite `no-store`. A distinct URL gave 600. Both hosts took the local data update offline and showed 600. | A trusted deployment can publish immutable versioned modules. Files supplied by a host need no new executable origin with the data route. The [HTML module map](https://html.spec.whatwg.org/multipage/webappapis.html#module-map) distinguishes module requests by URL and type. HTTP cache policy alone cannot give an edit a fresh identity. |
| Each host matched 48 projected frames, retained the panel on a missing mandatory capability and ignored an inspection reply from a retired session. Five installs produced five setups and stops in plain HTML and ten of each in React development [Strict Mode](https://react.dev/reference/react/StrictMode). | These sequential loads cover one observer per setup. [Overlapping loads and same-session replies](architecture-review.md#five-checks-against-the-reviewed-revision) violate the current-selection policy. [Closing during a read](architecture-review.md#closure-during-an-outstanding-read) can undo cleanup. The original counts say nothing about graphics memory, a long-running site or a full embedded editor. |
| The [replacement trials](../../experiments/transition/lifetime.test.mjs) exposed a cost of preserving the old session. Four old handles plus four new ones needed eight during overlap. With capacity four the new work could run after stopping the old one, but acquisition failure then left no live session. | Start by checking requirements before stopping and provide an honest restart. Requiring uninterrupted fallback would impose a new host resource contract. |

### The most important failure passed the equivalence check

The revised expression chooses between two real numbers in the simulation. With an explicitly unavailable selector the result is unknown. **Leave the required selector out of a full observation and both the old replay and the data projection show 1010 rpm.** The fixture only recognizes explicit null as unknown. After one second of that error the selector becomes known and both readings show 600 rpm. The illustrated positions remain **101° apart**. No compiler choice can repair an input contract that silently treats missing evidence as false.

This is a deliberately incomplete producer, outside the old fixture's expected input. The implication for engineering is concrete. Distinguish an unsupported source contract at binding time, a missing field in a purported complete snapshot, a delta that leaves an established value untouched, an explicit observation loss and an omitted optional setting. Check actual incoming data before evaluating expressions. After a gap or rebind, require a fresh baseline before applying dependent deltas. Preserve the reason for uncertainty where permitted. The [eight hand-calculated cases](../../experiments/transition/shaft-cases.json) provide an independent expectation for motion and reads. A matching final image or two implementations sharing the same mistake would miss the error.

The [full reproduction notes](../../experiments/transition/README.md) distinguish the direct checks, browser measurements, model comparisons and their limits. The harness knows these fixtures, accepts trusted files, and omits the plant renderer, device protocols and operational control. **Reuse its questions and expected results. Build product code independently.**

**Correction on deltas.** The original test merged fields before calling the evaluator. It tested the merged result only. In the [new stream trial](../../experiments/transition/review/streams.test.mjs) an adapter receives raw deltas and owns a baseline for one binding. Recovery requires explicit evidence under that host's contract. The [three different histories](architecture-review.md#who-owns-a-baseline) illustrate why simply comparing the final reading is insufficient.

## One work across the product

Start with a single repository and a small set of library functions used by every entry point. Give each piece of information one place where an edit can originate. Make the change from one revision to another explicit.

```text
     Designer, SDK, CLI or agent
                  │ edit an identified revision
                  ▼
     project source, assets and dependency pins
                  │ resolve and check source, assets and dependencies
                  ▼
     Document ◄── SDK construction      (emit and reopen to persist)
                  ├──► inspect and plan edits with source associations
                  │ select an entry and its dependencies
                  ▼
     work data + requirements + origins
                  │ check against host capabilities and prepare
                  ▼
            running session ◄── observations, input and feedback
                  ├──► display and hit geometry
                  └──► named intents for the host
```

The diagram describes responsibilities. Preview can skip writing a file and still use the same checks, preparation and session behavior. A host can supply bytes from memory, storage or an application response. No service, distributed transaction, universal scene tree or public intermediate language is required.

### Author and edit

- **One editable project revision.** Prefer a small dedicated declarative language covering static structure and dynamic relationships. Keep the original files, comments, tokens, ranges and pinned resource associations. Document represents the resolved meaning. The SDK can construct, inspect, change and check a Document in memory, then emit a project whose meaning survives reopening. When editing existing text, preserve unrelated content. Keep an incomplete draft separate from the last checked revision and label a stale preview.
- **Share meaning through queries and checked changes.** Let people and tools resolve a property, its effective supplier, possible inputs, authority, callers and edit scope. Identify the expected revision, public target and previous association before applying a change. Reparse and recheck the affected work. Refuse or re-resolve when a concurrent change invalidates the intended target. Preserve untouched content including valid expressions outside the inspector. Allow unsupported content to remain in source with diagnostics. Never silently run or strip it.
- **Use explicit roles internally where they make checks simpler.** An input, default, local draft, computed read and public contribution can share inspection without identical storage or powers. Local declarations and scoped references are enough initially. Pin the selected definitions, assets and provider requirements. Introduce independent library distribution only after a second project actually needs it.

A visual edit, a command and an undo all need the same [project and target checks](architecture-review.md#1-source-and-document). Start by refusing an inverse against a different project revision. Keep the prior change available to inspect. A new edit can re-resolve the affected uses and ask for confirmation of any ambiguous association. Check all affected files and callers together before publishing. If storage cannot commit a coordinated edit safely, use a new revision in a separate location or refuse that operation.

The [authoring comparison](authoring.md) found a clean merge of a placement and a pipe edit in structured source where annotated artwork conflicted. The [three language candidates](domain-language.md#what-the-experiments-established) then agreed across the tested examples. Neither result chooses a final grammar. Start with small full-file reparses and targeted source patches, and reconsider incremental parsing on measured edit delays. Keeping SVG as the source would buy external drawing tool access while making native inheritance, geometry rewrites and instance behavior part of DSJ's lasting language. Retain linked artwork and a deliberately converted editable subset as future options.

### Build and admit

Make builds deterministic over the selected entry, source revisions, exact transitive dependencies and declared feature versions. Start with local files and explicit references. Produce a data-only work containing reachable definitions, typed operations, assets or immutable references, required capabilities and enough correspondence for diagnostics. Keep a separate editable project. The host may exclude source details from deployment. Keep credentials, live readings and drafts outside both. Do not resolve an installed “latest” while running a previously checked build.

Version the language, the delivery reader and provider promises independently where they can change independently. Start with one supported combination and diagnostics on incompatibility. Pin examples and upgrade tests before promising backward compatibility. Reject an unsupported mandatory feature before starting subscriptions. Use an explicit reduced representation only if the promised task survives. A missing spatial inspection cannot be silently replaced by numbers. A known meter temporarily without data should normally leave independent meters working.

A build is no authority to execute. Validate the actual delivered data, required references and expression operations again at the receiving boundary. Limit expansion, assets and work per activation. Resolve logical ports with host-supplied descriptions and permissions. Inspecting a catalog, parsing and building should perform no operational action. Grant a separate right for requests. This admission check is product work still to build. The experiment checks only a synthetic panel requirement.

The [expanded trial](../../experiments/transition/review/hosts.mjs) delivered six pumps with a new conditional to both hosts. A two-slot sorting display then computed correctly and loaded into an empty panel. Identify the actual task, drawing and interaction requirements of the selected entry. Reject missing or duplicate programs, inconsistent references and even dormant unsupported operations. A successful first frame cannot establish [delivery completeness or startup readiness](architecture-review.md#admission-and-restart).

### Run and explain

Use these distinctions even if several collapse to one index in a prepared array.

| Question | Identity and evidence needed | Failure if conflated |
|---|---|---|
| What was edited? | Source revision, declaration and public relationship, with source ranges valid for that revision. | An edit at a still-valid index can address a [different station](component-composition.md#a-correct-token-in-the-wrong-station). |
| Which drawing or response? | Entry and path of stable uses, including nested behavior uses. Keep the placement frame, order and public interaction distinct from the definition. | Two placements of the same definition share a draft or a clock accidentally. |
| Who can still act? | Mounted session, binding lifetime, activation or pending choice and request correlation where needed. | A new binding called A accepts an old A reply. A response that carries elapsed time inherits obsolete authority. |
| What did the operator see? | Published observations and revision, relevant time, contributing effects and hit geometry. | A later view cannot explain a [selection through a removed effect](behavior-authoring-and-cooperation.md#removing-an-effect-can-leave-a-decision-behind). |

No requirement follows for globally permanent IDs on every mark. Use explicit local names for addressable uses, maintain correspondence during controlled edits and treat an unresolvable change as fresh. Share immutable preparation freely. Keep local histories independent unless the author names a shared owner. A component supplies placement. Public reuse, defaults and requirements also apply to nonspatial responses. Scene is the role of a supplied entry.

Start with a simple reference evaluation over an admitted input group and a controllable monotonic clock. Preserve measurement origin, source time, quality, precision, unit and freshness needed for the task separately from receipt time and animation time. A host batch is insufficient proof of simultaneity in the plant. Advance history through meaningful changes even between paints. Permit coalescing only where a skipped observation, event or effect cannot change the promised result.

Check both sides of a conditional for validity, read only the active side and record actual dependencies where needed. Begin with acyclic expressions and conditional dependencies whose safety can be demonstrated under a stable selector. Diagnose unresolved instantaneous recursion. Prior state and geometric constraints have different meanings. Neither should be hidden behind automatic one-frame delays. Record a changed source association even when the number stays equal. Start with recomputation where small, then profile invalidation against the reference.

Separate observation, local changes, decisions and outward effects. Prefer one owner for a simple action. For contributions, name the public combination, frame, eligible participants and failure or withdrawal rule. A gesture and a later reply can share a decision even across turns. Preserve its evidence and determine when it closes before dispatch. Recheck permission, binding and target, correlate feedback and retire callbacks before cleanup. Scope an explanation to evidence retained and allowed. An operator needs a truthful status. A maintainer may need the originating source range, missed alternative and reason for rejection.

**Replacement policy for the first milestone.** Identify the newest explicit load attempt at selection time, before any asynchronous read. Track the visible work separately. Only the current attempt may publish a success, a failure or a status change. On rejection keep the prior authorized view identified. Retire older attempts even when the newest fails. After admission, explain the loss of local state and explicitly restart. If reacquisition fails, display unavailable or stopped and offer a fresh load of a known revision. Never promise rollback of sent requests. Test the [six load orders](../../experiments/transition/lifetime.test.mjs) through the actual picker, including late errors and disposal.

**Closure ends the right to publish.** Even the newest pending choice becomes obsolete when its view closes. Test [delayed completion after unmount](first-milestone.md#recheck-the-review-failures-in-the-product) through both hosts. A zero observer count at teardown alone misses later acquisition and stale status changes.

For a current-selection inspector, associate a reply with the selected occurrence and its request even when revisiting the same target. For submitted operations, preserve separate correlated outcomes. For observations, designate one owner of reconstruction from partial inputs and reestablish evidence after gaps, permission changes or rebinds. The [host comparison](architecture-review.md#5-host-integration-and-observation-ownership) explains where the contracts differ.

## Technical starting point

The [initial technology direction](../research-directions.md#approved-initial-technology) is approved for the first milestone. The parser, file encoding, evaluation strategy, UI framework and other implementation examples below are suggestions. The team can revise the technical choices on evidence within the approved boundaries.

### Language and execution

Use strict TypeScript, ES modules and one npm workspace with a lockfile. Build the checker, edit operations and runtime logic as importable libraries. Use a supported [Node LTS](https://nodejs.org/en/about/previous-releases) for the CLI and checks, and a browser for actual image and interaction tests. Pin the exact tools in the first engineering change. Require runtime validation of files and host data since [TypeScript annotations are erased](https://www.typescriptlang.org/docs/handbook/2/basic-types.html). JavaScript remains the integration boundary for hosts.

One language across browser and tools reduces the number of implementations that must understand a revision. The [JavaScript fixtures](../../experiments/language/README.md) give a working reference for that choice. They do not measure the team's TypeScript productivity. Plain JavaScript would have a smaller build and weaker static help with the distinction between authored, admitted and live data. A native or Wasm core could help with measured geometry or evaluation costs, or serve a required non-browser host. It would add a boundary for frequent reads, edits, errors and memory ownership before we know the bottleneck. Introduce it behind a measured operation if needed.

Use a small parser that retains tokens and source ranges. Begin with declarations, nested placement, typed ports, literal and bound properties, quantity checks, lazy choices and named visual responses. Keep the first delivery inspectable as versioned structured data, for example a JSON envelope with closed operation tags. Compile to those operations during build, check them on load and bind to installed functions. A cheap initial implementation can use the checked expression tree directly. Avoid shipping a second authoring compiler inside every display.

Keep the vocabulary of one delivery version bounded while allowing new combinations in authored libraries. [The hold indication](architecture-review.md#3-expressiveness-and-execution) shows where a present-value rule needs history. Separate what the author can express from whether the evaluator uses installed functions or generated code. Revisit compilation with a measured workload and preserve the distinction between checked behavior and script privileges.

| Alternative | Why take it seriously | Decision for now |
|---|---|---|
| Load editable source and compile inside each host | One persisted format and excellent local diagnostics. | Useful in Designer. A thin viewer would inherit parsing, resolution, compiler versions and more startup failure modes. Keep work preparation available off-host. |
| Generate JavaScript for the DSL and share its engine with scripts | The generated route worked for trusted modules. It may remove repeated interpretation. | A strong option for controlled publication with immutable module URLs. Test it again if measured evaluation dominates and sites accept code updates. This study measured agreement and delivery, with no throughput ranking. |
| Deliver data and execute a finite set of installed operations | Local files worked offline under both test shells. The same handlers can serve headless replay. | Prefer this route. Pay for validating the operations and preserving source correspondence. Keep the encoding private to the experimental release. |
| Full guest scripting engine or custom VM | Potential control over execution and extensibility. | No milestone use requires loading arbitrary code, maintaining bytecode or a second debugger. Revisit with a concrete L3 task and host policy. |

The [original policy tests](evidence.md#source-editing-and-script-loading) and the new browser trial address different questions. The latter permitted installed scripts from the same origin and disabled connections. [Script policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/script-src) and [connection policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/connect-src) govern different operations. Success in this harness confers no permission on a customer site. Keep L3 separate. Start with application-installed, trusted providers only. A declaration describes a requirement. It cannot confine arbitrary code or establish publisher trust.

### Drawing, interaction and embedding

**Start with a single SVG projection and HTML controls.** The first work is small, with editable path segments, text, a clip, a pivot, explicit input targets and diagnostic overlays. Keeping these individually addressable simplifies the first visual editor. Use DSJ's own path and transform values, measurement semantics, picking policy and occurrence identifiers. Build a constrained set of elements from checked content. Preserve authored curves, including [elliptical arcs](https://www.w3.org/TR/SVG2/paths.html). An imported path, flattened display mesh and public attachment can have different accuracy requirements. Keep editable geometry when changing display quality.

SVG's native interaction still needs an explicit choice of [hit surface](https://www.w3.org/TR/SVG2/interact.html), effective coordinate frame, focus handling and keyboard equivalent. Test a moved parent, clipped liquid, overlapping indicators and rotated text. Use ordinary HTML for a draft control. A renderer owns disposable display resources. Recreating one must leave session authority and history under session control.

Generate resource identifiers per mount. Compare explicit hit expectations with the rendered result. In [a second-view trial](../../experiments/transition/review/graphics.mjs) removing a sibling changed the clip used for input when both reused an identifier. Even correct scoping leaves the cost of [rebuilding text, accessibility and picking](architecture-review.md#4-svg-and-what-could-survive-a-change) if the surface changes.

**Why this choice is provisional.** The [first screen comparison](evidence.md#browser-rendering) warns against dense SVG updates. The [water comparison](water-evidence.md#hardware-observations) measured 1.9 ms p95 synchronous work for dense Canvas 2D versus 11.1–11.4 ms for one cached CanvasKit path on the recorded hardware. That comparison excluded SVG and did not measure physical presentation. [Font caching](water-evidence.md#typography-changed-the-outcome) also changed memory behavior. A [stale rotor](graphics-evidence.md#a-stale-color-that-the-frame-timings-missed) escaped timing metrics. Selecting a permanent renderer from a single column would be unjustified.

Use Canvas 2D as the first challenger if a representative trace misses the agreed input or presentation budget after narrowing SVG updates. Budget for text layout, hit indexes and accessibility. Prefer a dedicated vector compositor if demanding clips, typography or materials repay its deployment and resource cost. Reuse the [spatial section](water.md#where-2d-and-3d-should-meet) as a future capability test. A bounded view can own depth, camera, picks and projected anchors. A required inspection must fail clearly if depth is absent. Move toward a shared scene engine if ordinary authored paths must enter that depth stack or sample other surfaces. Require evidence on precision, text, recovery and input before the move. Avoid funding parallel production renderers now.

Expose a small framework-independent browser mount with explicit disposal and scoped callbacks. Keep host adapters responsible for resource descriptions, observation delivery, application navigation and request outcomes. The React experiment is evidence for a foreign host, with no dependence on React in the panel. I would allow a conventional UI framework for Designer panels, keep the actual drawing under one owner and leave the framework out of the SDK. A custom element or separately hosted editor can follow when a customer needs declarative integration or independent deployment. First prove a saved work can travel without Designer. Use the same Runtime to run it from a static page and inside a host.

Also exercise [one hosted authoring task](architecture-review.md#embedding-a-part-or-a-whole) through the SDK. This puts revision ownership and save refusal under a real shell without requiring full Designer integration.

## What can start and what must wait

No unresolved technical question prevents building a controlled, device-free engineering release. Each restriction below has a narrower consequence. These are proposed exit conditions for a scope expansion.

| Scope | Risk of starting on the wrong assumption | Minimum evidence before the commitment |
|---|---|---|
| **Approved for Phase IV** · checker, Document, editing, small visual surface, simulation, preparation and host embedding | Separate implementations can accept different meanings. A canvas demo alone hides drift. | Deliver them together through the [ordered engineering changes](first-milestone.md#order-of-work). Require independent expected results as well as cross-tool comparisons. |
| **Before a stable language, public SDK or library compatibility promise** | Freezing source, defaults, public names, numeric conventions or delivery tags turns early mistakes into migration obligations. | A second project reuses and upgrades a library. Two authors and an external tool make independent edits. One old revision opens or migrates with a reviewed change report. Test a missing dependency and deliberate incompatibility. |
| **Before claiming a supported site or permanent graphics stack** | A persuasive demonstration can fail in the target browser, with real fonts or under dense updates. | Obtain one representative drawing, minimum machine, telemetry trace, host policy and task budgets. Measure interaction tails, image errors, cue recognition, startup and repeated teardown there. Repeat on each materially different claimed host class. |
| **Before live commands or production data claims** | A plausible reading can be false. An obsolete activation can target the wrong equipment. | Confirm identity, units, precision, freshness, ordering and gaps against an actual adapter. For commands additionally require a reviewed authorization and correlation contract, evidence for uncertain outcomes and controlled integration trials of denial, loss and rebind. Hosts retain operational authority and interlocks. |
| **Before arbitrary exchanged code or third-party execution** | A valid work can require unavailable privileges, leak information or never yield. | A concrete extension task, origin and permission policy, effective isolation and resource limits, failure and revocation tests and security review. Data import itself still needs validation and resource limits. |
| **Before seamless replacement or state migration** | An old response can affect a new use. Peak resources can exceed provider capacity. | Match compatible uses, distinguish retained history from transferred authority, test overlap or explicit handoff, partial failure and interrupted gestures with the real host. Keep explicit restart where those guarantees are absent. |

**Conclusion.** The most consequential gaps are at admission, editing and replacement, where agreement between two screens can still hide an error. Begin with [One Moving Mark](first-milestone.md#step-1--one-moving-mark). Use the [acceptance checks](first-milestone.md#acceptance-checks) to verify product behavior and the [open-question map](first-milestone.md#where-outstanding-questions-go) to decide when to investigate further. No permanent technical standard or release acceptance follows from engineering readiness.
