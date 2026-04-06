#!/usr/bin/env node
import { runMain } from "../src/cli.mjs";

await runMain(process.argv.slice(2), process);
