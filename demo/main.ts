import { decodeJson, DsjError } from "@dsj/kit/runtime";
import { mount } from "@dsj/kit/svg";

const el = (id: string) => document.getElementById(id)!;
const button = (id: string) => el(id) as HTMLButtonElement;
const lifetime = new AbortController();
const { signal } = lifetime;
window.addEventListener(
  "pagehide",
  (event) => {
    if (!event.persisted) lifetime.abort();
  },
  { signal },
);

// Align the fixed dial's zero with the unrotated drawing, regardless of its shape.
function drawScale(zeroBearing: number) {
  const scale = el("scale");
  const ns = "http://www.w3.org/2000/svg";
  for (let angle = 0; angle < 360; angle += 3) {
    const major = angle % 30 === 0;
    const bearing = angle + zeroBearing;
    const tick = document.createElementNS(ns, "path");
    tick.setAttribute("d", `M200 50v${major ? 16 : angle % 15 === 0 ? 11 : 6}`);
    tick.setAttribute("stroke", major ? "#e3eaef" : "#82919e");
    tick.setAttribute("stroke-width", major ? "2" : "1");
    tick.setAttribute("transform", `rotate(${bearing} 200 200)`);
    scale.append(tick);
    if (major) {
      const label = document.createElementNS(ns, "text");
      label.setAttribute(
        "transform",
        `rotate(${bearing} 200 200) translate(200 26) rotate(${-bearing})`,
      );
      label.textContent = angle + "°";
      scale.append(label);
    }
  }
}

async function load(file: string) {
  const response = await fetch(file, { signal, cache: "no-store" });
  if (!response.ok) throw new Error(`Cannot load ${file} (HTTP ${response.status}).`);
  return decodeJson(await response.text(), file);
}

async function start() {
  const [work, trace] = await Promise.all([load("mark.work.json"), load("trace.json")]);
  signal.throwIfAborted();
  const view = mount(el("surface"), work, trace);
  signal.addEventListener("abort", view.dispose);
  const { pivot, tip } = view.work.mark;
  drawScale((Math.atan2(tip.x - pivot.x, pivot.y - tip.y) * 180) / Math.PI);
  const rule = view.work.programs[0];
  el("name").textContent = view.work.mark.name;
  el("input").textContent = rule.input;
  el("formula").textContent = `${rule.input} × ${rule.degreesPerSecondPerRpm} °/s per rpm`;
  el("work").textContent = JSON.stringify(work, null, 2);
  const play = button("play");
  const loop = button("loop");
  const seek = el("seek") as HTMLInputElement;
  const duration = view.end - view.start;
  const progress = (at: number) => `${(100 * (at - view.start)) / duration}%`;
  seek.min = String(view.start);
  seek.max = String(view.end);
  el("end").textContent = String(view.end);
  const stops = view.frames.length <= 5 ? view.frames : [view.frames[0]!, view.frames.at(-1)!];
  const buttons = stops.map(({ time }) => {
    const stop = document.createElement("button");
    stop.textContent = time + " s";
    stop.style.left = progress(time);
    stop.addEventListener("click", () => jump(time), { signal });
    el("stops").append(stop);
    return { time, stop };
  });

  let now = view.start;
  let request: number | undefined;
  const reading = (value: number | null) =>
    value === null ? "Unknown" : String(Number(value.toPrecision(12)));
  function show(at: number) {
    const frame = view.show(at);
    now = frame.time;
    el("rpm").textContent = reading(frame.rpm);
    el("observed").textContent = String(frame.observedAt);
    el("loss").hidden = frame.rpm !== null;
    el("rate").textContent = reading(frame.degreesPerSecond);
    el("degrees").textContent = frame.degrees.toFixed(1);
    el("time").textContent = now.toFixed(2);
    seek.value = String(now);
    seek.style.setProperty("--progress", progress(now));
    for (const { stop, time } of buttons) stop.setAttribute("aria-current", String(time === now));
  }

  function playing(active: boolean) {
    const action = active ? "Pause" : "Play";
    play.toggleAttribute("data-playing", active);
    play.setAttribute("aria-label", action);
    play.title = action;
  }
  function pause() {
    if (request !== undefined) cancelAnimationFrame(request);
    request = undefined;
    playing(false);
  }
  signal.addEventListener("abort", pause);
  function jump(at: number) {
    pause();
    show(at);
  }
  function resume() {
    if (now === view.end) show(view.start);
    let origin = performance.now() / 1000 - (now - view.start);
    playing(true);
    function tick(timestamp: number) {
      const clock = timestamp / 1000;
      const elapsed = Math.max(0, clock - origin);
      show(Math.min(view.end, view.start + elapsed));
      if (now === view.end) {
        if (loop.getAttribute("aria-pressed") === "false") return pause();
        // Leave the final projection visible briefly before starting a fresh replay.
        if (elapsed >= duration + 0.7) origin = clock;
      }
      request = requestAnimationFrame(tick);
    }
    request = requestAnimationFrame(tick);
  }

  play.addEventListener("click", () => (request === undefined ? resume() : pause()), { signal });
  button("restart").addEventListener(
    "click",
    () => {
      jump(view.start);
      resume();
    },
    { signal },
  );
  loop.addEventListener(
    "click",
    () => {
      loop.setAttribute("aria-pressed", String(loop.getAttribute("aria-pressed") !== "true"));
    },
    { signal },
  );
  seek.addEventListener("input", () => jump(seek.valueAsNumber), { signal });
  button("inspect").addEventListener(
    "click",
    () => {
      pause();
      document.querySelector("dialog")!.showModal();
    },
    { signal },
  );
  button("inspect").disabled = false;
  show(view.start);
  el("loading").hidden = true;
  el("player").hidden = false;
  el("note").hidden = false;
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) resume();
}

start().catch((error) => {
  if (signal.aborted) return;
  lifetime.abort();
  const loading = el("loading");
  loading.hidden = false;
  el("player").hidden = true;
  el("note").hidden = true;
  button("inspect").disabled = true;
  const details =
    error instanceof DsjError
      ? `${error.diagnostic.path} [${error.diagnostic.code}] ${error.message}`
      : String(error);
  loading.setAttribute("role", "alert");
  loading.textContent = `Simulation unavailable. ${details} Check the files and reload.`;
});
