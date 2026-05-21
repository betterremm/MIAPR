import { Grammar } from "./grammar.js";

/**
 * Упрощённый фрагмент PDL (Picture Description Language):
 * структуры — ориентированные отрезки, соединение в head/tail.
 */
export const pdlGrammar = new Grammar({
  terminals: ["h", "v", "d"],
  nonterminals: ["Picture", "Chain", "Segment", "Join"],
  start: "Picture",
  productions: [
    { lhs: "Picture", rhs: ["Chain"] },
    { lhs: "Picture", rhs: ["Join"] },
    { lhs: "Chain", rhs: ["Segment", "Chain"] },
    { lhs: "Chain", rhs: ["Segment"] },
    { lhs: "Join", rhs: ["Segment", "Segment"] },
    { lhs: "Segment", rhs: ["h"] },
    { lhs: "Segment", rhs: ["v"] },
    { lhs: "Segment", rhs: ["d"] },
  ],
});

export const PDL_PRESETS = [
  {
    id: "chain",
    name: "Цепочка (head-tail)",
    chain: ["h", "h", "v", "v"],
    segments: [
      { type: "h", x1: 40, y1: 120, x2: 120, y2: 120 },
      { type: "h", x1: 120, y1: 120, x2: 200, y2: 120 },
      { type: "v", x1: 200, y1: 120, x2: 200, y2: 200 },
      { type: "v", x1: 200, y1: 200, x2: 200, y2: 280 },
    ],
  },
  {
    id: "join",
    name: "Стыковка (рис. 2 — вариант)",
    chain: ["h", "v"],
    segments: [
      { type: "h", x1: 60, y1: 150, x2: 160, y2: 150 },
      { type: "v", x1: 160, y1: 150, x2: 160, y2: 250 },
    ],
  },
  {
    id: "diag",
    name: "Диагональный фрагмент",
    chain: ["d", "h", "v"],
    segments: [
      { type: "d", x1: 50, y1: 220, x2: 130, y2: 140 },
      { type: "h", x1: 130, y1: 140, x2: 210, y2: 140 },
      { type: "v", x1: 210, y1: 140, x2: 210, y2: 220 },
    ],
  },
];
