import { build } from "./project.mjs";
await build(process.argv.includes("--lite") ? "lite" : "full");
