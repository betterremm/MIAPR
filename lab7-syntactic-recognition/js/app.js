import { BottomUpParser, TopDownParser } from "./parser.js";
import {
  squareGrammar,
  VALID_SQUARE_CHAIN,
  INVALID_SQUARE_SAMPLES,
} from "./squareGrammar.js";
import {
  chromosomeGrammar,
  CHROMOSOME_PRESETS,
} from "./chromosomeGrammar.js";
import { pdlGrammar, PDL_PRESETS } from "./pdlGrammar.js";
import {
  drawSquare,
  drawChromosome,
  drawPdl,
  renderParseTree,
} from "./canvasRenderer.js";

const squareCanvas = document.getElementById("square-canvas");
const chromCanvas = document.getElementById("chromosome-canvas");
const pdlCanvas = document.getElementById("pdl-canvas");

const squareChainInput = document.getElementById("square-chain");
const chromChainInput = document.getElementById("chromosome-chain");
const parseModeSelect = document.getElementById("parse-mode");

function tokenize(input, alphabet) {
  const raw = input.trim().toLowerCase();
  if (!raw) return [];
  if (raw.includes(" ")) return raw.split(/\s+/).filter(Boolean);
  if (alphabet.has("a1")) {
    return raw.match(/a1|a2|./g) ?? [];
  }
  return [...raw.replace(/\s/g, "")];
}

function runSquareDemo() {
  const chain = tokenize(squareChainInput.value, squareGrammar.terminals);
  const mode = parseModeSelect.value;
  const parser =
    mode === "top-down"
      ? new TopDownParser(squareGrammar)
      : new BottomUpParser(squareGrammar);
  const result =
    mode === "top-down"
      ? parser.parse(chain)
      : parser.parse(chain, ["S"]);

  drawSquare(squareCanvas.getContext("2d"), result.success, chain);
  renderParseTree(document.getElementById("square-log"), result.steps ?? [], result.success);

  const meta = document.getElementById("square-meta");
  meta.textContent = result.success
    ? `Распознан квадрат (S). Режим: ${mode === "top-down" ? "сверху вниз" : "снизу вверх"}.`
    : `Не поддаётся разбору: ${result.reason ?? "ошибка"}`;
}

function runChromosomeDemo() {
  const chain = tokenize(chromChainInput.value, chromosomeGrammar.terminals);
  const bottomUp = new BottomUpParser(chromosomeGrammar);
  const result = bottomUp.parse(chain, ["S", "T"]);

  const cls = result.success ? result.startSymbol : null;
  drawChromosome(chromCanvas.getContext("2d"), chain, cls);
  renderParseTree(
    document.getElementById("chromosome-log"),
    result.steps ?? [],
    result.success
  );

  const meta = document.getElementById("chromosome-meta");
  if (!result.success) {
    meta.textContent = `Класс не определён (${result.reason ?? "разбор не удался"}).`;
    return;
  }
  meta.textContent =
    result.startSymbol === "S"
      ? "Телоцентрическая хромосома (начальный символ S)."
      : "V-образная хромосома (начальный символ T).";
}

function runPdlDemo() {
  const presetId = document.getElementById("pdl-preset").value;
  const preset = PDL_PRESETS.find((p) => p.id === presetId) ?? PDL_PRESETS[0];
  const chain = preset.chain;
  const td = new TopDownParser(pdlGrammar).parse(chain);
  const bu = new BottomUpParser(pdlGrammar).parse(chain, ["Picture"]);

  drawPdl(pdlCanvas.getContext("2d"), preset.segments, td.success || bu.success);
  renderParseTree(
    document.getElementById("pdl-log"),
    td.steps?.length ? td.steps : bu.steps ?? [],
    td.success || bu.success
  );

  document.getElementById("pdl-meta").textContent = `Цепочка: ${chain.join(" ")}. ${
    td.success ? "Разбор сверху вниз OK." : ""
  } ${bu.success ? "Разбор снизу вверх OK." : ""}`;
}

function bindSquarePresets() {
  document.querySelectorAll("[data-square]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.square;
      if (key === "valid") {
        squareChainInput.value = VALID_SQUARE_CHAIN.join(" ");
      } else {
        const sample = INVALID_SQUARE_SAMPLES.find((s) => s.label === key);
        if (sample) squareChainInput.value = sample.chain.join(" ");
      }
      runSquareDemo();
    });
  });
}

function bindChromosomePresets() {
  document.querySelectorAll("[data-chromosome]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const preset = CHROMOSOME_PRESETS.find((p) => p.id === btn.dataset.chromosome);
      if (preset) chromChainInput.value = preset.chain.join("");
      runChromosomeDemo();
    });
  });
}

document.getElementById("btn-square-parse").addEventListener("click", runSquareDemo);
document.getElementById("btn-chromosome-parse").addEventListener("click", runChromosomeDemo);
document.getElementById("btn-pdl-parse").addEventListener("click", runPdlDemo);
document.getElementById("pdl-preset").addEventListener("change", runPdlDemo);
parseModeSelect.addEventListener("change", runSquareDemo);

bindSquarePresets();
bindChromosomePresets();

squareChainInput.value = VALID_SQUARE_CHAIN.join(" ");
chromChainInput.value = CHROMOSOME_PRESETS[0].chain.join("");

runSquareDemo();
runChromosomeDemo();
runPdlDemo();
