import { TopDownParser } from "./parser.js";

/**
 * Порождает терминальную цепочку развёртыванием грамматики (синтез образа).
 */
export function generateTerminalChain(grammar, start, maxDepth = 30) {
  const expand = (symbol, depth) => {
    if (grammar.terminals.has(symbol)) return [symbol];
    if (depth > maxDepth) return null;

    const rules = grammar.rulesFor(symbol);
    // Предпочитаем короткие порождения (без бесконечной рекурсии b · X)
    const sorted = [...rules].sort((a, b) => {
      const aRec = a.rhs.some((s) => s === symbol) ? 1 : 0;
      const bRec = b.rhs.some((s) => s === symbol) ? 1 : 0;
      if (aRec !== bRec) return aRec - bRec;
      return a.rhs.length - b.rhs.length;
    });
    for (const prod of sorted) {
      const parts = [];
      for (const part of prod.rhs) {
        const sub = expand(part, depth + 1);
        if (!sub) {
          parts.length = 0;
          break;
        }
        parts.push(...sub);
      }
      if (parts.length) return parts;
    }
    return null;
  };

  return expand(start, 0);
}

/** Проверка: цепочка порождается из start и распознаётся обратно */
export function validateRoundTrip(grammar, start) {
  const chain = generateTerminalChain(grammar, start);
  if (!chain) return null;
  const parser = new TopDownParser(grammar);
  const parsed = parser.parse(chain, start);
  return parsed.success ? chain : null;
}
