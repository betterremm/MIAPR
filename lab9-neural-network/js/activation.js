/** Функция активации «линейный порог» (рис. 3 методички) */
export function linearThreshold(s) {
  if (s > 1) return 1;
  if (s >= 0) return s;
  return 0;
}

export function linearThresholdDerivative(s) {
  if (s > 0 && s < 1) return 1;
  return 0;
}
