export function expectedScore(eloA: number, eloB: number): number {
  return 1 / (1 + Math.pow(10, (eloB - eloA) / 400));
}

/** Standard Elo update. Returns new rating. */
export function updateElo(
  myElo: number,
  oppElo: number,
  score: number, // 1 win, 0.5 draw, 0 loss
  k = 32,
): number {
  const e = expectedScore(myElo, oppElo);
  return Math.round(myElo + k * (score - e));
}

export function clampElo(elo: number, min = 100, max = 3200) {
  return Math.max(min, Math.min(max, elo));
}
