import { checkDocument, emit, type Document } from "@dsj/kit";

// Construct the authored meaning first. This program never reads a project.
const rotor: Document = {
  inputs: [
    { name: "shaft", unit: "rpm" },
    { name: "reserve", unit: "rpm" },
  ],
  mark: { name: "rotor", pivot: { x: 200, y: 200 }, tip: { x: 200, y: 78 }, width: 14 },
  rotation: {
    target: "rotor",
    initial: 0,
    initialUnit: "deg",
    input: "shaft",
    gain: 0.1,
    gainUnit: "deg/s/rpm",
  },
};

process.stdout.write(emit(checkDocument(rotor)));
