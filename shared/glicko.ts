/**
 * Pure TypeScript, zero-dependency Glicko-2 rating engine (Mark Glickman).
 * Runs in <0.1ms on Cloudflare Workers.
 */

export type GlickoMatch = { oppRating: number; oppRd: number; score: number };
export type GlickoState = { rating: number; rd: number; volatility: number };

const GLICKO2_SCALE = 173.7178;
const DEFAULT_TAU = 0.5;
const EPSILON = 1e-6;
const MIN_RD = 35.0;
const MAX_RD = 350.0;

export const RANK_TABLE: ReadonlyArray<{
  label: string;
  value: number;
  rating: number;
}> = [
  { label: "15k", value: -15, rating: 600 },
  { label: "14k", value: -14, rating: 700 },
  { label: "13k", value: -13, rating: 800 },
  { label: "12k", value: -12, rating: 900 },
  { label: "11k", value: -11, rating: 1000 },
  { label: "10k", value: -10, rating: 1100 },
  { label: "9k", value: -9, rating: 1200 },
  { label: "8k", value: -8, rating: 1300 },
  { label: "7k", value: -7, rating: 1400 },
  { label: "6k", value: -6, rating: 1500 },
  { label: "5k", value: -5, rating: 1600 },
  { label: "4k", value: -4, rating: 1700 },
  { label: "3k", value: -3, rating: 1800 },
  { label: "2k", value: -2, rating: 1900 },
  { label: "1k", value: -1, rating: 2000 },
  { label: "1d", value: 1, rating: 2100 },
  { label: "2d", value: 2, rating: 2200 },
  { label: "3d", value: 3, rating: 2300 },
  { label: "4d", value: 4, rating: 2400 },
  { label: "5d", value: 5, rating: 2500 },
  { label: "6d", value: 6, rating: 2600 },
  { label: "7d", value: 7, rating: 2700 },
  { label: "8d", value: 8, rating: 2800 },
  { label: "9d", value: 9, rating: 2900 },
];

export function ratingToRankLabel(rating: number): string {
  const clamped = Math.max(550, Math.min(2950, rating));
  let best = RANK_TABLE[0];
  let bestDiff = Math.abs(clamped - best.rating);
  for (const row of RANK_TABLE) {
    const diff = Math.abs(clamped - row.rating);
    if (diff < bestDiff) {
      best = row;
      bestDiff = diff;
    }
  }
  return best.label;
}

export function rankLabelToRating(label: string): number {
  const norm = label.trim().toLowerCase();
  const found = RANK_TABLE.find((r) => r.label === norm);
  return found ? found.rating : 1600;
}

function g(phi: number): number {
  return 1 / Math.sqrt(1 + (3 * phi * phi) / (Math.PI * Math.PI));
}

function E(mu: number, muJ: number, phiJ: number): number {
  return 1 / (1 + Math.exp(-g(phiJ) * (mu - muJ)));
}

export function updateGlicko2(
  player: GlickoState,
  matches: GlickoMatch[],
  tau: number = DEFAULT_TAU,
): GlickoState {
  const mu = (player.rating - 1500) / GLICKO2_SCALE;
  const phi = Math.max(MIN_RD, Math.min(MAX_RD, player.rd)) / GLICKO2_SCALE;
  const sigma = Math.max(0.01, Math.min(0.25, player.volatility));

  if (matches.length === 0) {
    const phiStar = Math.sqrt(phi * phi + sigma * sigma);
    return {
      rating: Math.round(player.rating * 10) / 10,
      rd: Math.round(Math.min(MAX_RD, phiStar * GLICKO2_SCALE) * 10) / 10,
      volatility: Math.round(sigma * 10000) / 10000,
    };
  }

  let invV = 0;
  let deltaSum = 0;
  for (const m of matches) {
    const muJ = (m.oppRating - 1500) / GLICKO2_SCALE;
    const phiJ = Math.max(MIN_RD, Math.min(MAX_RD, m.oppRd)) / GLICKO2_SCALE;
    const gPhi = g(phiJ);
    const eVal = E(mu, muJ, phiJ);
    invV += gPhi * gPhi * eVal * (1 - eVal);
    deltaSum += gPhi * (m.score - eVal);
  }

  const v = 1 / Math.max(invV, 1e-9);
  const delta = v * deltaSum;

  const a = Math.log(sigma * sigma);
  const f = (x: number): number => {
    const ex = Math.exp(x);
    const num = ex * (delta * delta - phi * phi - v - ex);
    const den = 2 * Math.pow(phi * phi + v + ex, 2);
    return num / den - (x - a) / (tau * tau);
  };

  let A = a;
  let B: number;
  if (delta * delta > phi * phi + v) {
    B = Math.log(delta * delta - phi * phi - v);
  } else {
    let k = 1;
    while (f(a - k * tau) < 0 && k < 50) {
      k += 1;
    }
    B = a - k * tau;
  }

  let fA = f(A);
  let fB = f(B);
  let iter = 0;
  while (Math.abs(B - A) > EPSILON && iter < 60) {
    const C = A + ((A - B) * fA) / (fB - fA);
    const fC = f(C);
    if (fC * fB <= 0) {
      A = B;
      fA = fB;
    } else {
      fA = fA / 2;
    }
    B = C;
    fB = fC;
    iter += 1;
  }

  const sigmaPrime = Math.exp(A / 2);
  const phiStar = Math.sqrt(phi * phi + sigmaPrime * sigmaPrime);
  const phiPrime = 1 / Math.sqrt(1 / (phiStar * phiStar) + 1 / v);
  const muPrime = mu + phiPrime * phiPrime * deltaSum;

  const nextRating = Math.max(
    550,
    Math.min(3200, 1500 + GLICKO2_SCALE * muPrime),
  );
  const nextRd = Math.max(MIN_RD, Math.min(MAX_RD, GLICKO2_SCALE * phiPrime));

  return {
    rating: Math.round(nextRating * 10) / 10,
    rd: Math.round(nextRd * 10) / 10,
    volatility: Math.round(sigmaPrime * 10000) / 10000,
  };
}
