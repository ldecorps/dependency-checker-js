/**
 * @param {string[]} argv
 */
export function parseArgs(argv) {
  const out = {
    _: [],
    help: false,
    init: false,
    forceInit: false,
    sourcePath: "src",
    sourcePathFromFlag: false,
    format: "text",
    configPath: null,
  };

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--help" || a === "-h") {
      out.help = true;
      continue;
    }
    if (a === "--init") {
      out.init = true;
      continue;
    }
    if (a === "--force-init") {
      out.forceInit = true;
      continue;
    }
    if (a === "--source-path") {
      out.sourcePath = argv[++i] ?? "src";
      out.sourcePathFromFlag = true;
      continue;
    }
    if (a === "--format") {
      out.format = argv[++i] ?? "text";
      continue;
    }
    if (a.startsWith("-")) {
      throw new Error(`Unknown option: ${a}`);
    }
    out._.push(a);
  }

  out.configPath = out._[0] ?? null;
  return out;
}

export function printHelp() {
  return `dependency-checker-js — component boundaries (inspired by unclebob/dependency-checker)

Usage:
  dependency-checker-js [config.json] [options]

Options:
  --help, -h           Show help
  --init               Write starter config (infer allowed-dependencies)
  --force-init         Overwrite existing config keys
  --source-path <dir>  Source root (default: src)
  --format <text|edn>  Output format (edn is JSON-like subset)
`;
}
