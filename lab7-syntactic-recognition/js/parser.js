/**
 * Грамматические разборы сверху вниз (порождение) и снизу вверх (свёртывание).
 */

function cloneState(symbols) {
  return symbols.map((s) => (typeof s === "string" ? s : { ...s }));
}

function statesEqual(a, b) {
  if (a.length !== b.length) return false;
  return a.every((x, i) => x === b[i]);
}

/**
 * Снизу вверх: итеративное свёртывание подстрок по правилам α → β₁ · β₂ · …
 */
export class BottomUpParser {
  constructor(grammar, options = {}) {
    this.grammar = grammar;
    this.maxSteps = options.maxSteps ?? 500;
    this.maxBacktrack = options.maxBacktrack ?? 2000;
  }

  /**
   * @param {string[]} input — цепочка терминалов
   * @param {string[]} goals — допустимые начальные символы (например S и T)
   */
  parse(input, goals = [this.grammar.start]) {
    const steps = [];
    let symbols = [...input];
    const goalSet = new Set(goals);

    const tryReduce = () => {
      for (const prod of this.grammar.productions) {
        const len = prod.rhs.length;
        if (len === 0) continue;
        for (let i = 0; i <= symbols.length - len; i++) {
          const slice = symbols.slice(i, i + len);
          if (slice.every((s, j) => s === prod.rhs[j])) {
            const next = [
              ...symbols.slice(0, i),
              prod.lhs,
              ...symbols.slice(i + len),
            ];
            return { next, prod, index: i, from: slice };
          }
        }
      }
      return null;
    };

    steps.push({
      action: "input",
      symbols: cloneState(symbols),
      note: "Терминальная цепочка",
    });

    let backtracks = 0;
    const visited = new Set();

    const search = (current, depth) => {
      if (depth > this.maxSteps) {
        return { success: false, symbols: current, steps, reason: "Превышен лимит шагов" };
      }

      const key = current.join("|");
      if (visited.has(key)) return null;
      visited.add(key);

      if (current.length === 1 && goalSet.has(current[0])) {
        return { success: true, symbols: current, steps, startSymbol: current[0] };
      }

      const reductions = [];
      for (const prod of this.grammar.productions) {
        const len = prod.rhs.length;
        for (let i = 0; i <= current.length - len; i++) {
          const slice = current.slice(i, i + len);
          if (len > 0 && slice.every((s, j) => s === prod.rhs[j])) {
            const next = [
              ...current.slice(0, i),
              prod.lhs,
              ...current.slice(i + len),
            ];
            reductions.push({ next, prod, index: i, from: slice });
          }
        }
      }

      // Эвристика: сначала более длинные правила, затем по порядку в грамматике
      reductions.sort((a, b) => b.prod.rhs.length - a.prod.rhs.length);

      for (const r of reductions) {
        if (backtracks++ > this.maxBacktrack) {
          return { success: false, symbols: current, steps, reason: "Слишком много ветвлений" };
        }
        steps.push({
          action: "reduce",
          symbols: cloneState(r.next),
          rule: `${r.prod.lhs} ← ${r.prod.rhs.join(" · ")}`,
          span: r.from.join(""),
          index: r.index,
        });
        const result = search(r.next, depth + 1);
        if (result?.success) return result;
        steps.pop();
      }

      return null;
    };

    const greedy = () => {
      let current = [...input];
      for (let step = 0; step < this.maxSteps; step++) {
        if (current.length === 1 && goalSet.has(current[0])) {
          return { success: true, symbols: current, steps, startSymbol: current[0] };
        }
        const r = tryReduce();
        if (!r) break;
        steps.push({
          action: "reduce",
          symbols: cloneState(r.next),
          rule: `${r.prod.lhs} ← ${r.prod.rhs.join(" · ")}`,
          span: r.from.join(""),
          index: r.index,
        });
        current = r.next;
      }
      return null;
    };

    const greedyResult = greedy();
    if (greedyResult?.success) return greedyResult;

    steps.length = 1;
    const full = search([...input], 0);
    if (full?.success) return full;

    return {
      success: false,
      symbols: [...input],
      steps,
      reason: full?.reason ?? "Не удалось свернуть цепочку к начальному символу",
    };
  }
}

/**
 * Сверху вниз: развёртывание начального символа с сопоставлением терминалов.
 */
export class TopDownParser {
  constructor(grammar, options = {}) {
    this.grammar = grammar;
    this.maxDepth = options.maxDepth ?? 40;
  }

  parse(input, start = this.grammar.start) {
    const steps = [];
    const inputStr = input.join("");

    const match = (pattern, pos) => {
      if (pos + pattern.length > input.length) return null;
      for (let i = 0; i < pattern.length; i++) {
        if (input[pos + i] !== pattern[i]) return null;
      }
      return pos + pattern.length;
    };

    const expand = (symbol, pos, depth) => {
      if (depth > this.maxDepth) return null;

      if (this.grammar.terminals.has(symbol)) {
        if (pos < input.length && input[pos] === symbol) {
          steps.push({
            action: "match",
            symbol,
            pos,
            stack: [symbol],
          });
          return pos + 1;
        }
        return null;
      }

      for (const prod of this.grammar.rulesFor(symbol)) {
        steps.push({
          action: "expand",
          rule: `${symbol} → ${prod.rhs.join(" · ")}`,
          pos,
        });

        let cursor = pos;
        let ok = true;
        for (const part of prod.rhs) {
          const next = expand(part, cursor, depth + 1);
          if (next === null) {
            ok = false;
            break;
          }
          cursor = next;
        }
        if (ok && cursor !== null) return cursor;
        while (steps.length && steps[steps.length - 1].action !== "expand") {
          steps.pop();
        }
        steps.pop();
      }
      return null;
    };

    const end = expand(start, 0, 0);
    const success = end === input.length;

    return {
      success,
      steps,
      consumed: end ?? 0,
      startSymbol: success ? start : null,
      reason: success ? null : "Несовпадение при разборе сверху вниз",
    };
  }
}
