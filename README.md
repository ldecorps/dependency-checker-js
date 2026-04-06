# dependency-checker-js

Node.js CLI inspired by **[unclebob/dependency-checker](https://github.com/unclebob/dependency-checker)** (Clojure). It reads a **JSON** config whose keys mirror the EDN tool (`allowed-dependencies`, `forbidden-dependencies`, …), discovers **components** from the first directory segment under `source-path` (e.g. `src/ui/file.js` → `ui`), scans static `import` / `require`, and reports **violations**, **cycles**, and **instability / distance** metrics.

**Standalone repository** — ship and evolve this checker outside any application repo. It **only reads** your source files; it writes **`dependency-checker.json`** when you run **`--init`** / **`--force-init`** (policy file), not your product code.

## Usage

```bash
npm install
node bin/dependency-checker-js.mjs --help
node bin/dependency-checker-js.mjs dependency-checker.json
node bin/dependency-checker-js.mjs --init dependency-checker.json --source-path src
```

## Config (JSON)

- `source-path`: root for sources (default `src`)
- `allowed-dependencies`: map component name → allowed target components (arrays)
- `forbidden-dependencies`: array of `["from","to"]` or `{ "from", "to" }`
- `allowed-exceptions`: `{ "from-ns", "to-ns" }` using normalized `/`-separated paths
- `ignored-components`: component names excluded from metrics and rules
- `fail-on-violations`, `fail-on-cycles`: booleans
- `abstract-patterns`: optional glob substrings marking “abstract” files for abstractness ratio
