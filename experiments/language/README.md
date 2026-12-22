# Write and check a water station

[Research report](../../docs/research/domain-language.md) · [Previous examples](../authoring/README.md) · [Capability descriptions](catalog.json) · [AI replies](replies.json)

Three candidate **sources for one work**. The file extensions, notation and tools are disposable research choices. Start at Station, find p2, then follow its drive through Branch to Pump. Try changing `b.rpm` to `c.rpm` without touching the middle pump's flow or valve.

| Look for | A · [JSONC](water.jsonc) | B · [object language](water.dsj) | C · [YAML with separate wiring](water.yaml) |
|---|---|---|---|
| Vessel, clip, named fraction and independent limit | [Tank](water.jsonc#L7) | [Tank](water.dsj#L11) | [Tank](water.yaml#L5) |
| Local rotor, state labels, inspection intent | [Pump](water.jsonc#L23) | [Pump](water.dsj#L39) | [Pump](water.yaml#L20) |
| Measured valve position | [Valve](water.jsonc#L45) | [Valve](water.dsj#L82) | [Valve](water.yaml#L44) |
| Reusable flow material | [Current](water.jsonc#L55) | [Current](water.dsj#L95) | [Current](water.yaml#L53) |
| Pump, valve and discharge assembly | [Branch](water.jsonc#L65) | [Branch](water.dsj#L109) | [Branch](water.yaml#L63) |
| Three placements and their sources | [Station](water.jsonc#L82) | [Station](water.dsj#L140) | [Station](water.yaml#L86) |
| Specialist view with separate readings | [Section](water.jsonc#L98) | [Section](water.dsj#L172) | [Section](water.yaml#L108) |
| Entry, settings and event routing | [Transfer](water.jsonc#L114) | [Transfer](water.dsj#L205) | [Transfer](water.yaml#L126) |

![Two reduced frames generated from the candidate definitions at four and nine seconds](proof.svg)

## Try an edit

From the repository root, with Node 22, npm and Git, run

```sh
cd experiments/language
npm ci --ignore-scripts
npm test
node study.mjs check water.dsj
node study.mjs inspect water.dsj
scratch=$(mktemp -d)
node study.mjs edit dsj rebind > "$scratch/changed.dsj"
node study.mjs preview "$scratch/changed.dsj" > "$scratch/changed.svg"
printf '%s\n' "$scratch"
```

Open the SVG in a browser beside [the original](proof.svg). At 4 s the middle shaft should change from 1010 to 600 rpm, with the meter still at 55 m³/h. Change `c.rpm` in p2's drive to `b.flow` in the copy and check it again. The checker should exit unsuccessfully and point at line 160, column 14. Restore a valid reference to preview. The CLI checks supported input and expression types, not whether this particular connection was intended.

`check` and `inspect` accept files with any of the three extensions. Inspection prints expression targets, inferred types, references and zero-based UTF-16 ranges. Diagnostics use one-based lines and columns. `preview` is specialized for Transfer with the supplied examples. The two stills compare **source behavior**, using a simple SVG adapter with extra headings and branch labels. It draws a reduced stroke and a missing-section message. Neither a shader nor the external model runs here. See the [previous cutaway](../../docs/research/water.md#b--a-view-inside-p-101) for the rendering work.

`edit` uses the bundled fixture as input. Choose `jsonc`, `dsj` or `yaml` and one task. The result goes to standard output. Compare with the original in a text editor or Git.

| Task | What to inspect |
|---|---|
| `move`, `ink`, `bend` | p2 moves down ten units, only p2 changes rotor color, or the shared discharge changes curvature. The same time series still drives the motion. |
| `rebind` | One drive switches to c. The other branch inputs stay connected to b. |
| `rename` | Pump.speed becomes shaftSpeed in the declaration, two expression reads and the Branch caller. The comment, speedReadout and Section.speed are outside this rename. |
| `extract` | A separate Rotor definition receives speed and ink, taking the wheel and its pivot with it. The extraction boundary was chosen manually. |
| `region` | Generate a Region work with 24 Station placements and 72 pump occurrences. They intentionally share three simulated sources. |
| `batch` | Rename Station.b to center across Region and Transfer. Check the declaration, two local reads and 25 callers. |

## A short writing guide for candidate B

A file declares records, components, materials and works. Each declaration opens with its kind and name. A record describes a group of measurements. A component can contain primitive graphics and placements of other definitions. A material collects appearance and motion. A work names an entry. Use the following small component as a starting point. Append it to a copy of [water.dsj](water.dsj) and run `check`. It will be checked even before you place it.

```text
component Meter {
  input pressure: MPa
  Text label {
    at: [12, 40]
    text <- show(pressure)
    missing: "NO DATA"
  }
}
```

- Use one statement per line, with the opening brace on the declaration line and a closing brace on its own line. Use `//` on a separate line. Indentation is for reading. Use simple letter-led names here. The reader has no import or namespace grammar.
- Inside a definition, expose `input speed: rpm`, `option ink: color = "#137856"`, `anchor out: [64, 32]` or `event inspect`. A named calculation such as `value fraction: number <- clamp(level / capacity, 0, 1)` may refer to inputs, options and earlier values.
- Write `Type localName {` to place an object. Use `property: literal` for fixed content, `property <- expression` for a relationship and `on event -> exposedEvent` for forwarding. A right-hand name belongs to the enclosing definition. Thus `ink <- ink` passes the owner's ink to the child. A dynamic value has one writer.
- Use JSON-style literals for static fields, including pairs and boxes. The small expression subset accepts references, one record member, literals, multiplication by a scalar, division of like units and `>=`. It checks both arms of `choose` and reads only the selected arm at execution. No assignments, arbitrary calls, loops or scripts.
- `m3` is measured volume, `m3h` is signed flow, `rpm` is signed shaft speed and `MPa` is pressure. `show` adds a unit, `clamp` bounds a ratio, `spin` and `travel` convert measurements to display rates, `light` scales intensity and `bend` displaces a curve control. Null propagates through affected calculations. Text has an explicit missing label. Unavailable liquid is hidden and motion holds through a gap.

The same expression checks apply to A's `bind` fields and C's `wires` entries. C uses explicit maps, sequences and scalars. Aliases and custom tags are outside this trial. [catalog.json](catalog.json) supplies required fields, events, extension versions and fallback names. The checker recognizes a subset of possible source spellings and validates these fixtures. It does not certify arbitrary input, path syntax, typography, installation, script safety or correct device choice.

## Reproduce the evidence

[Readers](read.mjs) retain positions in the original text. [Checking](check.mjs) walks allowed expression nodes and resolves units and references. [Replay](replay.mjs) uses the existing [water measurements](../water/trace.mjs), converts storage percentage to m³, introduces independent running feedback, holds the first valve open at 4 s and withdraws the tank limit at 9 s. Each observation lasts one second. The previous rate advances the phase to each quarter-second boundary. The test covers 0 through 11.75 s. An angular rate is deliberately slowed for display.

[Edits](edits.mjs) and [checks](study.mjs) compare parsed models, every baseline frame, routed inspection targets, the SVG bytes, edited models, selected edited behaviors and failed inputs. The proof is checked against the committed file. `node study.mjs preview water.dsj` emits it again. The fixture uses Node 22.23.1, Git 2.56.0 and the versions in [package-lock.json](package-lock.json). No browser or AI dependency is needed for this replay.

### Independent model completions

[trial.mjs](trial.mjs) contains the compact instructions, extracted examples, exact chat wrapper and inference arguments. [replies.json](replies.json) contains all 15 completions with prompt hashes, stripped of surrounding whitespace and the CLI end marker. [grade.mjs](grade.mjs) removes at most one outer Markdown fence, wraps snippets for the relevant reader and checks the resulting definition in its library. It compares the complete proposed declaration change with an expected model and replays matching candidates. The model never executes code or writes to the repository.

```sh
node trial.mjs dsj example
node grade.mjs
```

A fresh inference run is optional. Use the CPU `llama-completion` executable and adjacent libraries from [llama.cpp b7620](https://github.com/ggml-org/llama.cpp/releases/tag/b7620) and the single [Qwen2.5-Coder-1.5B-Instruct Q4_K_M file](https://huggingface.co/Qwen/Qwen2.5-Coder-1.5B-Instruct-GGUF/tree/f86cb2c1fa58255f8052cc32aeede1b7482d4361). Keep both outside the repository. Set `LLAMA_COMPLETION` and `GGUF` to their local file paths. The trial used Linux x86-64, four CPU threads, seed 19, temperature zero, a 2,048-token context and at most 460 generated tokens per reply. Run

```sh
scratch=$(mktemp -d)
node trial.mjs collect "$scratch/replies.json"
node grade.mjs "$scratch/replies.json"
```

Each prompt starts a fresh process. `create` and `example` ask for the same new Meter without and with a Valve example. `edit` requests a complete revised Station. `repair` supplies the failed intent check and asks only for the known replacement. `diagnose` supplies a type diagnostic and record description without naming the replacement. These last two prompts ask different questions. The runs measure a small model following these exact prompts, not an agent navigating a real repository. Results can vary with model and platform.
