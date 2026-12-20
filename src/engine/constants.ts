export const LAUNCH_EPOCH_DATE = '2026-12-18';
export const TOTAL_ROUNDS = 5;
export const ROUND_POINTS = [100, 150, 200, 250, 300] as const;
export const MAX_SCORE = 1000;
export const STRIKE_PENALTY = 50;
export const MAX_MISTAKES = 3; // 2 strikes allowed, 3rd mistake ends run
export const ROUND_DURATION_MS = 45_000;

export const MIN_SHRINK_RATIO = 0.25;
export const MAX_SHRINK_RATIO = 0.55;
export const MIN_FINALE_SURVIVORS = 2;
export const MAX_FINALE_SURVIVORS = 5;
