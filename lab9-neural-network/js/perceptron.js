import { linearThreshold } from "./activation.js";

/**
 * Персептрон с отдельным вектором весов на класс (как в методичке).
 * Режим method: w_ij += E_j (как в табл. 4–5 методички).
 * Режим product: w_ij += E_j * x_i (классический персептрон).
 */
export class PerceptronClassifier {
  constructor(numClasses, numFeatures, initialWeights = null) {
    this.numClasses = numClasses;
    this.numFeatures = numFeatures;
    this.weights = initialWeights
      ? initialWeights.map((row) => [...row])
      : Array.from({ length: numClasses }, () =>
          Array.from({ length: numFeatures }, () => (Math.random() - 0.5) * 0.1)
        );
    this.history = [];
  }

  /** NET_j = Σ w_ji * x_i (без отдельного порога в сумме — bias в w[0] при x[0]=1 или вес на признак 0) */
  netInput(features, classIndex) {
    let sum = 0;
    for (let i = 0; i < this.numFeatures; i++) {
      sum += this.weights[classIndex][i] * features[i];
    }
    return sum;
  }

  outputs(features) {
    return this.weights.map((_, j) => linearThreshold(this.netInput(features, j)));
  }

  predict(features) {
    const nets = this.weights.map((_, j) => this.netInput(features, j));
    const outs = nets.map((n) => linearThreshold(n));
    let best = 0;
    for (let j = 1; j < nets.length; j++) {
      if (nets[j] > nets[best]) best = j;
    }
    return { classIndex: best, outputs: outs, nets };
  }

  /** Один шаг обучения по методичке: E = d − NET, коррекция целевого и победившего класса */
  trainSample(features, targetClass, sampleName = "", mode = "method") {
    const { outputs, nets } = this.predict(features);
    const target = Array.from({ length: this.numClasses }, (_, j) =>
      j === targetClass ? 1 : 0
    );

    const errors = target.map((d, j) => d - nets[j]);
    const maxIdx = nets.indexOf(Math.max(...nets));
    const needsUpdate = maxIdx !== targetClass;

    const stepLog = {
      sampleName,
      features: [...features],
      targetClass,
      nets: [...nets],
      outputs: [...outputs],
      errors: [...errors],
      updated: false,
      classesUpdated: [],
    };

    if (needsUpdate) {
      const toUpdate = new Set([targetClass, maxIdx]);
      for (const j of toUpdate) {
        for (let i = 0; i < this.numFeatures; i++) {
          this.weights[j][i] +=
            mode === "method" ? errors[j] : errors[j] * features[i];
        }
        stepLog.classesUpdated.push(j);
      }
      stepLog.updated = true;
    }

    this.history.push(stepLog);
    return stepLog;
  }

  /** Эпоха: все образы; возвращает число коррекций */
  trainEpoch(samples, mode = "product") {
    let corrections = 0;
    for (const s of samples) {
      const log = this.trainSample(s.features, s.classIndex, s.name, mode);
      if (log.updated) corrections++;
    }
    return corrections;
  }

  trainUntilConverged(samples, maxEpochs = 50, mode = "product") {
    const epochs = [];
    for (let e = 0; e < maxEpochs; e++) {
      const corrections = this.trainEpoch(samples, mode);
      epochs.push({ epoch: e + 1, corrections });
      if (corrections === 0) return { converged: true, epochs };
    }
    return { converged: false, epochs };
  }

  cloneWeights() {
    return this.weights.map((row) => [...row]);
  }
}
