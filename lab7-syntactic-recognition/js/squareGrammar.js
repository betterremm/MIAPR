import { Grammar } from "./grammar.js";

/**
 * Грамматика квадрата (методичка):
 * S → A a1 O2,  O2 → A O1 a1,  O1 → L a2 a2
 * Линейная проекция на терминалы a1, a2:
 */
export const squareGrammar = new Grammar({
  terminals: ["a1", "a2"],
  nonterminals: ["S", "O1", "O2"],
  start: "S",
  productions: [
    { lhs: "S", rhs: ["O2"] },
    { lhs: "O2", rhs: ["a1", "a1", "O1"] },
    { lhs: "O1", rhs: ["a2", "a2"] },
  ],
});

/** Порождающая цепочка для валидного квадрата */
export const VALID_SQUARE_CHAIN = ["a1", "a1", "a2", "a2"];

export const INVALID_SQUARE_SAMPLES = [
  { chain: ["a1", "a2", "a1", "a2"], label: "Чередование сторон" },
  { chain: ["a1", "a1", "a1", "a2"], label: "Три горизонтальных отрезка" },
  { chain: ["a2", "a2", "a1", "a1"], label: "Неверный порядок" },
];
