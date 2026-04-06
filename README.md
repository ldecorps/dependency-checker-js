# dependency-checker-js

Node.js CLI inspired by **[unclebob/dependency-checker](https://github.com/unclebob/dependency-checker)** (Clojure). It reads a **JSON** config whose keys mirror the EDN tool (`allowed-dependencies`, `forbidden-dependencies`, …), discovers **components** from the second path segment under `source-path`, scans static `import` / `require`, and reports **violations**, **cycles**, and **instability / distance** metrics.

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
