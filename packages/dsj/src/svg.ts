import { fail } from "./diagnostics.js";
import { replay } from "./runtime.js";

function element<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number>,
) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  return node;
}

// This projection fits a complete turn around the authored pivot, with at least
// 400 local units in view. Only presentation details belong to the SVG tree.
export function mount(root: Element, candidate: unknown, trace: unknown) {
  const run = replay(candidate, trace);
  const { name, pivot, tip, width } = run.work.mark;
  const { x, y } = pivot;
  const radius = Math.max(200, Math.hypot(tip.x - x, tip.y - y) + width * 2);
  const svg = element("svg", {
    viewBox: `${x - radius} ${y - radius} ${2 * radius} ${2 * radius}`,
    width: "100%",
    height: "100%",
    role: "img",
  });
  const group = element("g", {});
  const arm = element("line", {
    x1: x,
    y1: y,
    x2: tip.x,
    y2: tip.y,
    stroke: "currentColor",
    "stroke-width": width,
    "stroke-linecap": "round",
  });
  group.append(
    arm,
    element("circle", { cx: tip.x, cy: tip.y, r: width / 5, fill: "white" }),
    element("circle", {
      cx: x,
      cy: y,
      r: width * 1.1,
      fill: "#17212a",
      stroke: "currentColor",
      "stroke-width": width / 4,
    }),
    element("circle", { cx: x, cy: y, r: width / 2, fill: "currentColor" }),
  );
  svg.append(group);
  let disposed = false;
  function show(seconds: number) {
    if (disposed) fail("DISPOSED", "view", "This view is closed.");
    const frame = run.at(seconds);
    group.setAttribute("transform", `rotate(${frame.degrees % 360} ${x} ${y})`);
    const reading = frame.rpm === null ? "input unavailable, holding position" : `${frame.rpm} rpm`;
    svg.setAttribute("aria-label", `${name}, ${frame.degrees.toFixed(2)} degrees, ${reading}`);
    return frame;
  }
  show(run.start);
  root.append(svg);
  return {
    work: run.work,
    frames: run.frames,
    start: run.start,
    end: run.end,
    show,
    dispose() {
      disposed = true;
      svg.remove();
    },
  };
}
