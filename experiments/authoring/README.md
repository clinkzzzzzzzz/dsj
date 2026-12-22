# Author the same station twice

[Research and recommendation](../../docs/research/authoring.md) · [Earlier water works](../../docs/research/water.md)

**Two candidate sources for review.** Both describe the same small industrial work. Neither is a DSJ format or an implementation of Designer, Runtime or the DSL. Open the files as text first. Start by tracing the middle pump's speed back to its source.

| Example | Ordered drawing records with separate rules | Native drawing with annotations |
|---|---|---|
| A · Tank | [tank.jsonc](records/tank.jsonc) | [sheet.svg](sheet.svg#Tank) · search for `id="Tank"` |
| B · Pump | [pump.jsonc](records/pump.jsonc) | [sheet.svg](sheet.svg#Pump) · `Pump` |
| C · Station | [station.jsonc](records/station.jsonc) and [valve.jsonc](records/valve.jsonc) | [sheet.svg](sheet.svg#Station) · `Station`, `Valve`, `stream` |
| D · Cutaway | [section.jsonc](records/section.jsonc) | [sheet.svg](sheet.svg#Section) · `Section` |
| One entry using all four | [review.jsonc](records/review.jsonc) | [sheet.svg](sheet.svg#Review) · `Review` |

![Static annotated drawing with three discharge lines, unknown readings, a tank and an unavailable section](sheet.svg)

A browser shows the static drawing above. Open the **source** of [sheet.svg](sheet.svg) to see the other half. SVG draws the groups, paths, reused symbols and placeholder text. The foreign `d:` attributes and elements carry behavior. No live measurements or scripts run. The headings and background are sheet furniture. The record candidate leaves this framing to its viewer.

## Reading the examples

- **Records** use one definition per file, ordered `draw` arrays and locally named items. `use` places a definition. `bind` connects an input to a parent input or field. `set` supplies settings. The entry also describes a logical Train record. This directory is the whole lookup scope. Real reuse would need the Train description alongside Station even when Review is absent.
- **Drawing** uses native `use` references, document-wide fragment IDs, inherited color and a gradient as the shared stroke resource. `d:inputs` gives names and units. Namespaced attributes on a placement supply the matching ports. The native text is also the unavailable label. In a live realization the tank liquid would be shown only for a valid fraction. Color on a Pump placement overrides the inherited rotor ink.
- **Both** have a local downward Y axis and position children by translation. The pipe starts at the placed pump's outlet. The final horizontal segment meets the header by coordinate. Only the start has an explicit attachment. No hydraulic connectivity or automatic rerouting is implied.
- In Pump, follow `speed → rotor.angle` or `d:integrate`. Each preview row holds for one second. The display deliberately advances 0.1 degrees per second per rpm. At the four boundaries the angle is 90°, 30°, 30°, 30°. The third reading is unavailable and the fourth is zero. Running, fault, shaft and flow are separate inputs. Activation emits an inspection intent.
- In Station, `p2.speed ← b.rpm ← middle.rpm`. The second valve reads `middle.valveOpen`. The flow material takes signed flow and pressure from the corresponding branch. The example contract uses fixed brightness during pressure loss, stops at zero flow and withdraws motion for missing flow. Its reduced stroke must still convey direction, zero and loss.
- In Tank, level is measured **volume** in m³. The configured capacity limits the drawn fraction. An unavailable comparison leaves a valid volume visible. A lost level hides the liquid and invalidates both texts. The strings illustrate intended relationships. No grammar or expression evaluation is supplied.
- In Section, identifiers such as `lab.centrifugal@2` and `lab.volute@7` are illustrative external dependencies. The entry sets gain and connects three inputs. An installed implementation would own depth, camera projection, drawing and picking. The external packages are absent. Three independent reading labels belong to the authored fallback.

## Run the comparison

From the repository root, with Node 22 and npm, run

```sh
cd experiments/authoring
npm ci --ignore-scripts
npm test
node probe.mjs move
node probe.mjs rename
node probe.mjs extract
node probe.mjs merge
```

`npm test` parses and checks both sources, runs all twelve independent edits in memory and exercises failures. Pass any task name from the table below to print both before-and-after diffs. Diff and merge commands use Git. The optional `node probe.mjs editors` additionally needs GNU Emacs and Inkscape. All file writes by the probes go to temporary directories. The probes expect the checked-in fixtures. They deliberately stop if literal anchors change.

Tested with Node 22.23.1, npm 10.9.8, Git 2.56.0, GNU Emacs 30.2 and Inkscape 1.4.4. The lockfile pins jsonc-parser 3.3.1 and saxes 6.0.0. See [read.mjs](read.mjs), [edits.mjs](edits.mjs) and [probe.mjs](probe.mjs).

## What changed

Each row starts fresh. Counts are **added / removed lines** from Git, summed over the changed files for each candidate. Replacements count on both sides. Whitespace and layout affect these numbers. They measure review surface in these files, never author effort.

| Task | Records | SVG | Result after reopening |
|---|---:|---:|---|
| `fourth` | 10 / 5 | 10 / 5 | Added a fourth pipe, pump, valve, train port and source. Extended the header and the SVG page. |
| `rebind` | 1 / 1 | 1 / 1 | Only p2 shaft reads south. Its meter, status and fault still read middle. |
| `resource` | 1 / 1 | 1 / 1 | Three pipes still reference stream. Its external implementation changes to lab.soft@1. |
| `ink` | 1 / 1 | 1 / 1 | Only p2 supplies a local color. SVG uses inherited currentColor. |
| `housing` | 1 / 1 | 1 / 1 | One shared outline goes from width 2 to 3. Placements keep referencing Pump. |
| `move` | 1 / 1 | 2 / 2 | p1 moves 20 units. The derived or rewritten outlet moves with it. |
| `bend` | 1 / 1 | 1 / 1 | The first cubic changes. Its material, rate and two sources stay intact. |
| `rename` | 10 / 10 | 10 / 10 | speed becomes shaftSpeed in the interface, two formulas, four samples and three placements. Comments and speedReadout survive. |
| `parameter` | 1 / 1 | 1 / 1 | Add optional spacing 28 to the resource. An implementation must understand that control. |
| `extract` | 16 / 6 | 8 / 4 | Move the rotor group, pivot and behavior into Rotor. Forward shaft and ink through Pump. |
| `reuse` | 3 / 1 | 4 / 2 | Place Station twice with distinct sources. Six pumps have only three distinct local IDs. |
| `generate` | 77 / 8 | 5 / 6 | Generate a replacement entry with four pumps from a list. JSON pretty-printing expands the diff. SVG emits a compact use per line. Both reuse the library. |

The move illustrates the difference. These are the changed fields in the actual hunks. Run `node probe.mjs move` for the complete lines.

```diff
- "id": "p1", "use": "Pump", "x": 73, "y": 28
+ "id": "p1", "use": "Pump", "x": 93, "y": 28

- id="p1" href="#Pump" x="73" y="28"
+ id="p1" href="#Pump" x="93" y="28"
- d="M137 60 C184 60 189 80 237 80 H390"
+ d="M157 60 C184 60 189 80 237 80 H390"
```

## Failure and editing evidence

**Source checks.** The readers reject malformed text, a duplicate JSON key, duplicate item IDs, an absent pump, recursive Station placement, a half-applied public rename, a missing fallback target and a pump moved away from its outlet. Connecting the shaft to flow produces `Station/p2.speed expects rpm, received b.flow (m³/h)`. Parsing alone accepts that edit. In the records, moving p1 uses a syntax-tree offset found by ID. Reusing offsets after changing the source was enough to extract a fragment of the wrong rule during development. Extraction now reads all spans from the original revision.

**External edits.** An independent edit shifts both buffers, rebinds p2 and introduces an unfamiliar record field and a text-only meter formula. The p1 edit reparses, tests the expected value, preserves those changes and undoes to the exact external text. A competing p1 change fails the expected-value check. Redo is also checked on the original move. This is an in-memory exercise. It establishes no filesystem locking or multi-file atomicity.

**Line merges.** With `git merge-file`, move plus rebind merged cleanly in both. Move plus bend merged in the records and conflicted on the SVG path. Rename plus rebind conflicted on the same binding line in both. The probe compares clean outputs to the corresponding sequential edits. Different line wrapping could change conflicts. Separating the attachment from the curve removes the duplicated start coordinate itself.

**External tools.** Batch Emacs replaced `b.rpm` with `c.rpm` in both copies, matching the intended edits byte for byte. Inkscape plain SVG export retained the checked meaning while expanding 92 lines to 340. It warned about unknown elements. Translating p1 by 20 wrote `transform="translate(20)"` and kept x at 73. The path still started at 137. Reading x alone would have passed a disconnected drawing. The probe recognizes that translation, detects the gap, repairs the start and compares with the record move.

An earlier static version used `visibility="hidden"` for the missing liquid. Chromium hid it, but Inkscape's PNG showed a full green tank beside a missing reading. Switching to `display="none"` hid it in both. To reproduce the counterexample on a disposable copy from this directory, open the output PNG and compare with the same SVG in a browser.

```sh
scratch=$(mktemp -d)
sed 's/display="none"/visibility="hidden"/' sheet.svg > "$scratch/visibility.svg"
inkscape "$scratch/visibility.svg" --export-filename="$scratch/visibility.png"
printf '%s\n' "$scratch"
```

**Limits.** The comparison checks selected ports, placement paths, settings, references, geometry, text recipes, preview angle and fallback targets. It uses two narrow readers and fixture-specific patches. It does not prove complete drawing equivalence, arbitrary SVG import, material availability, script safety, general refactoring, interaction delivery, runtime isolation or usability. The only execution of motion here is a small numeric check of the stated shaft recipe. The earlier [water graphics](../water/README.md) run separately.
