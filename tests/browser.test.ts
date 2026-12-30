import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { planEdit } from "@dsj/kit";
import type { Frame } from "@dsj/kit/runtime";
import { context } from "esbuild";
import { chromium, type Page } from "playwright";
import { cli, delivery, execute, file, text, trace } from "./support.js";

// Independent screen-space probes. The original 400-unit face has a pivot at
// (200,200), and the tip starts 122 units above it. Sample 100 units out.
const probes = [
  { degrees: 0, x: 200, y: 100 },
  { degrees: 30, x: 250, y: 113 },
  { degrees: 60, x: 287, y: 150 },
  { degrees: 90, x: 300, y: 200 },
  { degrees: 120, x: 287, y: 250 },
];

async function checkPaint(page: Page, expected: number) {
  // Decode a screenshot of the composited browser pixels, not the SVG markup.
  const png = await page.locator(".dial").screenshot();
  const visible = await page.evaluate(
    async ({ base64, probes }) => {
      const image = new Image();
      image.src = "data:image/png;base64," + base64;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 400;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(image, 0, 0, 400, 400);
      return probes
        .filter(({ x, y }) => {
          const pixel = ctx.getImageData(x, y, 1, 1).data;
          return pixel[0]! > 235 && pixel[1]! < 130 && pixel[2]! < 90 && pixel[3] === 255;
        })
        .map((probe) => probe.degrees);
    },
    { base64: png.toString("base64"), probes },
  );
  assert.deepEqual(visible, [expected], "only the expected bearing should contain the orange arm");
}

test("delivered Work in Chromium", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "dsj-browser-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const site = join(dir, "viewer");
  cpSync("build/site", site, { recursive: true });
  const artifact = join(site, "mark.work.json");
  const samples = join(site, "trace.json");
  const js = readFileSync(join(site, "main.js"));
  const server = await context({});
  t.after(() => server.dispose());
  const { port } = await server.serve({ host: "127.0.0.1", port: 0, servedir: site });
  const url = `http://127.0.0.1:${port}/`;
  const browser = await chromium.launch();
  t.after(() => browser.close());
  t.diagnostic(`Chromium ${browser.version()}`);
  const page = await browser.newPage({
    viewport: { width: 1360, height: 900 },
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
  });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.setDefaultTimeout(6000);
  const evidence = "build/evidence";
  mkdirSync(evidence, { recursive: true });

  const compact = { file, text: text.replace("from 0 deg", "from-5deg") };
  const tilted = planEdit(compact, { field: "initial", value: 30 })(compact);
  for (const [name, source, expected] of [
    ["original", text, [0, 60, 60, 30]],
    ["initial", tilted.text, [30, 90, 90, 60]],
    ["gain", text.replace("0.1", "0.2"), [0, 120, 120, 60]],
    ["rebound", execute("build/examples/revise.js", file), [0, 30, 90, 60]],
  ] as const) {
    await t.test(
      `${name} Work agrees with CLI, independent angles and raster bearings`,
      async () => {
        if (name !== "original") {
          const project = join(dir, name + ".dsj");
          writeFileSync(project, source);
          cli("build", project, artifact);
          rmSync(project);
        }
        const headless: Frame[] = cli("run", artifact, samples);
        assert.deepEqual(
          headless.map((frame) => frame.degrees),
          expected,
        );
        await page.goto(url);
        await page.locator("#player").waitFor();
        assert.equal(await page.locator("#play").getAttribute("aria-label"), "Play");
        const rows = [];
        for (const [i, angle] of expected.entries()) {
          await page.getByRole("button", { name: i + " s", exact: true }).click();
          const frame = headless[i]!;
          const row = await page.evaluate(() => {
            const read = (id: string) => document.getElementById(id)!.textContent;
            return {
              time: Number(read("time")),
              degrees: Number(read("degrees")),
              input: read("input"),
              observedAt: Number(read("observed")),
              rpm: Number(read("rpm")),
              degreesPerSecond: Number(read("rate")),
            };
          });
          assert.deepEqual(row, {
            time: i,
            degrees: angle,
            input: frame.input,
            observedAt: frame.observedAt,
            rpm: frame.rpm,
            degreesPerSecond: frame.degreesPerSecond,
          });
          await checkPaint(page, angle);
          rows.push(row);
          if (i === 2) await page.screenshot({ path: `${evidence}/${name}.png`, fullPage: true });
        }
        writeFileSync(
          `${evidence}/${name}.json`,
          JSON.stringify({ expected, headless, browser: rows }, null, 2),
        );
        await page.locator("#inspect").click();
        assert.deepEqual(
          JSON.parse(await page.locator("dialog pre").innerText()),
          JSON.parse(readFileSync(artifact, "utf8")),
        );
        await page.keyboard.press("Escape");
        assert.equal(await page.locator("dialog").isVisible(), false);
        assert.deepEqual(readFileSync(join(site, "main.js")), js);
      },
    );
  }

  await t.test("a different authored pivot and tip change the painted bearing", async () => {
    const project = join(dir, "horizontal.dsj");
    writeFileSync(
      project,
      text.replace("(200, 200)", "(100, 50)").replace("(200, 78)", "(222, 50)"),
    );
    cli("build", project, artifact);
    await page.reload();
    await page.locator("#player").waitFor();
    assert.equal(await page.locator("#degrees").innerText(), "0.0");
    await checkPaint(page, 90);
    const zero = await page.locator("#scale text").first().boundingBox();
    const dial = await page.locator(".dial").boundingBox();
    assert(zero && dial && zero.x > dial.x + dial.width * 0.85);
    await page.getByRole("button", { name: "3 s", exact: true }).click();
    await checkPaint(page, 120);
  });
  writeFileSync(artifact, JSON.stringify(delivery()));
  await t.test(
    "real animation starts, pauses, restarts and stops at the final projection",
    async () => {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.setViewportSize({ width: 1280, height: 720 });
      await page.reload();
      await page.waitForFunction(() => Number(document.getElementById("degrees")!.textContent) > 1);
      await page.getByRole("button", { name: "Pause" }).click();
      const paused = await page.locator("#time").innerText();
      await page.evaluate(
        () =>
          new Promise<void>((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      );
      assert.equal(await page.locator("#time").innerText(), paused);
      await page.locator("#loop").click();
      await page.locator("#restart").click();
      await page.locator("#play[aria-label=Play]").waitFor();
      assert.equal(await page.locator("#time").innerText(), "3.00");
      await checkPaint(page, 30);
      const controls = await page.locator(".transport").boundingBox();
      assert(controls && controls.y + controls.height <= 720);
      await page.locator("#seek").press("Home");
      assert.equal(await page.locator("#time").innerText(), "0.00");
      await checkPaint(page, 0);
      await page.emulateMedia({ reducedMotion: "reduce" });
    },
  );

  await t.test(
    "explicit loss holds position and warns, while missing evidence blocks startup",
    async () => {
      const changed = structuredClone(trace);
      changed.samples[1].values.shaft = null;
      writeFileSync(samples, JSON.stringify(changed));
      await page.reload();
      await page.getByRole("button", { name: "1 s", exact: true }).click();
      assert.equal(await page.locator("#rpm").innerText(), "Unknown");
      assert.equal(await page.locator("#rate").innerText(), "Unknown");
      assert(await page.locator("#loss").isVisible());
      await checkPaint(page, 60);
      delete changed.samples[1].values.shaft;
      writeFileSync(samples, JSON.stringify(changed));
      await page.reload();
      assert.match(
        await page.getByRole("alert").innerText(),
        /samples\[1\].values.shaft.*MISSING_INPUT/,
      );
      assert.equal(await page.locator("#surface svg").count(), 0);
      assert.equal(await page.locator("#player").isVisible(), false);
      writeFileSync(samples, JSON.stringify(trace).replace("600", "1e-400"));
      await page.reload();
      assert.match(await page.getByRole("alert").innerText(), /PRECISION/);
    },
  );

  await t.test(
    "reject a damaged program before drawing, recover by reload and close the active surface",
    async () => {
      writeFileSync(samples, JSON.stringify(trace));
      writeFileSync(artifact, JSON.stringify({ ...delivery(), programs: [] }));
      await page.reload();
      assert.match(await page.getByRole("alert").innerText(), /PROGRAM_COUNT/);
      assert.equal(await page.locator("#surface svg").count(), 0);
      assert(await page.locator("#inspect").isDisabled());
      writeFileSync(artifact, JSON.stringify(delivery()));
      await page.reload();
      await page.locator("#surface svg").waitFor();
      await page.locator("#play").click();
      await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pagehide")));
      assert.equal(await page.locator("#surface svg").count(), 0);
      assert.equal(await page.locator("#play").getAttribute("aria-label"), "Play");
      await page.locator("#play").click();
      assert.equal(await page.locator("#play").getAttribute("aria-label"), "Play");
    },
  );
  await t.test("closing during delivery prevents a late mount", async () => {
    // Hold the response body after fetch. Even a reader that already has all
    // its bytes can resolve after cancellation.
    await page.addInitScript(() => {
      const read = Response.prototype.text;
      Response.prototype.text = async function () {
        const bytes = await read.call(this);
        if (this.url.endsWith("mark.work.json")) {
          document.body.dataset.waiting = "true";
          await new Promise<void>((resolve) =>
            window.addEventListener("release", () => resolve(), { once: true }),
          );
        }
        return bytes;
      };
    });
    await page.reload();
    await page.waitForSelector("body[data-waiting]");
    await page.evaluate(async () => {
      window.dispatchEvent(new PageTransitionEvent("pagehide"));
      window.dispatchEvent(new Event("release"));
      await new Promise((resolve) => requestAnimationFrame(resolve));
    });
    assert.equal(await page.locator("#surface svg").count(), 0);
    assert.equal(await page.locator("#player").isVisible(), false);
    assert.equal(await page.getByRole("alert").count(), 0);
  });
  assert.deepEqual(errors, []);
});
