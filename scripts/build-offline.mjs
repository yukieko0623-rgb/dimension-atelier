import { build } from "./project.mjs";
build(process.argv.includes("--lite") ? "lite" : "full");
