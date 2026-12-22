# What survives a change of component boundary?

[Phase II report](../../docs/research/component-composition.md) · [Phase I language fixture](../language/water.dsj) · [Two-station addition](twins.dsj)

These probes use the earlier experiments as fixtures. They change source strings in memory. No server, GPU, device connection or generated files are needed. From the repository root with Node 22 and npm, run

```sh
npm ci --prefix experiments/language --ignore-scripts
node experiments/composition/boundaries.mjs
node experiments/composition/occurrences.mjs
node experiments/composition/prepare.mjs
```

Tested with Node 22.23.1 and npm 10.9.8. The first command installs the [existing locked reader dependencies](../language/package-lock.json). The last probe uses only Node. Each probe asserts its observations and exits unsuccessfully on a mismatch.

## What to check

- [Boundaries](boundaries.mjs) first prints two **expected rejections** from the unchanged reader and checker. Extract Tank's vessel into Shell, then independently exchange Branch's Pump for a catalog graphic. The older [checks](../language/check.mjs) require a Path for a clip and look for anchors only on authored definitions. The second half tests proposed geometry semantics separately in memory. A uses a single placement and member lookup. B distinguishes drawing fields from calls and adapts both to the same geometry query. Compare the 31 points, including closure, returned by the [old curve sampler](../water/curves.mjs) at tolerance 0.1. A matched corner and taper should agree after translations, scale and rotation. Changing the supplied Hopper's inset changes a hit. The two pump outlets must follow a move. The geometry test supplies only the consumed outputs. It shares the sampler and the output checks across models. It neither repairs the earlier checker nor tests a general extension loader, full signature compatibility or pixel coverage.
- [Occurrences](occurrences.mjs) appends the two-station fixture, extracts Rotor with the [old edits](../language/edits.mjs) and compares marks and inspection routes over [48 quarter-second frames](../language/replay.mjs). Pick only the circular hubs in the translation-only drawing. Compare the selected source at five scopes. Then swap deliberately equal-length station blocks, including the padding before 20. The stale token patch should **succeed on west**. Resolving east again changes only east. Each affected pump changes two marks. Reordering alone changes no mark values. Paint order is outside this comparison. The upgrade check compares forwarding a copied ink default with forking only the station. Confirm the two initial drawings match, then observe the old color on west in the first case and the old layout on east in the second. A separate simulated ledger checks two local drafts and rejects stale replies after a route is reused or closed. The ledger has one session, no real subscriptions and no connection to the replay's inspection events.
- [Preparation](prepare.mjs) prints typed-array byte lengths. A references Rectangle with arguments. B embeds its fields as a drawing. Each row is emitted in reverse key order. The binary example uses two references to the same child definition at each branch. Both full paths and parent links are built for comparison. Follow every entry back to the source, check its position, update seven of 4,096 independent inputs and compare all fields across A and B. Only rectangles, integer local keys, uniform depths and one-to-one dependencies are tested. The numbers exclude source, objects, temporary paths, array headers, any spatial search, renderer and device storage. They measure neither execution time nor total memory.

The [report](../../docs/research/component-composition.md) uses provisional language sketches. The reader exercises the earlier work, the appended `twins.dsj` fixture and their in-memory variants. It cannot parse the report sketches.
