import { DOMAIN_META, DOMAIN_ORDER, getDatasetForDomain } from '../data';
import type {
  ConstraintDef,
  DomainId,
  DomainItem,
  FunnelRoundSpec,
  PuzzleSpec,
} from '../types/game';
import {
  LAUNCH_EPOCH_DATE,
  MAX_FINALE_SURVIVORS,
  MAX_SHRINK_RATIO,
  MIN_FINALE_SURVIVORS,
  MIN_SHRINK_RATIO,
  ROUND_POINTS,
  TOTAL_ROUNDS,
} from './constants';
import {
  CONSTRAINTS_BY_DOMAIN,
  getConstraintById,
  getRootConstraint,
  getValidPoolForRound,
} from './constraints';

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseDateKeyUTC(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  return Date.UTC(y || 2026, (m || 1) - 1, d || 1);
}

export function getDayIndex(dateKey: string): number {
  const epochMs = parseDateKeyUTC(LAUNCH_EPOCH_DATE);
  const targetMs = parseDateKeyUTC(dateKey);
  return Math.round((targetMs - epochMs) / 86_400_000);
}

export function getEditionNumber(dateKey: string): number {
  return Math.max(1, getDayIndex(dateKey) + 1);
}

export function formatEditionTag(editionNumber: number): string {
  return `#${String(editionNumber).padStart(3, '0')}`;
}

export function getDomainForDate(dateKey: string): DomainId {
  const idx = getDayIndex(dateKey);
  const normalized = ((idx % DOMAIN_ORDER.length) + DOMAIN_ORDER.length) % DOMAIN_ORDER.length;
  return DOMAIN_ORDER[normalized];
}

export function getMsUntilLocalMidnight(now: Date = new Date()): number {
  const tomorrow = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    0,
    0,
  );
  return Math.max(0, tomorrow.getTime() - now.getTime());
}

export function formatCountdownHMS(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function hashSeedString(str: string): number {
  let h1 = 1779033703;
  let h2 = 3144134277;
  let h3 = 1013904242;
  let h4 = 2773480762;
  for (let i = 0; i < str.length; i++) {
    const k = str.charCodeAt(i);
    h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
    h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
    h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
    h4 = h1 ^ Math.imul(h2 ^ k, 2716044179);
  }
  h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
  h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
  h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213);
  h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179);
  return (h1 ^ h2 ^ h3 ^ h4) >>> 0;
}

export function createMulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function computeIntegrityToken(domain: DomainId, constraintIds: string[]): string {
  const raw = `cs-v1:${domain}:${constraintIds.join('|')}`;
  const h1 = hashSeedString(raw).toString(16).padStart(8, '0');
  const h2 = hashSeedString(`${raw}:salt`).toString(16).padStart(8, '0');
  return `${h1}${h2}`;
}

export function buildChainFingerprint(domain: DomainId, constraintIds: string[]): string {
  return `${domain}:${constraintIds.slice(1).slice().sort().join('+')}`;
}

export function buildFinaleFingerprint(domain: DomainId, survivors: DomainItem[]): string {
  return `${domain}:${survivors.map((s) => s.id).sort().join(',')}`;
}

export interface ChainGenerationOptions {
  blockedChainKeys?: Set<string>;
  blockedFinaleKeys?: Set<string>;
  recentConstraintIds?: Set<string>;
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function isCompatible(
  candidate: ConstraintDef<DomainItem>,
  chosen: ConstraintDef<DomainItem>[],
): boolean {
  for (const prev of chosen) {
    if (prev.id === candidate.id) return false;
    if (prev.group === candidate.group) return false;
    if (prev.incompatibleIds?.includes(candidate.id)) return false;
    if (candidate.incompatibleIds?.includes(prev.id)) return false;
  }
  return true;
}

export function generateFunnelChain(
  domain: DomainId,
  rng: () => number,
  options?: ChainGenerationOptions,
): {
  constraintIds: string[];
  poolSizes: number[];
  finaleSurvivors: DomainItem[];
} {
  const dataset = getDatasetForDomain(domain);
  const root = getRootConstraint(domain);
  const candidates = CONSTRAINTS_BY_DOMAIN[domain].filter((c) => !c.isRoot);

  // Order candidates: prefer constraints not used recently, shuffled deterministically
  const fresh = shuffleWithRng(
    candidates.filter((c) => !options?.recentConstraintIds?.has(c.id)),
    rng,
  );
  const recent = shuffleWithRng(
    candidates.filter((c) => options?.recentConstraintIds?.has(c.id)),
    rng,
  );
  const orderedPool = [...fresh, ...recent];

  let nodesVisited = 0;
  const MAX_NODES = 20_000;

  function search(
    roundIdx: number, // 1..4 (0 is root)
    currentPool: DomainItem[],
    chosen: ConstraintDef<DomainItem>[],
    poolSizes: number[],
    enforceCooldowns: boolean,
  ): {
    constraintIds: string[];
    poolSizes: number[];
    finaleSurvivors: DomainItem[];
  } | null {
    if (nodesVisited++ > MAX_NODES) return null;

    const minAllowedAfterStep = TOTAL_ROUNDS - roundIdx; // Hall's nested solvability: |S_r| >= 6 - r
    const isFinalRound = roundIdx === TOTAL_ROUNDS - 1;

    // Slight deterministic per-depth shuffle so backtracking explores varied trees
    const stepCandidates =
      roundIdx === 1 ? orderedPool : shuffleWithRng(orderedPool, rng);

    for (const def of stepCandidates) {
      if (!isCompatible(def, chosen)) continue;

      const nextPool = currentPool.filter((item) => def.test(item));
      const nextCount = nextPool.length;
      const ratio = nextCount / currentPool.length;

      if (nextCount >= currentPool.length) continue;
      if (ratio < MIN_SHRINK_RATIO || ratio > MAX_SHRINK_RATIO) continue;
      if (nextCount < minAllowedAfterStep) continue;

      if (isFinalRound) {
        if (nextCount < MIN_FINALE_SURVIVORS || nextCount > MAX_FINALE_SURVIVORS) {
          continue;
        }
        const nextIds = [...chosen.map((c) => c.id), def.id];
        if (enforceCooldowns) {
          const chainKey = buildChainFingerprint(domain, nextIds);
          const finaleKey = buildFinaleFingerprint(domain, nextPool);
          if (options?.blockedChainKeys?.has(chainKey)) continue;
          if (options?.blockedFinaleKeys?.has(finaleKey)) continue;
        }
        return {
          constraintIds: nextIds,
          poolSizes: [...poolSizes, nextCount],
          finaleSurvivors: nextPool,
        };
      } else {
        // Quick lower/upper pruning so intermediate pool can still reach 2..5 in remaining steps
        const stepsLeft = TOTAL_ROUNDS - 1 - roundIdx;
        const maxReachableMin = Math.floor(
          nextCount * Math.pow(MIN_SHRINK_RATIO, stepsLeft),
        );
        const maxReachableMax = Math.ceil(
          nextCount * Math.pow(MAX_SHRINK_RATIO, stepsLeft),
        );
        if (maxReachableMax < MIN_FINALE_SURVIVORS) continue;
        if (maxReachableMin > MAX_FINALE_SURVIVORS) continue;

        const found = search(
          roundIdx + 1,
          nextPool,
          [...chosen, def],
          [...poolSizes, nextCount],
          enforceCooldowns,
        );
        if (found) return found;
      }
    }

    return null;
  }

  // First try respecting cooldowns strictly
  const strictResult = search(1, dataset, [root], [dataset.length], true);
  if (strictResult) return strictResult;

  // Fallback without cooldown blocks if exhausted
  nodesVisited = 0;
  const relaxedResult = search(1, dataset, [root], [dataset.length], false);
  if (relaxedResult) return relaxedResult;

  throw new Error(`Failed to generate valid 5-round funnel chain for domain "${domain}"`);
}

export function hydratePuzzleFromConstraintIds(params: {
  mode: 'daily' | 'practice';
  dateKey: string;
  editionNumber: number;
  domain: DomainId;
  constraintIds: string[];
  seedKey: string;
}): PuzzleSpec | null {
  const { mode, dateKey, editionNumber, domain, constraintIds, seedKey } = params;
  if (constraintIds.length !== TOTAL_ROUNDS) return null;

  const rounds: FunnelRoundSpec[] = [];
  for (let i = 0; i < TOTAL_ROUNDS; i++) {
    const def = getConstraintById(constraintIds[i]);
    if (!def || def.domain !== domain) return null;
    const pool = getValidPoolForRound(domain, constraintIds, i);
    rounds.push({
      roundIndex: i,
      constraintId: def.id,
      label: def.label,
      poolSize: pool.length,
      points: ROUND_POINTS[i],
    });
  }

  // Sanity invariants
  for (let i = 1; i < TOTAL_ROUNDS; i++) {
    const ratio = rounds[i].poolSize / rounds[i - 1].poolSize;
    if (ratio < MIN_SHRINK_RATIO || ratio > MAX_SHRINK_RATIO) return null;
  }
  const finaleSize = rounds[TOTAL_ROUNDS - 1].poolSize;
  if (finaleSize < MIN_FINALE_SURVIVORS || finaleSize > MAX_FINALE_SURVIVORS) {
    return null;
  }

  return {
    mode,
    dateKey,
    editionNumber,
    domain,
    domainTitle: DOMAIN_META[domain].title,
    rounds,
    seedKey,
    integrityToken: computeIntegrityToken(domain, constraintIds),
  };
}

export function generateDailyPuzzle(dateKey: string): PuzzleSpec {
  const domain = getDomainForDate(dateKey);
  const editionNumber = getEditionNumber(dateKey);
  const seedKey = `constraint-squeeze-daily:${dateKey}`;
  const rng = createMulberry32(hashSeedString(seedKey));
  const { constraintIds } = generateFunnelChain(domain, rng);
  const hydrated = hydratePuzzleFromConstraintIds({
    mode: 'daily',
    dateKey,
    editionNumber,
    domain,
    constraintIds,
    seedKey,
  });
  if (!hydrated) {
    throw new Error(`Hydration failed for generated daily puzzle ${dateKey}`);
  }
  return hydrated;
}
