export type DomainId = 'countries' | 'cinema' | 'elements';

export type Continent =
  | 'Africa'
  | 'Asia'
  | 'Europe'
  | 'North America'
  | 'South America'
  | 'Oceania';

export type Hemisphere = 'North' | 'South' | 'Both';

export type LanguageGroup =
  | 'Indo-European'
  | 'Afro-Asiatic'
  | 'Sino-Tibetan'
  | 'Niger-Congo'
  | 'Austronesian'
  | 'Turkic'
  | 'Uralic'
  | 'Japonic'
  | 'Koreanic'
  | 'Austroasiatic'
  | 'Kra-Dai'
  | 'Mongolic';

export interface BaseDomainItem {
  id: string;
  name: string;
  aliases: string[];
}

export interface CountryItem extends BaseDomainItem {
  continent: Continent;
  population: number;
  landAreaKm2: number;
  landlocked: boolean;
  islandNation: boolean;
  wordCount: number;
  letterCount: number;
  hemisphere: Hemisphere;
  officialLanguageGroup: LanguageGroup;
}

export type MovieGenre =
  | 'Drama'
  | 'Sci-Fi'
  | 'Action'
  | 'Crime'
  | 'Animation'
  | 'Comedy'
  | 'Thriller'
  | 'Fantasy'
  | 'War'
  | 'Horror';

export interface MovieItem extends BaseDomainItem {
  releaseYear: number;
  runtimeMin: number;
  wordCount: number;
  wonBestPicture: boolean;
  nonUsDirector: boolean;
  setOutsideUS: boolean;
  primaryGenre: MovieGenre;
  isPartOfFranchise: boolean;
}

export type ElementCategory =
  | 'Alkali Metal'
  | 'Alkaline Earth Metal'
  | 'Transition Metal'
  | 'Post-Transition Metal'
  | 'Metalloid'
  | 'Reactive Nonmetal'
  | 'Halogen'
  | 'Noble Gas'
  | 'Lanthanide'
  | 'Actinide';

export type MatterState = 'Solid' | 'Liquid' | 'Gas';

export interface ElementItem extends BaseDomainItem {
  symbol: string;
  atomicNumber: number;
  atomicMass: number;
  category: ElementCategory;
  isMetal: boolean;
  stateAtRoomTemp: MatterState;
  discoveredBefore1900: boolean;
  singleLetterSymbol: boolean;
  endsInIum: boolean;
}

export type DomainItem = CountryItem | MovieItem | ElementItem;

export interface ConstraintDef<T extends BaseDomainItem = DomainItem> {
  id: string;
  domain: DomainId;
  group: string;
  label: string;
  isRoot?: boolean;
  incompatibleIds?: string[];
  test: (item: T) => boolean;
}

export interface FunnelRoundSpec {
  roundIndex: number; // 0..4
  constraintId: string;
  label: string;
  poolSize: number;
  points: number;
}

export interface PuzzleSpec {
  mode: 'daily' | 'practice';
  dateKey: string;
  editionNumber: number;
  domain: DomainId;
  domainTitle: string;
  rounds: FunnelRoundSpec[];
  seedKey: string;
  integrityToken: string;
}

export interface RuleCheckResult {
  roundIndex: number;
  constraintId: string;
  label: string;
  passed: boolean;
}

export interface AttemptDiagnostic {
  itemId: string | null;
  itemName: string;
  passed: boolean;
  isTimeout?: boolean;
  checks: RuleCheckResult[];
}

export type RoundStatus =
  | 'cleared_clean'
  | 'cleared_strike'
  | 'failed'
  | 'self_trapped'
  | 'unreached';

export interface RoundRecord {
  roundIndex: number;
  constraintId: string;
  label: string;
  poolSize: number;
  status: RoundStatus;
  clearedItemId: string | null;
  clearedItemName: string | null;
  pointsAwarded: number;
  attempts: AttemptDiagnostic[];
}

export type EndReason = 'CLEARED' | 'OUT_OF_STRIKES' | 'SELF_TRAPPED';

export type GamePhase = 'entry' | 'playing' | 'round_clear' | 'ending' | 'summary';

export interface BurnedSurvivorRef {
  itemId: string;
  itemName: string;
  burnedInRound: number; // 1-based round number
}

export interface PersistedDailyRun {
  version: number;
  runDateKey: string;
  editionNumber: number;
  domain: DomainId;
  constraintIds: string[];
  phase: GamePhase;
  currentRoundIndex: number;
  roundDeadlineMs: number | null;
  strikesUsed: number;
  usedItemIds: Record<string, number>; // itemId -> 1-based round cleared
  failedItemIds: Record<string, number>; // itemId -> 1-based round failed
  roundRecords: RoundRecord[];
  lastDiagnostic: AttemptDiagnostic | null;
  endReason: EndReason | null;
  selfTrappedBy: BurnedSurvivorRef[];
}

export interface LifetimeStats {
  gamesPlayed: number;
  gamesWon: number;
  currentStreak: number;
  bestStreak: number;
  totalScoreSum: number;
  lastCompletedDateKey: string | null;
}

export interface JuiceEvent {
  id: number;
  kind: 'pass' | 'finale' | 'strike' | 'timeout' | 'gameover';
  label: string;
}
