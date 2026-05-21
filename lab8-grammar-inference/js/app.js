import {
  inferGrammar,
  formatProductions,
  DEFAULT_SAMPLES,
  generateFromGrammar,
  canGenerate,
} from "./grammarInference.js";

const samplesInput = document.getElementById("samples-input");
const btnInfer = document.getElementById("btn-infer");
const btnGenerate = document.getElementById("btn-generate");
const stage1El = document.getElementById("stage1-rules");
const stage2El = document.getElementById("stage2-rules");
const stage3El = document.getElementById("stage3-rules");
const coverageEl = document.getElementById("coverage");
const generatedEl = document.getElementById("generated");
const metaEl = document.getElementById("meta");

function parseSamples(text) {
  return text
    .split(/[\n,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function renderCoverage(coverage) {
  coverageEl.innerHTML = coverage
    .map(
      (c) =>
        `<span class="chip ${c.ok ? "ok" : "fail"}">${c.word} ${c.ok ? "✓" : "✗"}</span>`
    )
    .join("");
}

function runInference() {
  const samples = parseSamples(samplesInput.value);
  if (!samples.length) {
    metaEl.textContent = "Введите хотя бы одну цепочку.";
    return;
  }

  const result = inferGrammar(samples);
  stage1El.textContent = formatProductions(result.stage1.productions);
  stage2El.textContent = formatProductions(result.stage2.productions);
  stage3El.textContent = formatProductions(result.final.productions);
  renderCoverage(result.coverage);

  metaEl.textContent = result.allMatch
    ? "Грамматика согласована с обучающей выборкой L(G) ⊇ {xi}."
    : "Внимание: не все цепочки порождаются финальной грамматикой.";
}

function runGenerate() {
  const samples = parseSamples(samplesInput.value);
  const result = inferGrammar(samples);
  const words = Array.from({ length: 12 }, () =>
    generateFromGrammar(result.final.productions)
  ).filter(Boolean);
  generatedEl.textContent = words.join(", ") || "—";
}

document.querySelectorAll("[data-preset]").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (btn.dataset.preset === "default") {
      samplesInput.value = DEFAULT_SAMPLES.join("\n");
    }
    runInference();
  });
});

btnInfer.addEventListener("click", runInference);
btnGenerate.addEventListener("click", runGenerate);

samplesInput.value = DEFAULT_SAMPLES.join("\n");
runInference();
