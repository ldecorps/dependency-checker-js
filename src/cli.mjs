import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { configToJson, loadConfig, normalizeConfig } from "./config.mjs";
import { parseArgs, printHelp } from "./parse-args.mjs";
import { inferConfigFromProject, runCheck } from "./run-check.mjs";

/**
 * @param {string[]} argv
 * @param {typeof process} proc
 */
export async function runMain(argv, proc) {
  let parsed;
  try {
    parsed = parseArgs(argv);
  } catch (e) {
    proc.stderr.write(`${e}\n`);
    proc.exitCode = 2;
    return;
  }

  if (parsed.help) {
    proc.stdout.write(printHelp());
    proc.exitCode = 0;
    return;
  }

  const cwd = proc.cwd();

  if (parsed.init) {
    if (!parsed.configPath) {
      proc.stderr.write("Config path required for --init\n");
      proc.exitCode = 2;
      return;
    }
    const cfg = await inferConfigFromProject(cwd, parsed.sourcePath);
    const path = resolve(cwd, parsed.configPath);
    await writeFile(path, configToJson(cfg), "utf8");
    proc.stdout.write(`Wrote ${path}\n`);
    proc.exitCode = 0;
    return;
  }

  if (!parsed.configPath) {
    proc.stdout.write(printHelp());
    proc.exitCode = 1;
    return;
  }

  const cfgPath = resolve(cwd, parsed.configPath);
  let cfg;
  try {
    cfg = await loadConfig(cfgPath);
  } catch (e) {
    proc.stderr.write(`Config: ${e}\n`);
    proc.exitCode = 1;
    return;
  }

  const merged = normalizeConfig({
    ...cfg,
    ...(parsed.sourcePathFromFlag
      ? { "source-path": parsed.sourcePath }
      : {}),
  });

  const { report, exitCode } = await runCheck(cwd, merged);
  proc.stdout.write(report);
  proc.exitCode = exitCode;
}
