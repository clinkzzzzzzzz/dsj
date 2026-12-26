# Can another author reuse the response?

[Follow-up report](../../../docs/research/behavior-composition-review.md) · [First round](../README.md) · [Approved Behavior directions](../../../docs/research-directions.md#phase-ii-behavior)

Disposable experiments with simulated events and local drawings. The text format, adoption checks and callback rules serve only these comparisons. There are no equipment connections, work-supplied scripts or production dependencies.

**[Further experiments](../cooperation/README.md)** preserve this fixture as a control. Its conflict diagnostic for competing selections covers immediate replies. The [delayed trials](../cooperation/competition.test.mjs) demonstrate a different outcome after notification returns.

## Try the authoring exercise

Open [authoring.html](authoring.html) in a browser from a checkout, with [find.js](find.js) alongside it. No server, install or network is needed. GitHub's source viewer only shows the code.

1. The pump starts with a local fade. **Remove** and **Add fade** reproduce the initial edit. Each sample starts at zero seconds. Move the time slider or change whether the event repeats at one second.
2. At 1.5 s choose **Extract fade**, then **Apply to valve**. With the initial event settings, expect 75% on the pump and 25% on the valve. Both use the same revision. Change the valve duration to 3 seconds for 50% and undo. The pump and response text stay unchanged.
3. **Save JSON** downloads the text. In a fresh page, remove the pump response, paste the file contents into the text area and apply to the valve. The valve can use the response without the pump wiring.
4. To compare revisions, start with both drawings on revision 1 and both repeat boxes checked. Change `revision` to 2 and `repeat` to `"ignore while active"` in the text. Apply it to the valve only. The same events now give 75% and 25% at 1.5 s.
5. Change `power` to 2 in another revision. This option is available only in text. Adjust the duration on a drawing and switch the valve back to **Use default**. Try a missing capability in `requires`. The previous revision should still run.

![The two drawings after extracting and adopting the first revision](authoring.png)

The lab stores private copies of the selected revisions in memory. It prevents changing content under a revision currently in use on that page. It cannot resolve a library, enforce global revision identity or preserve arbitrary unknown semantics. Undo covers drawing edits. The JSON holds one response, leaving each drawing and event route in its example project. Reloading resets the lab.

## Repeat the checks

From the repository root, the **16 follow-up tests** need only Node 22. The second command includes the **14 earlier tests** with the existing reader dependencies.

```sh
node --test --experimental-test-isolation=none --test-reporter=spec experiments/behavior/review/*.test.mjs
npm ci --prefix experiments/language --ignore-scripts
node --test --experimental-test-isolation=none --test-reporter=spec experiments/behavior/*.test.mjs experiments/behavior/review/*.test.mjs
```

For the [automated browser trial](authoring.mjs) install the earlier water lab dependencies. Set `CHROMIUM` to a compatible executable or omit it if Playwright's browser is installed.

```sh
npm ci --prefix experiments/water --ignore-scripts
CHROMIUM=/usr/bin/chromium-browser node experiments/behavior/review/authoring.mjs
```

Tested on Linux with Node 22.23.1, npm 10.9.8 and Chromium 156.0.8078.47. To save a new screenshot, set `CAPTURE` to a PNG path. The check reads a real browser download into a fresh context on the same installation. No human task performance was measured.

## What the tests compare

- [Extraction and revisions](extraction.test.mjs) use every subset of four possible activations and eleven sample times per run. Compare the local, extracted and adopted responses with an independent calculation. Check the repeat change, an inherited and pinned duration, an undeclared panel dependency and unavailable requirements. Then move a selection condition across a transition detector on all 256 four-step histories of two known Boolean inputs.
- [Pump](pump.test.mjs) compares all 326 ordered subsets of five transforms on one tip with a calculation in final coordinates. Only the 120 full orders contribute to the count of 46 distinct points. Try a masked update, replacement, removal, duplicate identity, unauthorized rotation, competing glow and feedback through a one-dimensional hit region. The provider names stand for already resolved roles. This is an arithmetic probe, without rendering, permission enforcement or actual pointer delivery.
- [Nested selection](reactions.test.mjs) reproduces the reviewer's two orders using the [original function](before.mjs) and the [revised trial](inspection.mjs). Compare four approaches across all 24 orders of four providers after an earlier north selection. Check delayed and repeated replies, withdrawal and replacement during notification, competing redirects, failure after calling out, a bounded loop and an obsolete lookup initiating new work. The two intermediate alternatives only handle the narrow redirect comparison.

The [earlier event tests](../events.test.mjs) exercise the revised candidate. The preserved control matches the function at [a5343cb](https://github.com/clinkzzzzzzzz/dsj/blob/a5343cb9045597a9f475cae0e52b53fb877e5531/experiments/behavior/events.test.mjs#L47-L73). Expected counterexamples are asserted explicitly. A passing suite includes reproduction of the inconsistent result.
