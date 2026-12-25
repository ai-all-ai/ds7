// SPDX licence expressions: "(MIT OR GPL-3.0-only) AND BSD-3-Clause". Only what a decision needs: is it allowed by a list?
// OR: one side is enough. AND: both are needed. "X WITH exception" and "X+" count as X only when listed in that exact form.
export function allowed(expression, list) {
  const tokens = String(expression).match(/[()]|[^\s()]+/g) ?? [];
  const ids = new Set(list.map((x) => x.toLowerCase()));
  let i = 0;
  const is = (word) => tokens[i]?.toUpperCase() === word;
  const either = () => {
    let ok = both();
    while (is('OR')) {
      i++;
      ok = both() || ok;
    }
    return ok;
  };
  const both = () => {
    let ok = one();
    while (is('AND')) {
      i++;
      ok = one() && ok;
    }
    return ok;
  };
  const one = () => {
    if (tokens[i] === '(') {
      i++;
      const ok = either();
      if (tokens[i++] !== ')') throw new Error('unbalanced');
      return ok;
    }
    let id = tokens[i++];
    if (!id || id === ')') throw new Error('incomplete');
    if (is('WITH')) id += ` WITH ${tokens[(i += 2) - 1]}`;
    return ids.has(id.toLowerCase());
  };
  try {
    const ok = either();
    return i === tokens.length && ok;
  } catch {
    return false; // not an SPDX expression ("SEE LICENSE IN x"): a person reads it
  }
}
