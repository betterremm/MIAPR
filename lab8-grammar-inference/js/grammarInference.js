/**
 * Вывод грамматики из обучающей выборки (лаб. №8).
 */

const RESIDUAL_LEN = 2;
const START = "S";

export const DEFAULT_SAMPLES = [
  "caaab",
  "bbaab",
  "caab",
  "bbab",
  "cab",
  "bbb",
  "cb",
];

export const EXPECTED_FINAL = {
  productions: [
    { lhs: "S", rhs: ["c", "A"] },
    { lhs: "S", rhs: ["b", "B"] },
    { lhs: "A", rhs: ["a", "A"] },
    { lhs: "B", rhs: ["b", "A"] },
    { lhs: "A", rhs: ["b"] },
  ],
};

function cloneProductions(list) {
  return list.map((p) => ({ lhs: p.lhs, rhs: [...p.rhs] }));
}

function isNonterminal(sym) {
  return sym === START || /^A\d*$/.test(sym) || /^[A-Z]$/.test(sym);
}

function isTerminal(sym) {
  return /^[a-z]$/.test(sym);
}

export function canGenerate(word, productions, start = START) {
  const matchNt = (nt, pos) => {
    const ends = [];
    for (const rule of productions.filter((p) => p.lhs === nt)) {
      ends.push(...matchSeq(rule.rhs, pos));
    }
    return ends;
  };

  const matchSeq = (syms, pos) => {
    let positions = [pos];
    for (const sym of syms) {
      const next = [];
      for (const p of positions) {
        if (isTerminal(sym)) {
          if (p < word.length && word[p] === sym) next.push(p + 1);
        } else if (isNonterminal(sym)) {
          next.push(...matchNt(sym, p));
        }
      }
      positions = next;
      if (!positions.length) return [];
    }
    return positions;
  };

  return matchNt(start, 0).includes(word.length);
}

/** Наибольший префикс, разобранный из S (включая «застревание» в нетерминале) */
function longestPrefixFromS(word, productions) {
  let best = { pos: 0, nt: START };
  const seen = new Set();

  const visit = (nt, pos) => {
    const key = `${nt}|${pos}`;
    if (seen.has(key)) return;
    seen.add(key);
    if (pos > best.pos) best = { pos, nt };

    for (const rule of productions.filter((p) => p.lhs === nt)) {
      consumeRhs(rule.rhs, pos, (endPos, endNt) => {
        if (endPos <= word.length) visit(endNt, endPos);
      });
    }
  };

  const consumeRhs = (rhs, pos, done) => {
    const step = (idx, curPos, activeNt) => {
      if (idx === rhs.length) {
        done(curPos, activeNt);
        return;
      }
      const sym = rhs[idx];
      if (isTerminal(sym)) {
        if (curPos < word.length && word[curPos] === sym) {
          step(idx + 1, curPos + 1, activeNt);
        }
      } else {
        visit(sym, curPos);
        for (const rule of productions.filter((p) => p.lhs === sym)) {
          consumeRhs(rule.rhs, curPos, (p2, ntAfter) => {
            step(idx + 1, p2, ntAfter);
          });
        }
      }
    };
    const lastNt = [...rhs].reverse().find(isNonterminal);
    step(0, pos, lastNt ?? START);
  };

  visit(START, 0);
  return best;
}

let ntCounter = 1;
function freshNT() {
  return `A${ntCounter++}`;
}

function addRule(productions, lhs, rhs) {
  const exists = productions.some(
    (p) => p.lhs === lhs && p.rhs.join("\0") === rhs.join("\0")
  );
  if (!exists) productions.push({ lhs, rhs });
}

/** Этап 1 */
export function stage1(samplesInput) {
  ntCounter = 1;
  const productions = [];
  let samples = [...new Set(samplesInput)];

  const maxLen = Math.max(...samples.map((s) => s.length), 0);
  for (const w of samples) {
    if (w.length === maxLen && w.length >= RESIDUAL_LEN) {
      const suffix = w.slice(-RESIDUAL_LEN);
      if (!samples.includes(suffix)) samples.push(suffix);
    }
  }

  samples = [...new Set(samples)].sort((a, b) => b.length - a.length);

  for (const word of samples) {
    if (canGenerate(word, productions)) continue;

    const { pos, nt } = longestPrefixFromS(word, productions);
    const rest = word.slice(pos);

    if (pos === 0) {
      let current = START;
      let i = 0;
      while (i < word.length - RESIDUAL_LEN) {
        const nextNt = freshNT();
        addRule(productions, current, [word[i], nextNt]);
        current = nextNt;
        i++;
      }
      addRule(productions, current, [...word.slice(-RESIDUAL_LEN)]);
      continue;
    }

    let current = nt;
    let i = 0;
    while (i < rest.length - RESIDUAL_LEN) {
      const existing = productions.find(
        (p) => p.lhs === current && p.rhs[0] === rest[i] && isNonterminal(p.rhs[1])
      );
      if (existing) {
        current = existing.rhs[1];
        i++;
        continue;
      }
      const nextNt = freshNT();
      addRule(productions, current, [rest[i], nextNt]);
      current = nextNt;
      i++;
    }

    const tail = [...rest.slice(-RESIDUAL_LEN)];
    if (tail.length === 1) {
      addRule(productions, current, tail);
    } else {
      addRule(productions, current, tail);
    }
  }

  return {
    productions: cloneProductions(productions),
    nonterminals: [...new Set(productions.map((p) => p.lhs))],
    samples,
  };
}

/** Этап 2 — слияние остатка Ar → t1 t2 с правилом An → t1 Am, Am → t2 */
export function stage2(stage1Result, samples = []) {
  let productions = cloneProductions(stage1Result.productions);
  const check = () => samples.every((w) => canGenerate(w, productions));

  let changed = true;
  while (changed) {
    changed = false;
    for (const res of productions.filter((p) => p.rhs.length === RESIDUAL_LEN)) {
      const [t1, t2] = res.rhs;
      for (const p of productions) {
        if (p.lhs === res.lhs || p.rhs.length !== 2) continue;
        if (p.rhs[0] !== t1 || !isNonterminal(p.rhs[1])) continue;
        const Am = p.rhs[1];
        if (Am === res.lhs) continue;
        const hasTail = productions.some(
          (x) => x.lhs === Am && x.rhs.length === 1 && x.rhs[0] === t2
        );
        if (!hasTail) continue;

        const trial = applyMerge(productions, res.lhs, p.lhs, res.rhs.join(""));
        if (samples.length && !samples.every((w) => canGenerate(w, trial))) continue;

        productions = trial;
        changed = true;
        break;
      }
      if (changed) break;
    }
  }

  return {
    productions: removeDuplicateRules(productions),
    nonterminals: uniqueLhs(productions),
  };
}

function applyMerge(productions, from, into, residualKey) {
  return productions
    .map((rule) => ({
      lhs: rule.lhs === from ? into : rule.lhs,
      rhs: rule.rhs.map((s) => (s === from ? into : s)),
    }))
    .filter((rule) => !(rule.lhs === from && rule.rhs.join("") === residualKey));
}

function languageFrom(nt, productions, maxLen = 12, limit = 400) {
  const out = new Set();
  const gen = (symbol, acc) => {
    if (out.size >= limit || acc.length > maxLen) return;
    if (isTerminal(symbol)) {
      out.add(acc + symbol);
      return;
    }
    for (const rule of productions.filter((p) => p.lhs === symbol)) {
      if (rule.rhs.every(isTerminal)) {
        const s = acc + rule.rhs.join("");
        if (s.length <= maxLen) out.add(s);
      } else {
        let cur = acc;
        for (const part of rule.rhs) {
          if (isTerminal(part)) cur += part;
          else {
            gen(part, cur);
            cur = null;
            break;
          }
        }
        if (cur !== null && cur.length <= maxLen) out.add(cur);
      }
    }
  };
  gen(nt, "");
  return out;
}

/** Этап 3 */
export function stage3(stage2Result) {
  let productions = cloneProductions(stage2Result.productions);
  let nts = uniqueLhs(productions).filter((n) => n !== START);

  let merged = true;
  while (merged) {
    merged = false;
    outer: for (let i = 0; i < nts.length; i++) {
      for (let j = i + 1; j < nts.length; j++) {
        const la = languageFrom(nts[i], productions);
        const lb = languageFrom(nts[j], productions);
        if (la.size && setsEqual(la, lb)) {
          productions = mergeNt(productions, nts[j], nts[i]);
          nts = nts.filter((n) => n !== nts[j]);
          merged = true;
          break outer;
        }
      }
    }
  }

  productions = removeDuplicateRules(productions);
  productions = renameToCanonical(productions);
  productions = removeDuplicateRules(productions);

  return { productions, nonterminals: uniqueLhs(productions) };
}

function setsEqual(a, b) {
  if (a.size !== b.size) return false;
  for (const x of a) if (!b.has(x)) return false;
  return true;
}

function mergeNt(productions, from, into) {
  return removeDuplicateRules(
    productions.map((p) => ({
      lhs: p.lhs === from ? into : p.lhs,
      rhs: p.rhs.map((s) => (s === from ? into : s)),
    }))
  );
}

function removeDuplicateRules(productions) {
  const seen = new Set();
  return productions.filter((p) => {
    const key = `${p.lhs}→${p.rhs.join("")}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function uniqueLhs(productions) {
  return [...new Set(productions.map((p) => p.lhs))];
}

function renameToCanonical(productions) {
  const map = new Map([[START, START]]);
  for (const p of productions.filter((r) => r.lhs === START)) {
    if (p.rhs[0] === "c" && isNonterminal(p.rhs[1])) map.set(p.rhs[1], "A");
    if (p.rhs[0] === "b" && isNonterminal(p.rhs[1])) map.set(p.rhs[1], "B");
  }
  let k = 0;
  for (const nt of uniqueLhs(productions)) {
    if (!map.has(nt)) map.set(nt, `N${k++}`);
  }
  return productions.map((p) => ({
    lhs: map.get(p.lhs) ?? p.lhs,
    rhs: p.rhs.map((s) => map.get(s) ?? s),
  }));
}

export function inferGrammar(samples) {
  const s1 = stage1(samples);
  const s2 = stage2(s1, s1.samples);
  const s3 = stage3(s2);
  const coverage = s1.samples.map((w) => ({
    word: w,
    ok: canGenerate(w, s3.productions),
  }));
  return { stage1: s1, stage2: s2, stage3: s3, final: s3, coverage, allMatch: coverage.every((c) => c.ok) };
}

export function generateFromGrammar(productions, start = START, depth = 0) {
  if (depth > 50) return "";
  if (isTerminal(start)) return start;
  const rules = productions.filter((p) => p.lhs === start);
  if (!rules.length) return "";
  const rule = rules[Math.floor(Math.random() * rules.length)];
  return rule.rhs.map((s) => generateFromGrammar(productions, s, depth + 1)).join("");
}

export function formatProductions(productions) {
  return productions.map((p) => `${p.lhs} → ${p.rhs.join(" ")}`).join("\n");
}
