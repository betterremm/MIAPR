const COLORS = {
  ok: "#22c55e",
  fail: "#ef4444",
  neutral: "#64748b",
  a1: "#3b82f6",
  a2: "#8b5cf6",
  arm: "#0ea5e9",
  base: "#f59e0b",
  side: "#a855f7",
};

export function clearCanvas(ctx, width, height) {
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, width, height);
}

/** Рисует квадрат по результату разбора */
export function drawSquare(ctx, recognized, chain) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  clearCanvas(ctx, w, h);

  const cx = w / 2;
  const cy = h / 2;
  const size = Math.min(w, h) * 0.35;

  ctx.lineWidth = 4;
  ctx.strokeStyle = recognized ? COLORS.ok : COLORS.fail;
  ctx.strokeRect(cx - size / 2, cy - size / 2, size, size);

  const labels = chain.map((t, i) => {
    const angle = (i / chain.length) * Math.PI * 2;
    const lx = cx + Math.cos(angle) * (size / 2 + 24);
    const ly = cy + Math.sin(angle) * (size / 2 + 24);
    return { t, lx, ly };
  });

  labels.forEach(({ t, lx, ly }) => {
    ctx.fillStyle = t === "a1" ? COLORS.a1 : COLORS.a2;
    ctx.beginPath();
    ctx.arc(lx, ly, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "12px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(t, lx, ly - 14);
  });

  ctx.fillStyle = "#94a3b8";
  ctx.font = "14px Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(
    recognized ? "Образ поддаётся разбору (квадрат)" : "Образ не поддаётся разбору",
    cx,
    h - 24
  );
}

/** Схема хромосомы по цепочке терминалов */
export function drawChromosome(ctx, chain, classification) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  clearCanvas(ctx, w, h);

  const margin = 40;
  const barH = 28;
  const y = h / 2 - barH / 2;
  const totalW = w - margin * 2;
  const segW = totalW / Math.max(chain.length, 1);

  chain.forEach((symbol, i) => {
    const x = margin + i * segW;
    let color = COLORS.neutral;
    if (symbol === "a") color = COLORS.arm;
    else if (symbol === "b") color = "#38bdf8";
    else if (symbol === "c") color = "#f472b6";
    else if (symbol === "d") color = COLORS.side;
    else if (symbol === "e") color = COLORS.base;

    ctx.fillStyle = color;
    ctx.fillRect(x, y, Math.max(segW - 1, 2), barH);
  });

  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 2;
  ctx.strokeRect(margin, y - 50, totalW, barH + 100);

  ctx.fillStyle = classification === "S" ? COLORS.ok : classification === "T" ? "#fbbf24" : COLORS.fail;
  ctx.font = "bold 16px Segoe UI, sans-serif";
  ctx.textAlign = "left";
  const label =
    classification === "S"
      ? "Телоцентрическая (S)"
      : classification === "T"
        ? "V-образная (T)"
        : "Не распознана";
  ctx.fillText(label, margin, y - 60);
}

/** PDL — ориентированные отрезки */
export function drawPdl(ctx, segments, recognized) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  clearCanvas(ctx, w, h);

  segments.forEach((seg, idx) => {
    const color =
      seg.type === "h" ? COLORS.a1 : seg.type === "v" ? COLORS.a2 : "#f97316";
    ctx.strokeStyle = color;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(seg.x1, seg.y1);
    ctx.lineTo(seg.x2, seg.y2);
    ctx.stroke();

    drawArrowHead(ctx, seg.x1, seg.y1, seg.x2, seg.y2, color);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "11px Segoe UI, sans-serif";
    ctx.fillText(`${idx + 1}:${seg.type}`, (seg.x1 + seg.x2) / 2, (seg.y1 + seg.y2) / 2 - 8);
  });

  ctx.fillStyle = recognized ? COLORS.ok : COLORS.fail;
  ctx.font = "14px Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(
    recognized ? "PDL-структура распознана" : "PDL-структура не распознана",
    w / 2,
    h - 20
  );
}

function drawArrowHead(ctx, x1, y1, x2, y2, color) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const size = 10;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - size * Math.cos(angle - 0.4), y2 - size * Math.sin(angle - 0.4));
  ctx.lineTo(x2 - size * Math.cos(angle + 0.4), y2 - size * Math.sin(angle + 0.4));
  ctx.closePath();
  ctx.fill();
}

export function renderParseTree(container, steps, success) {
  container.innerHTML = "";
  const wrapper = document.createElement("div");
  wrapper.className = "parse-log";

  steps.forEach((step, i) => {
    const row = document.createElement("div");
    row.className = "parse-step";
    if (step.action === "reduce") row.classList.add("reduce");
    if (step.action === "expand") row.classList.add("expand");
    if (step.action === "match") row.classList.add("match");

    const sym = Array.isArray(step.symbols)
      ? step.symbols.join(" ")
      : step.rule ?? step.symbol ?? "";

    row.innerHTML = `<span class="step-num">${i + 1}</span>
      <span class="step-action">${step.action}</span>
      <span class="step-body">${step.rule ?? step.note ?? sym}</span>`;
    wrapper.appendChild(row);
  });

  const status = document.createElement("div");
  status.className = success ? "status ok" : "status fail";
  status.textContent = success ? "Разбор завершён успешно" : "Разбор не удался";
  wrapper.appendChild(status);
  container.appendChild(wrapper);
}
