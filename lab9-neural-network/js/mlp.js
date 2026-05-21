import { linearThreshold } from "./activation.js";

/**
 * Многослойный персептрон (прямое распространение + упрощённое обучение).
 * NET_jl = Σ w_ijl * x_il, OUT_jl = F(NET_jl - θ_jl)
 */
export class MLP {
  constructor(layerSizes, learningRate = 0.15) {
    this.layerSizes = layerSizes;
    this.lr = learningRate;
    this.weights = [];
    this.thetas = [];

    for (let l = 1; l < layerSizes.length; l++) {
      const rows = layerSizes[l];
      const cols = layerSizes[l - 1];
      this.weights[l] = Array.from({ length: rows }, () =>
        Array.from({ length: cols }, () => (Math.random() - 0.5) * 0.08)
      );
      this.thetas[l] = Array.from({ length: rows }, () => (Math.random() - 0.5) * 0.05);
    }
  }

  forward(x) {
    const activations = [x];
    const nets = [null];

    for (let l = 1; l < this.layerSizes.length; l++) {
      const prev = activations[l - 1];
      const net = this.weights[l].map((wRow, j) => {
        let s = -this.thetas[l][j];
        for (let i = 0; i < prev.length; i++) s += wRow[i] * prev[i];
        return s;
      });
      const out = net.map((n) => linearThreshold(n));
      nets.push(net);
      activations.push(out);
    }

    return { activations, nets };
  }

  predict(x) {
    const { activations } = this.forward(x);
    const out = activations[activations.length - 1];
    let best = 0;
    for (let i = 1; i < out.length; i++) if (out[i] > out[best]) best = i;
    return best;
  }

  /** Обучение с учителем: целевой класс → one-hot на выходе */
  trainSample(x, targetClass) {
    const numOut = this.layerSizes[this.layerSizes.length - 1];
    const target = Array.from({ length: numOut }, (_, i) => (i === targetClass ? 1 : 0));
    const { activations, nets } = this.forward(x);
    const L = this.layerSizes.length - 1;
    const errors = [null];
    errors[L] = activations[L].map((out, j) => target[j] - out);

    for (let l = L - 1; l >= 1; l--) {
      errors[l] = activations[l].map((_, j) => {
        let sum = 0;
        for (let k = 0; k < errors[l + 1].length; k++) {
          sum += errors[l + 1][k] * this.weights[l + 1][k][j];
        }
        const net = nets[l][j];
        return sum * (net > 0 && net < 1 ? 1 : 0);
      });
    }

    for (let l = 1; l <= L; l++) {
      for (let j = 0; j < this.layerSizes[l]; j++) {
        this.thetas[l][j] -= this.lr * errors[l][j];
        for (let i = 0; i < this.layerSizes[l - 1]; i++) {
          this.weights[l][j][i] += this.lr * errors[l][j] * activations[l - 1][i];
        }
      }
    }
  }
}
