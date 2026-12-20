import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const DATA_DIR = path.join(ROOT, 'data');
const PUBLIC_DAILY_DIR = path.join(ROOT, 'public', 'daily');
const USAGE_PATH = path.join(DATA_DIR, 'usageHistory.json');

const COOLDOWN_DAYS = 150;
const MONTHS_AHEAD = 3; // Current month + 3 months ahead (4 months total)

function daysBetween(earlierKey, laterKey) {
  const [y1, m1, d1] = earlierKey.split('-').map(Number);
  const [y2, m2, d2] = laterKey.split('-').map(Number);
  return Math.round(
    (Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000,
  );
}

function formatDateKey(year, month1, day) {
  return `${year}-${String(month1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function formatMonthKey(year, month1) {
  return `${year}-${String(month1).padStart(2, '0')}`;
}

function getDaysInMonth(year, month1) {
  return new Date(Date.UTC(year, month1, 0)).getUTCDate();
}

async function loadEngineBundle() {
  const entryCode = `
    export {
      getDomainForDate,
      getEditionNumber,
      hashSeedString,
      createMulberry32,
      generateFunnelChain,
      computeIntegrityToken,
      buildChainFingerprint,
      buildFinaleFingerprint,
    } from './src/engine/dailyGenerator.ts';
    export { getValidPoolForRound } from './src/engine/constraints.ts';
  `;

  const result = await esbuild.build({
    stdin: {
      contents: entryCode,
      resolveDir: ROOT,
      loader: 'ts',
    },
    bundle: true,
    format: 'esm',
    platform: 'node',
    write: false,
  });

  const code = result.outputFiles[0].text;
  const dataUrl = `data:text/javascript;base64,${Buffer.from(code).toString('base64')}`;
  return import(dataUrl);
}

function loadUsageHistory() {
  if (!fs.existsSync(USAGE_PATH)) {
    return { chains: {}, finales: {}, recentConstraintsByDomain: {} };
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(USAGE_PATH, 'utf8'));
    return {
      chains: parsed.chains ?? {},
      finales: parsed.finales ?? {},
      recentConstraintsByDomain: parsed.recentConstraintsByDomain ?? {},
    };
  } catch {
    return { chains: {}, finales: {}, recentConstraintsByDomain: {} };
  }
}

function loadExistingMonth(monthKey) {
  const p = path.join(PUBLIC_DAILY_DIR, `${monthKey}.json`);
  if (!fs.existsSync(p)) return {};
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {
    return {};
  }
}

async function main() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(PUBLIC_DAILY_DIR, { recursive: true });

  const engine = await loadEngineBundle();
  const usage = loadUsageHistory();

  const now = new Date();
  const baseYear = now.getFullYear();
  const baseMonth = now.getMonth() + 1; // 1..12

  const targetMonths = [];
  for (let offset = 0; offset <= MONTHS_AHEAD; offset++) {
    const d = new Date(Date.UTC(baseYear, baseMonth - 1 + offset, 1));
    targetMonths.push({
      year: d.getUTCFullYear(),
      month1: d.getUTCMonth() + 1,
      monthKey: formatMonthKey(d.getUTCFullYear(), d.getUTCMonth() + 1),
    });
  }

  let newlyScheduled = 0;

  for (const { year, month1, monthKey } of targetMonths) {
    const existing = loadExistingMonth(monthKey);
    const totalDays = getDaysInMonth(year, month1);
    let modified = false;

    for (let day = 1; day <= totalDays; day++) {
      const dateKey = formatDateKey(year, month1, day);
      if (existing[dateKey]) {
        // Record existing entry in usage history without overwriting
        const item = existing[dateKey];
        const chainKey = engine.buildChainFingerprint(item.domain, item.constraintIds);
        const survivors = engine.getValidPoolForRound(item.domain, item.constraintIds, 4);
        const finaleKey = engine.buildFinaleFingerprint(item.domain, survivors);
        if (!usage.chains[chainKey] || usage.chains[chainKey] < dateKey) {
          usage.chains[chainKey] = dateKey;
        }
        if (!usage.finales[finaleKey] || usage.finales[finaleKey] < dateKey) {
          usage.finales[finaleKey] = dateKey;
        }
        continue;
      }

      const domain = engine.getDomainForDate(dateKey);
      const editionNumber = engine.getEditionNumber(dateKey);

      const blockedChainKeys = new Set();
      for (const [key, lastDate] of Object.entries(usage.chains)) {
        if (Math.abs(daysBetween(lastDate, dateKey)) < COOLDOWN_DAYS) {
          blockedChainKeys.add(key);
        }
      }

      const blockedFinaleKeys = new Set();
      for (const [key, lastDate] of Object.entries(usage.finales)) {
        if (Math.abs(daysBetween(lastDate, dateKey)) < COOLDOWN_DAYS) {
          blockedFinaleKeys.add(key);
        }
      }

      const recentList = usage.recentConstraintsByDomain[domain] ?? [];
      const recentConstraintIds = new Set(recentList.slice(-8));

      const rng = engine.createMulberry32(
        engine.hashSeedString(`constraint-squeeze-schedule:${dateKey}`),
      );

      const { constraintIds, poolSizes, finaleSurvivors } =
        engine.generateFunnelChain(domain, rng, {
          blockedChainKeys,
          blockedFinaleKeys,
          recentConstraintIds,
        });

      const integrityToken = engine.computeIntegrityToken(domain, constraintIds);

      existing[dateKey] = {
        editionNumber,
        domain,
        constraintIds,
        poolCounts: poolSizes,
        integrityToken,
      };

      const chainKey = engine.buildChainFingerprint(domain, constraintIds);
      const finaleKey = engine.buildFinaleFingerprint(domain, finaleSurvivors);
      usage.chains[chainKey] = dateKey;
      usage.finales[finaleKey] = dateKey;
      usage.recentConstraintsByDomain[domain] = [
        ...recentList,
        ...constraintIds.slice(1),
      ].slice(-12);

      modified = true;
      newlyScheduled += 1;
    }

    const outPath = path.join(PUBLIC_DAILY_DIR, `${monthKey}.json`);
    if (modified || !fs.existsSync(outPath)) {
      const sorted = {};
      for (const k of Object.keys(existing).sort()) {
        sorted[k] = existing[k];
      }
      fs.writeFileSync(outPath, `${JSON.stringify(sorted, null, 2)}\n`, 'utf8');
      console.log(`Wrote ${outPath} (${Object.keys(sorted).length} days)`);
    }
  }

  fs.writeFileSync(USAGE_PATH, `${JSON.stringify(usage, null, 2)}\n`, 'utf8');
  console.log(`Monthly schedule sync complete. Newly scheduled days: ${newlyScheduled}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
