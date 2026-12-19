# Experimental evidence

[Technology selection and architecture feasibility](README.md) · 20 December 2026

These are observations from disposable experiments. They establish neither a product performance budget nor compatibility with a deployment target. The recorded outputs below are preserved from the research run. The procedures describe how to reconstruct the tests separately from DSJ.

## Browser rendering

Use Fedora 44 x86-64, Intel Core i7-8550U, Node 22.23.2 and Playwright 1.63.0 with headless Chromium 153.0.8010.12 and Firefox 155.0 to approximate the test environment. Use a clean page with no body margins, a 1200 × 800 viewport and device pixel ratio 1. Load Konva 10.14.0 and PixiJS 8.24.0. The Pixi check submits one red circle on a 100 × 100 surface. Its output identifies a minified renderer class and numeric type only.

1. Arrange 100 or 800 tanks in 40 columns on a 30 × 40 grid. Clip a 24 × 26 liquid rectangle to a rounded gray background with radius 6. Show an integer percentage beneath it in 10 px sans-serif.
2. For zero-based tank index i and frame j, use (7i + j) modulo 101. Set the liquid top to 26 minus 0.26 times that value. Color it red at 85 or above and blue otherwise. In the sparse case, advance only indices divisible by 20 and use the initial value elsewhere.
3. In SVG change the liquid y coordinate, fill and label only for active tanks after initialization. For Canvas clear and redraw all tanks every frame. In Konva disable automatic drawing, change active objects and draw the single non-listening layer every frame. The original probe used the native 2D context for rounded clipping.
4. Begin on an animation callback. Measure synchronous work with performance.now and successive requestAnimationFrame timestamp differences separately. Discard the first 10 intervals, sort the following 60 for each metric and select zero-based indices 30 and 56. Repeat in reverse renderer order.

Each row gives browser, pass, tank count, renderer, then two pairs in milliseconds. The first pair is frame interval and the second is synchronous work. Each pair gives the upper median and 95th percentile. Zero values reflect timer resolution. Neither pair measures GPU completion. The two passes and single sparse pattern do not quantify run-to-run variability across systems.

### Dense updates

```text
chromium 153.0.8010.12 {
  gl: 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)',
  pixi: 'X1 1'
}
chromium 0 100 svg [ [ 16.7, 16.7 ], [ 0.4, 0.7 ] ]
chromium 0 100 canvas [ [ 16.7, 16.8 ], [ 0.8, 1 ] ]
chromium 0 100 konva [ [ 16.7, 16.7 ], [ 3.2, 3.9 ] ]
chromium 0 800 svg [ [ 16.7, 33.4 ], [ 3.4, 4.7 ] ]
chromium 0 800 canvas [ [ 16.7, 16.7 ], [ 3.7, 4.3 ] ]
chromium 0 800 konva [ [ 33.3, 33.4 ], [ 18.5, 23.9 ] ]
chromium 1 100 konva [ [ 16.7, 16.7 ], [ 2.2, 2.7 ] ]
chromium 1 100 canvas [ [ 16.7, 16.8 ], [ 0.5, 0.7 ] ]
chromium 1 100 svg [ [ 16.7, 16.7 ], [ 0.4, 0.5 ] ]
chromium 1 800 konva [ [ 33.3, 33.4 ], [ 21.5, 28.2 ] ]
chromium 1 800 canvas [ [ 16.7, 16.7 ], [ 3.3, 3.7 ] ]
chromium 1 800 svg [ [ 16.7, 33.4 ], [ 3.4, 4.8 ] ]
firefox 155.0 { gl: 'Intel(R) HD Graphics 400, or similar', pixi: 'X1 1' }
firefox 0 100 svg [ [ 16.5, 17.36 ], [ 1, 2 ] ]
firefox 0 100 canvas [ [ 16.56, 17.42 ], [ 3, 4 ] ]
firefox 0 100 konva [ [ 16.62, 17.3 ], [ 6, 7 ] ]
firefox 0 800 svg [ [ 49.42, 50.52 ], [ 7, 7 ] ]
firefox 0 800 canvas [ [ 17.08, 17.14 ], [ 16, 17 ] ]
firefox 0 800 konva [ [ 33.34, 50.42 ], [ 40, 42 ] ]
firefox 1 100 konva [ [ 16.48, 17.38 ], [ 6, 8 ] ]
firefox 1 100 canvas [ [ 16.6, 17.24 ], [ 3, 5 ] ]
firefox 1 100 svg [ [ 17.06, 17.16 ], [ 1, 2 ] ]
firefox 1 800 konva [ [ 33.34, 50.42 ], [ 40, 41 ] ]
firefox 1 800 canvas [ [ 17.06, 17.14 ], [ 16, 17 ] ]
firefox 1 800 svg [ [ 49.38, 50.56 ], [ 7, 7 ] ]
```

### Sparse updates

```text
chromium 153.0.8010.12 {
  gl: 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)',
  pixi: 'X1 1'
}
chromium 0 800 svg [ [ 16.7, 16.7 ], [ 0.4, 0.6 ] ]
chromium 0 800 canvas [ [ 16.7, 16.7 ], [ 3.8, 4.8 ] ]
chromium 0 800 konva [ [ 16.7, 33.4 ], [ 12.2, 18.6 ] ]
chromium 1 800 konva [ [ 16.7, 33.4 ], [ 11.5, 16.5 ] ]
chromium 1 800 canvas [ [ 16.7, 16.7 ], [ 3.6, 3.9 ] ]
chromium 1 800 svg [ [ 16.7, 16.7 ], [ 0.2, 0.4 ] ]
firefox 155.0 { gl: 'Intel(R) HD Graphics 400, or similar', pixi: 'X1 1' }
firefox 0 800 svg [ [ 17.08, 32.96 ], [ 0, 1 ] ]
firefox 0 800 canvas [ [ 17.08, 17.16 ], [ 17, 18 ] ]
firefox 0 800 konva [ [ 33.26, 34.2 ], [ 32, 35 ] ]
firefox 1 800 konva [ [ 33.28, 34.2 ], [ 33, 35 ] ]
firefox 1 800 canvas [ [ 17.06, 17.16 ], [ 16, 17 ] ]
firefox 1 800 svg [ [ 17.08, 33.2 ], [ 0, 1 ] ]
```

## Selection and transforms

At DPR 2 use an SVG 1100 × 750 with a 550 × 375 viewBox in an open shadow root. Apply translation (20,20), rotation 5 degrees and scale (1.2,0.9), then a child translation (8,2). Hit-test the center of a 30 × 30 rectangle. Move its center by (40,30) CSS pixels using the inverse parent screen matrix and repeat the hit test. Error is the distance from the requested center to the new bounding box center in CSS pixels.

```text
chromium { hit: true, after: true, cssError: 0.000002959558280395058 }
firefox { hit: true, after: true, cssError: 0.0035239336361065935 }
```

## Source editing and script loading

With jsonc-parser 3.3.1, change a numeric field from 1.00 to 42 in a CRLF document containing comments, an expression string, a trailing comma and an unknown nested field. Compare the entire edited buffer with a single substitution and then restore the original spelling. The two booleans show equality at each step. Parse a separate object with two x keys and count syntax errors.

Serve a loopback page with the policy `default-src 'none'; script-src 'self'`. From a page-loaded external script, try the Function constructor (native), a blob module, a same-origin external module (static) and compilation of an empty valid Wasm module. The JS success value is 6. Running inside an automation evaluation can bypass restrictions and was excluded.

```text
[ { offset: 16, length: 4, content: '42' } ] true true
duplicate key parse errors []
chromium {"native":"EvalError","blob":"TypeError","static":6,"wasm":"CompileError"}
firefox {"native":"EvalError","blob":"TypeError","static":6,"wasm":"CompileError"}
```

## Previous runtime and threshold comparison

Use a separate read-only copy of the [previous snapshot](https://github.com/yushun1990/dsj/tree/62ec8d9cfc4c7e5e11685c0a77f990d32f3dd9a2). Instantiate PreviewRuntime with an empty scene and two instrumented sources. Release twice, then repeat with high throwing on startup. Plus and minus indicate start and stop calls. The final boolean is isRunning.

For each integer from 1501 to 10000 inclusive, form a ratio and a percent directly from decimal strings with exponents −4 and −2. Multiply the ratio by 100 through evaluateScadaDslSemanticExpression. Count unequal results and results below the percent. For shiftDiff, append e2 to the ratio’s shortest decimal string and parse it as a number. This last shortcut applies to the tested range only.

```text
[ '+level', '+high', '-high', '-level' ] false
[ '+level', '+high', '-level', 'Error: high' ] false
{ unequal: 2101, below: 1053, shiftDiff: 0 }
```

## Registry snapshot

Fields are npm package name, latest version, declared license and engine requirements at retrieval. The registry endpoint was `https://registry.npmjs.org/<package>/latest`. Tags can change. Browser probes used the Playwright version above.

```text
react 19.3.1 MIT {'node': '>=0.10.0'}
konva 10.14.0 MIT None
fabric 7.4.0 MIT {'node': '>=20.0.0'}
canvaskit-wasm 0.42.0 BSD-3-Clause None
svelte 5.62.0 MIT {'node': '>=18'}
typescript 7.1.2 Apache-2.0 {'node': '>=16.20.0'}
three 0.187.0 MIT None
playwright 1.66.1 Apache-2.0 {'node': '>=20'}
vue 3.5.48 MIT None
lit 3.3.3 BSD-3-Clause None
jsonc-parser 3.3.1 MIT None
@codemirror/view 6.44.3 MIT None
pixi.js 8.24.0 MIT None
ajv 8.20.0 MIT None
vite 8.4.4 MIT {'node': '^20.19.0 || >=22.12.0'}
@jridgewell/trace-mapping 0.3.31 MIT None
@lezer/generator 1.8.1 MIT None
@svgdotjs/svg.js 3.2.11 MIT None
quickjs-emscripten 0.32.0 MIT {'node': '>=16.0.0'}
@codemirror/state 6.7.6 MIT None
quickjs-emscripten-core 0.32.0 MIT None
@jitl/quickjs-wasmfile-release-sync 0.32.0 MIT None
```
