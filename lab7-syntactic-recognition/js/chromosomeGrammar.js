import { Grammar, parseRhs } from "./grammar.js";
import { generateTerminalChain } from "./generate.js";

const rawProductions = [
  ["S", "Пара плеч · Пара плеч"],
  ["T", "Основание · Пара плеч"],
  ["Пара плеч", "Сторона · Пара плеч"],
  ["Пара плеч", "Пара плеч · Сторона"],
  ["Пара плеч", "Плечо · Правая часть"],
  ["Пара плеч", "Левая часть · Плечо"],
  ["Левая часть", "Плечо · c"],
  ["Правая часть", "c · Плечо"],
  ["Основание", "b · Основание"],
  ["Основание", "Основание · b"],
  ["Основание", "e"],
  ["Сторона", "b · Сторона"],
  ["Сторона", "Сторона · b"],
  ["Сторона", "b"],
  ["Сторона", "d"],
  ["Плечо", "b · Плечо"],
  ["Плечо", "Плечо · b"],
  ["Плечо", "a"],
];

export const chromosomeGrammar = new Grammar({
  terminals: ["a", "b", "c", "d", "e"],
  nonterminals: [
    "S",
    "T",
    "Основание",
    "Сторона",
    "Пара плеч",
    "Правая часть",
    "Левая часть",
    "Плечо",
  ],
  start: "S",
  productions: rawProductions.map(([lhs, rhs]) => ({
    lhs,
    rhs: parseRhs(rhs),
  })),
});

/** Короткие порождённые цепочки для демонстрации разбора */
export const TELOCENTRIC_SAMPLE = generateTerminalChain(chromosomeGrammar, "S", 25) ?? [
  "d",
  "b",
  "b",
  "a",
  "c",
  "a",
  "b",
  "b",
  "a",
  "c",
  "a",
];

export const V_SHAPED_SAMPLE = generateTerminalChain(chromosomeGrammar, "T", 25) ?? [
  "e",
  "b",
  "b",
  "a",
  "c",
  "a",
];

export const CHROMOSOME_PRESETS = [
  {
    id: "telocentric",
    name: "Телоцентрическая (S)",
    chain: [...TELOCENTRIC_SAMPLE],
    expected: "S",
  },
  {
    id: "v-shaped",
    name: "V-образная (T)",
    chain: [...V_SHAPED_SAMPLE],
    expected: "T",
  },
  {
    id: "invalid",
    name: "Некорректная цепочка",
    chain: "abcde".split(""),
    expected: null,
  },
];
