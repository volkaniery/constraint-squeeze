import type { DomainItem } from '../types/game';

export interface SearchMatch {
  item: DomainItem;
  matchedAlias: string | null;
  score: number;
  usedInRound: number | null;
  failedInRound: number | null;
}

export function normalizeQuery(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function compactText(normalized: string): string {
  return normalized.replace(/\s+/g, '');
}

function boundedLevenshtein(a: string, b: string, maxDist: number): number {
  if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
  if (a === b) return 0;

  let prev = new Array<number>(b.length + 1);
  let curr = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    let rowMin = curr[0];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      const val = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      curr[j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDist) return maxDist + 1;
    [prev, curr] = [curr, prev];
  }

  return prev[b.length];
}

function isSubsequence(query: string, target: string): boolean {
  let qi = 0;
  for (let ti = 0; ti < target.length && qi < query.length; ti++) {
    if (target[ti] === query[qi]) qi++;
  }
  return qi === query.length;
}

function scoreCandidateText(queryNorm: string, queryCompact: string, rawText: string): number {
  const norm = normalizeQuery(rawText);
  if (!norm) return 0;
  const compact = compactText(norm);

  if (norm === queryNorm || compact === queryCompact) return 1000;
  if (norm.startsWith(queryNorm) || compact.startsWith(queryCompact)) {
    return 820 - Math.min(120, norm.length - queryNorm.length);
  }

  // Word-boundary prefix match (e.g. "kingdom" -> "United Kingdom")
  const words = norm.split(' ');
  for (const w of words) {
    if (w.startsWith(queryNorm)) {
      return 700 - Math.min(100, norm.length - queryNorm.length);
    }
  }

  // Substring match
  const subIdx = norm.indexOf(queryNorm);
  if (subIdx !== -1) {
    return 560 - Math.min(100, subIdx * 4);
  }
  if (queryCompact.length >= 2 && compact.includes(queryCompact)) {
    return 520;
  }

  // Typo tolerance via bounded Levenshtein
  if (queryCompact.length >= 4) {
    const maxDist = queryCompact.length >= 7 ? 2 : 1;
    const dist = boundedLevenshtein(queryCompact, compact, maxDist);
    if (dist <= maxDist) {
      return 420 - dist * 70;
    }
    // Check per-word typo tolerance for multi-word titles
    for (const w of words) {
      if (w.length >= 4) {
        const wDist = boundedLevenshtein(queryCompact, w, maxDist);
        if (wDist <= maxDist) {
          return 380 - wDist * 70;
        }
      }
    }
  }

  // Forgiving subsequence match for >= 3 chars (e.g. "swz" -> "Switzerland")
  if (queryCompact.length >= 3 && isSubsequence(queryCompact, compact)) {
    return 240 - Math.min(80, compact.length - queryCompact.length);
  }

  return 0;
}

export function searchDomainItems(
  dataset: DomainItem[],
  query: string,
  usedItemIds: Record<string, number>,
  failedItemIds: Record<string, number>,
  limit = 7,
): SearchMatch[] {
  const queryNorm = normalizeQuery(query);
  if (!queryNorm) return [];
  const queryCompact = compactText(queryNorm);

  const matches: SearchMatch[] = [];

  for (const item of dataset) {
    let bestScore = scoreCandidateText(queryNorm, queryCompact, item.name);
    let matchedAlias: string | null = null;

    for (const alias of item.aliases) {
      const aliasScore = scoreCandidateText(queryNorm, queryCompact, alias);
      if (aliasScore > bestScore) {
        bestScore = aliasScore;
        matchedAlias = alias;
      }
    }

    if (bestScore > 0) {
      matches.push({
        item,
        matchedAlias,
        score: bestScore,
        usedInRound: usedItemIds[item.id] ?? null,
        failedInRound: failedItemIds[item.id] ?? null,
      });
    }
  }

  matches.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.item.name.localeCompare(b.item.name);
  });

  return matches.slice(0, limit);
}
