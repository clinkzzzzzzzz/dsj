import { readFileSync } from "node:fs";
import { openProject, planEdit, type RotationEdit } from "@dsj/kit";

const file = process.argv[2] ?? "examples/rotor.dsj";
let project = openProject({ file, text: readFileSync(file, "utf8") });
const changes: RotationEdit[] = [
  { field: "gain", value: 0.2 },
  { field: "input", value: "reserve" },
];
for (const edit of changes) {
  const apply = planEdit(project, edit);
  project = apply(project);
}
// Save to a new file. The original revision stays available for comparison.
process.stdout.write(project.text);
