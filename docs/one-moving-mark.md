# One Moving Mark

[Quick start](../README.md#run-the-example) · [Approved Step 1](research/first-milestone.md#step-1--one-moving-mark) · [Engineering decisions](research-directions.md#phase-iii-decisions)

Use Node.js 22.23.1 and npm 10.9.8. Run the commands below from the repository root in a POSIX shell. All generated examples go under `build/`.

## Create and deliver

```sh
npm ci
npm run build
node build/examples/create.js > build/mine.dsj
npm run --silent dsj -- check build/mine.dsj
npm run --silent dsj -- inspect build/mine.dsj
npm run --silent dsj -- build build/mine.dsj build/mine.work.json
npm run --silent dsj -- verify build/mine.work.json
npm run --silent dsj -- run build/mine.work.json examples/trace.json
```

[create.ts](../examples/create.ts) constructs a typed Document from scratch and calls the SDK's `checkDocument` and `emit`. The generated project should match [rotor.dsj](../examples/rotor.dsj).

```text
input shaft: rpm
input reserve: rpm

mark rotor {
  pivot (200, 200)
  tip (200, 78)
  width 14
}

rotate rotor from 0 deg at shaft * 0.1 deg/s/rpm
```

The declarations above show the entire Step 1 language in order. Names are case-sensitive ASCII identifiers of up to 64 letters, digits and underscores, beginning with a letter or underscore. Declare 1–64 uniquely named rpm inputs. The mark has a pivot and distinct tip in local drawing units, with positive width. Positive x points right and positive y points down. The single rotation names the mark, initial angle in degrees, reference to a declared speed and signed visual gain in degrees per second per rpm. Positive rotation is clockwise from the drawn direction. Units must match exactly.

Use whitespace or `//` line comments to separate tokens that would otherwise run together. Comments run to the next line ending (LF, CRLF or CR) or end of file. A number starts with an optional minus followed by digits and may end with a decimal point and one to six digits. Both `from -5 deg` and `from-5deg` work. The minus ends the word `from`, and the unit starts a new word after the number. Write `from 10deg` or `from 10 deg` for a positive angle. The scanner reads `from10` as one word and reports `SYNTAX` when opening the project.

[inspect](../packages/dsj/src/cli.ts) prints the checked Document and a map from fields to source ranges. Look up `rotation.input` to find the bound input and `inputs[0].unit` to locate the first declaration's unit. All successful CLI results use JSON. Errors exit nonzero on stderr. Add `--json` for the diagnostic object. Source offsets are zero-based UTF-16 code units. Lines and columns start at 1, and the end position is exclusive. If a file exceeds the input limit, `INPUTS` points to the 65th `input` keyword.

## Change a literal and a binding

Run `npm start` in another terminal and open [the viewer](http://127.0.0.1:4173/). Select a second to pause there, use the slider to inspect between readings or turn off Loop for a single pass. Inspect Work pauses playback and shows the delivered JSON. The Input trace link opens the simulated observations.

```sh
node build/examples/revise.js build/mine.dsj > build/revised.dsj
npm run --silent dsj -- inspect build/revised.dsj
npm run --silent dsj -- build build/revised.dsj build/site/mark.work.json
npm run --silent dsj -- run build/site/mark.work.json examples/trace.json
```

Reload the page. The same viewer now reads `reserve` at gain `0.2`. At 2 s the mark should sit at 90°. To try only the literal change, edit `build/mine.dsj` in a text editor, change `0.1` to `0.2` and build that file into the same destination. Reload after each delivery. Restore the original with `npm run prepare:demo` and reload. Both `npm run dev` and `npm run build` rebuild the example from [rotor.dsj](../examples/rotor.dsj) and [trace.json](../examples/trace.json).

| Work | 0 s | 1 s | 2 s | 3 s |
|---|---:|---:|---:|---:|
| Original, `shaft × 0.1` | 0° | 60° | 60° | 30° |
| Gain edit, `shaft × 0.2` | 0° | 120° | 120° | 60° |
| Rebound, `reserve × 0.2` | 0° | 30° | 90° | 60° |

**Independent calculation.** For each interval add the previous speed times the gain times the elapsed seconds. At 600, 0 and −300 rpm, the three one-second increments are +60°, 0° and −30°. The reserve speeds are 150, 300 and −150 rpm, giving +30°, +60° and −30° after both edits. At 3 s only the clock advances. The frame identifies the 2 s sample as the origin of the displayed rate. This is illustrative motion. Physical shaft position cannot be inferred from it.

## Reproduce failures

Run this after `npm run build`. The snippet stages broken copies under `build/`.

```sh
node --input-type=module <<'NODE'
import { readFileSync, writeFileSync } from "node:fs"
const text = readFileSync("examples/rotor.dsj", "utf8")
writeFileSync("build/wrong.dsj", text.replace("shaft: rpm", "shaft: Hz"))
const trace = JSON.parse(readFileSync("examples/trace.json", "utf8"))
delete trace.samples[1].values.shaft
writeFileSync("build/gap.json", JSON.stringify(trace))
const work = JSON.parse(readFileSync("build/site/mark.work.json", "utf8"))
work.programs = []
writeFileSync("build/broken.work.json", JSON.stringify(work))
NODE
```

Each of these commands should fail independently.

```sh
npm run --silent dsj -- check build/wrong.dsj --json
npm run --silent dsj -- run build/site/mark.work.json build/gap.json
npm run --silent dsj -- verify build/broken.work.json
npm run --silent dsj -- run build/broken.work.json examples/trace.json
```

| Code | What to check |
|---|---|
| `UNIT` | `build/wrong.dsj` line 1, columns 14–16, points to `Hz`. The required unit is `rpm`. |
| `MISSING_INPUT` | `samples[1].values.shaft` is absent from a complete observation. The other input cannot replace it. Execution stops. |
| `PROGRAM_COUNT` | Both verification and execution require exactly one program for `rotor`. A previous successful build grants no permission to run altered bytes. |

For visible loss, set `shaft` to `null` at 1 s in `build/site/trace.json` and reload. Choose 1 s. The readout shows unknown and the mark holds at 60°. Delete that field entirely and reload to see rejection before drawing. `npm run build` restores the example. A failed CLI preparation leaves the previous Work file in place. Check the exit status before deploying.

## SDK and implementation boundaries

The private [npm workspace](../packages/dsj/package.json) builds strict TypeScript ES modules with no production dependencies. Examples and tools use the same entry points as a developer. The [viewer bundle](../tools/site.ts) imports only Runtime and SVG capabilities. The CLI needs neither a DOM nor a server.

- [Document](../packages/dsj/src/document.ts) is the checked meaning. `checkDocument` accepts ordinary data and returns a detached, frozen value. Use `editRotation` to change an in-memory rule. `emit` produces canonical source for a new project.
- [Source](../packages/dsj/src/source.ts) carries the editable text, file identity and token locations. `openProject({file, text})` checks a whole revision. [revise.ts](../examples/revise.ts) plans targeted changes with `planEdit`. Applying one checks the actual file and full text against the base, patches the initial angle, gain or input and reopens the result to verify intent. Replacing `-5` with `10` in `from-5deg` adds the required space, giving `from 10deg`. Unrelated spelling, whitespace and comments survive. Use the returned project for the next edit. A different revision gives `STALE_EDIT`, even for a comment change. Storage and concurrency belong to the caller. The example writes a separate revision. Canonical emission discards formatting and comments.
- [Work](../packages/dsj/src/work.ts) is a deterministic, data-only delivery for one mark. `prepare` lowers the rotation to the installed `integrate-rpm` operation. Version 1 fixes the drawing, unit and time conventions. The declared input list is the complete host contract, including the reserve input. `admit` checks the actual shape, units, names, target, operation, references and numbers. Unsupported fields, versions and duplicate programs fail. No source, live state, external assets or executable payload is needed.
- [Runtime](../packages/dsj/src/runtime.ts) validates on construction. `observe({at, values})` takes strictly increasing sample times in simulated seconds. Supply every declared input exactly once, as signed rpm or `null` for explicit loss. A bad group invalidates the history and requires a fresh Runtime. `frame(seconds)` projects from the latest observation without accumulating paint-time error. `replay(work, trace)` records 1–10000 observation boundaries and a later `end` time for deterministic seeking. No data freshness or partial-update policy is inferred.
- [SVG](../packages/dsj/src/svg.ts) fits the drawing around its authored pivot. `mount(root, work, trace)` validates the complete replay before adding a surface. `show(seconds)` paints and returns the frame. `dispose()` removes the owned SVG. The [demo](../demo/main.ts) supplies a clock, a reference dial and controls. It cancels pending reads, listeners and animation frames on closure. Replacing Work requires a page reload and starts a new history.

For example, a Node caller can supply data directly after building.

```sh
node --input-type=module <<'NODE'
import { readFileSync } from "node:fs"
import { decodeJson, Runtime } from "@dsj/kit/runtime"
const path = "build/site/mark.work.json"
const runtime = new Runtime(decodeJson(readFileSync(path, "utf8"), path))
runtime.observe({ at: 0, values: { shaft: 600, reserve: 150 } })
console.log(runtime.frame(0.5))
NODE
```

Expect 30° with the original Work. The controlled format uses finite JavaScript numbers. Source literals and [Work and trace JSON](../packages/dsj/src/json.ts) use decimal notation with up to six fractional digits. File readers reject duplicate members and unsupported precision before using decoded numbers. A host supplying already-decoded objects owns information lost during decoding. Geometry, initial angle, gain and readings are bounded by ±1,000,000. Time spans 0–1,000,000 s. Projected angles outside ±1,000,000,000° are rejected.

When both times are representable in whole microseconds, the Runtime subtracts integer microseconds. For example, 999999.999 s to 1000000 s lasts exactly one millisecond. Finer host clocks keep their supplied resolution. Rates and accumulated angles use binary floating point, so fractional results can still have rounding error. The example table uses exact integer expectations. Zero has the same meaning for either sign, including when a negative gain multiplies zero rpm. The Runtime retains turns, the renderer wraps the display and the demo rounds angles to tenths.

## Review evidence and limits

Run `npx playwright install --only-shell chromium` and `npm run check`. Use `npm run format` to format product code. The [CI job](../.github/workflows/check.yml) also uploads the runnable site and evidence. After a local run, compare `build/evidence/{original,initial,gain,rebound}.json` and the corresponding PNGs. The `initial` case edits `from-5deg` to `from 30deg` with the original gain and binding. Expect 30°, 90°, 90° and 60°. The [review image](images/one-moving-mark.png) is the original at 2 s.

- [SDK tests](../tests/authoring.test.ts) cover semantic round trips, revision guards, untouched source, a second drawing and precise diagnostics. [CLI tests](../tests/cli.test.ts) delete the project before replay, compare deterministic builds and check failure output.
- [Runtime tests](../tests/runtime.test.ts) cover hand calculations, independent histories, sparse and dense painting, loss and recovery, invalid clocks, malformed files and damaged Work.
- [Chromium tests](../tests/browser.test.ts) serve a copy of the built site and change only the Work between runs. They check readouts against CLI frames and hand-calculated angles. They decode browser screenshots and probe five bearings 100 units from the pivot, requiring orange only at the expected probe. They also rotate the drawing's starting direction, exercise playback, error recovery and closure during a delayed read. These checks sample the rendered result. They establish neither general visual fidelity nor cross-browser coverage.

This scope is one local file, one rule and controlled simulations in Node and desktop Chromium. The APIs, grammar, Work version and SVG projection are provisional. A multi-file editor will need a broader revision and save contract. Arbitrary content, plant operations, performance budgets and stable compatibility remain outside this evidence.

### What the single mark can establish

- **Input identity.** A frame reports the bound input in `input` and the simulated sample time in `observedAt`. If a host picks a reading before supplying `shaft`, the Runtime has no evidence of that upstream choice. In the [selector example](research/first-milestone.md#one-calculation-independent-of-either-evaluator), changing from `middle.rpm` to `south.rpm` at 600 rpm leaves the number unchanged. [Step 2](research/first-milestone.md#order-of-work) needs to make the actual supplier and the occurrence behind each read inspectable even then.
- **Reuse and history.** Two Runtime instances can run the same Work with independent motion. Step 2 must also demonstrate independent histories for separate placements of one shared definition within a single running Work.
- **Observation evidence.** Every Step 1 sample is complete. A missing input stops the history. An explicit `null` on the bound input holds position and reports unknown. Step 2 needs a declared owner of the baseline for ordered partial updates. Check omission, explicit loss, gaps and recovery against independent snapshots. Recheck overlapping loads, closure and explicit restart when file replacement becomes available.
