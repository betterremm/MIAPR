/**
 * Формальная грамматика G = <Vn, Vt, P, S>
 * Правила с оператором связности «·» задают последовательность частей.
 */
export class Grammar {
  /**
   * @param {object} config
   * @param {string[]} config.terminals
   * @param {string[]} config.nonterminals
   * @param {string} config.start
   * @param {{ lhs: string, rhs: string[] }[]} config.productions
   */
  constructor({ terminals, nonterminals, start, productions }) {
    this.terminals = new Set(terminals);
    this.nonterminals = new Set(nonterminals);
    this.start = start;
    this.productions = productions.map((p) => ({
      lhs: p.lhs,
      rhs: p.rhs,
    }));
  }

  /** Правила, где слева указанный нетерминал */
  rulesFor(lhs) {
    return this.productions.filter((p) => p.lhs === lhs);
  }

  /** Все правила с одним символом в правой части (для быстрого свёртывания) */
  get unaryRules() {
    return this.productions.filter((p) => p.rhs.length === 1);
  }
}

/** Разбор правой части «A · B · c» в массив символов */
export function parseRhs(rhsString) {
  return rhsString
    .split("·")
    .map((s) => s.trim())
    .filter(Boolean);
}
