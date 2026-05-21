import { PerceptronClassifier } from "./perceptron.js";
import { MLP } from "./mlp.js";
import {
  TRAINING_SET,
  INITIAL_WEIGHTS,
  CLASS_NAMES,
  FEATURE_LABELS,
} from "./vehicleData.js";

const weightsBody = document.getElementById("weights-body");
const logEl = document.getElementById("train-log");
const resultEl = document.getElementById("classify-result");
const epochMeta = document.getElementById("epoch-meta");
const networkSvg = document.getElementById("network-svg");

let perceptron = new PerceptronClassifier(3, 4, INITIAL_WEIGHTS);

function renderWeights() {
  weightsBody.innerHTML = "";
  perceptron.weights.forEach((row, classIdx) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${CLASS_NAMES[classIdx]}</td>${row
      .map((w) => `<td>${w.toFixed(3)}</td>`)
      .join("")}`;
    weightsBody.appendChild(tr);
  });
}

function formatStep(log) {
  const nets = log.nets.map((n) => n.toFixed(3)).join(", ");
  const outs = log.outputs.map((o) => o.toFixed(3)).join(", ");
  const err = log.errors.map((e) => e.toFixed(3)).join(", ");
  const action = log.updated
    ? `коррекция классов ${log.classesUpdated.map((i) => i + 1).join(", ")}`
    : "без коррекции";
  return `<div class="log-row">
    <strong>${log.sampleName}</strong> → класс ${log.targetClass + 1}
    <br>NET: [${nets}] · OUT: [${outs}] · E: [${err}]
    <br><em>${action}</em>
  </div>`;
}

function drawNetwork() {
  const w = 520;
  const h = 200;
  const inputs = 4;
  const outputs = 3;
  const ix = 40;
  const ox = w - 60;
  const cy = h / 2;

  let lines = "";
  for (let i = 0; i < inputs; i++) {
    const y1 = 30 + i * 40;
    for (let j = 0; j < outputs; j++) {
      const y2 = 40 + j * 50;
      lines += `<line x1="${ix}" y1="${y1}" x2="${ox}" y2="${y2}" stroke="#475569" stroke-width="1"/>`;
    }
  }

  const inNodes = Array.from({ length: inputs }, (_, i) => {
    const y = 30 + i * 40;
    return `<circle cx="${ix}" cy="${y}" r="10" fill="#38bdf8"/><text x="${ix - 28}" y="${y + 4}" fill="#94a3b8" font-size="10">${i}</text>`;
  }).join("");

  const outNodes = Array.from({ length: outputs }, (_, j) => {
    const y = 40 + j * 50;
    return `<circle cx="${ox}" cy="${y}" r="12" fill="#f59e0b"/><text x="${ox + 18}" y="${y + 4}" fill="#e2e8f0" font-size="10">${j + 1}</text>`;
  }).join("");

  networkSvg.innerHTML = `
    <svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}">
      ${lines}
      ${inNodes}
      ${outNodes}
      <text x="${ix - 5}" y="12" fill="#64748b" font-size="11">вход</text>
      <text x="${ox - 10}" y="18" fill="#64748b" font-size="11">выход</text>
    </svg>`;
}

function runLabSteps() {
  perceptron = new PerceptronClassifier(3, 4, INITIAL_WEIGHTS);
  perceptron.history = [];
  logEl.innerHTML = "<p>Обучение по шагам (как в методичке):</p>";

  for (const sample of [TRAINING_SET[0], TRAINING_SET[1]]) {
    perceptron.trainSample(sample.features, sample.classIndex, sample.name, "method");
    logEl.innerHTML += formatStep(perceptron.history.at(-1));
  }
  const kamaz = TRAINING_SET[2];
  const kamazPred = perceptron.predict(kamaz.features);
  logEl.innerHTML += `<div class="log-row"><strong>КамАЗ</strong> — NET: [${kamazPred.nets
    .map((n) => n.toFixed(3))
    .join(", ")}]. Класс ${kamaz.classIndex + 1} ${
    kamazPred.classIndex === kamaz.classIndex
      ? "— коррекция не требуется (методичка)"
      : "— при текущих весах нужна коррекция"
  }</div>`;
  renderWeights();
  epochMeta.textContent =
    "Шаги Ока и Газель (табл. 4–5). Полное обучение — кнопка «Обучить до сходимости».";
}

function trainToConvergence() {
  perceptron = new PerceptronClassifier(3, 4, INITIAL_WEIGHTS);
  const { converged, epochs } = perceptron.trainUntilConverged(TRAINING_SET);
  logEl.innerHTML = epochs
    .map((e) => `<div class="log-row">Эпоха ${e.epoch}: коррекций ${e.corrections}</div>`)
    .join("");
  epochMeta.textContent = converged
    ? `Сеть обучена за ${epochs.length} эпох(и).`
    : `Сходимость не достигнута за ${epochs.length} эпох.`;
  renderWeights();
}

function classifyCustom() {
  const features = [0, 1, 2, 3].map((i) => {
    const el = document.getElementById(`f${i}`);
    return parseFloat(el.value) || 0;
  });
  const { classIndex, outputs, nets } = perceptron.predict(features);
  resultEl.innerHTML = `
    <p>Класс: <strong>${CLASS_NAMES[classIndex]}</strong> (${classIndex + 1})</p>
    <p>NET: ${nets.map((n) => n.toFixed(3)).join(", ")}</p>
    <p>OUT: ${outputs.map((o) => o.toFixed(3)).join(", ")}</p>`;
}

function runMlpDemo() {
  const mlp = new MLP([4, 5, 3], 0.2);
  for (let e = 0; e < 200; e++) {
    for (const s of TRAINING_SET) {
      mlp.trainSample(s.features, s.classIndex);
    }
  }
  const lines = TRAINING_SET.map((s) => {
    const pred = mlp.predict(s.features);
    return `${s.name}: предсказан класс ${pred + 1} (${CLASS_NAMES[pred]})`;
  });
  document.getElementById("mlp-result").innerHTML = lines.join("<br>");
}

document.getElementById("btn-lab-steps").addEventListener("click", runLabSteps);
document.getElementById("btn-train").addEventListener("click", trainToConvergence);
document.getElementById("btn-classify").addEventListener("click", classifyCustom);
document.getElementById("btn-mlp").addEventListener("click", runMlpDemo);
document.getElementById("btn-reset").addEventListener("click", () => {
  perceptron = new PerceptronClassifier(3, 4, INITIAL_WEIGHTS);
  renderWeights();
  logEl.innerHTML = "";
  epochMeta.textContent = "";
});

[0, 1, 2].forEach((i) => {
  document.getElementById(`preset-${i}`).addEventListener("click", () => {
    const s = TRAINING_SET[i];
    s.features.forEach((v, j) => {
      document.getElementById(`f${j}`).value = v;
    });
    classifyCustom();
  });
});

renderWeights();
drawNetwork();
runLabSteps();
