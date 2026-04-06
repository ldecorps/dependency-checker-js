/**
 * Tarjan SCC; components with >1 node or self-edge are reported as cycles.
 * @param {string[]} nodes
 * @param {Iterable<string>} edgeKeys "a>b"
 * @returns {string[][]}
 */
export function findComponentCycles(nodes, edgeKeys) {
  const adj = new Map(nodes.map((n) => [n, []]));
  for (const k of edgeKeys) {
    const [a, b] = k.split(">");
    if (adj.has(a) && adj.has(b)) adj.get(a).push(b);
  }

  let idx = 0;
  const stack = [];
  const onStack = new Set();
  const index = new Map();
  const low = new Map();
  /** @type {string[][]} */
  const sccs = [];

  function strongconnect(v) {
    index.set(v, idx);
    low.set(v, idx);
    idx += 1;
    stack.push(v);
    onStack.add(v);

    for (const w of adj.get(v) ?? []) {
      if (!index.has(w)) {
        strongconnect(w);
        low.set(v, Math.min(low.get(v), low.get(w)));
      } else if (onStack.has(w)) {
        low.set(v, Math.min(low.get(v), index.get(w)));
      }
    }

    if (low.get(v) === index.get(v)) {
      /** @type {string[]} */
      const comp = [];
      let w;
      do {
        w = stack.pop();
        onStack.delete(w);
        comp.push(w);
      } while (w !== v);
      const hasMulti = comp.length > 1;
      const selfLoop = comp.length === 1 && (adj.get(comp[0]) ?? []).includes(comp[0]);
      if (hasMulti || selfLoop) sccs.push(comp);
    }
  }

  for (const v of nodes) {
    if (!index.has(v)) strongconnect(v);
  }

  return sccs;
}
