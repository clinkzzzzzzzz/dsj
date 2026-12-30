import { context } from "esbuild";

const server = await context({});
const { port } = await server.serve({ servedir: "build/site", host: "127.0.0.1", port: 4173 });
console.log(`DSJ demo at http://127.0.0.1:${port}/`);
