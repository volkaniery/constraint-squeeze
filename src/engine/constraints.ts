import { getDatasetForDomain } from '../data';
import type {
  BurnedSurvivorRef,
  ConstraintDef,
  CountryItem,
  DomainId,
  DomainItem,
  ElementItem,
  MovieItem,
  RuleCheckResult,
} from '../types/game';

export const COUNTRY_CONSTRAINTS: ConstraintDef<CountryItem>[] = [
  {
    id: 'country_any',
    domain: 'countries',
    group: 'root',
    label: 'ANY SOVEREIGN COUNTRY',
    isRoot: true,
    test: () => true,
  },
  // Continent axis
  {
    id: 'country_europe',
    domain: 'countries',
    group: 'continent',
    label: 'LOCATED IN EUROPE',
    test: (c) => c.continent === 'Europe',
  },
  {
    id: 'country_asia',
    domain: 'countries',
    group: 'continent',
    label: 'LOCATED IN ASIA',
    test: (c) => c.continent === 'Asia',
  },
  {
    id: 'country_americas',
    domain: 'countries',
    group: 'continent',
    label: 'IN THE AMERICAS',
    test: (c) =>
      c.continent === 'North America' || c.continent === 'South America',
  },
  {
    id: 'country_africa_oceania',
    domain: 'countries',
    group: 'continent',
    label: 'IN AFRICA OR OCEANIA',
    test: (c) => c.continent === 'Africa' || c.continent === 'Oceania',
  },
  {
    id: 'country_not_europe',
    domain: 'countries',
    group: 'continent',
    label: 'OUTSIDE EUROPE',
    test: (c) => c.continent !== 'Europe',
  },
  {
    id: 'country_asia_europe',
    domain: 'countries',
    group: 'continent',
    label: 'IN EUROPE OR ASIA',
    test: (c) => c.continent === 'Europe' || c.continent === 'Asia',
  },
  // Hemisphere axis
  {
    id: 'country_hemi_south_or_both',
    domain: 'countries',
    group: 'hemisphere',
    label: 'TOUCHES SOUTHERN HEMISPHERE',
    test: (c) => c.hemisphere === 'South' || c.hemisphere === 'Both',
  },
  {
    id: 'country_hemi_north_only',
    domain: 'countries',
    group: 'hemisphere',
    label: 'ENTIRELY NORTHERN HEMISPHERE',
    test: (c) => c.hemisphere === 'North',
  },
  // Geography type axis
  {
    id: 'country_landlocked',
    domain: 'countries',
    group: 'geo_type',
    label: 'LANDLOCKED NATION',
    incompatibleIds: ['country_island', 'country_coastal'],
    test: (c) => c.landlocked,
  },
  {
    id: 'country_island',
    domain: 'countries',
    group: 'geo_type',
    label: 'ISLAND NATION',
    incompatibleIds: ['country_landlocked'],
    test: (c) => c.islandNation,
  },
  {
    id: 'country_coastal_mainland',
    domain: 'countries',
    group: 'geo_type',
    label: 'COASTAL MAINLAND (NOT ISLAND)',
    incompatibleIds: ['country_landlocked', 'country_island'],
    test: (c) => !c.landlocked && !c.islandNation,
  },
  // Population axis
  {
    id: 'country_pop_over_50m',
    domain: 'countries',
    group: 'population',
    label: 'POPULATION OVER 50 MILLION',
    test: (c) => c.population > 50_000_000,
  },
  {
    id: 'country_pop_over_20m',
    domain: 'countries',
    group: 'population',
    label: 'POPULATION OVER 20 MILLION',
    test: (c) => c.population > 20_000_000,
  },
  {
    id: 'country_pop_under_20m',
    domain: 'countries',
    group: 'population',
    label: 'POPULATION UNDER 20 MILLION',
    test: (c) => c.population < 20_000_000,
  },
  {
    id: 'country_pop_under_15m',
    domain: 'countries',
    group: 'population',
    label: 'POPULATION UNDER 15 MILLION',
    test: (c) => c.population < 15_000_000,
  },
  // Land Area axis
  {
    id: 'country_area_over_500k',
    domain: 'countries',
    group: 'area',
    label: 'LAND AREA OVER 500,000 KM2',
    test: (c) => c.landAreaKm2 > 500_000,
  },
  {
    id: 'country_area_under_200k',
    domain: 'countries',
    group: 'area',
    label: 'LAND AREA UNDER 200,000 KM2',
    test: (c) => c.landAreaKm2 < 200_000,
  },
  {
    id: 'country_area_under_500k',
    domain: 'countries',
    group: 'area',
    label: 'LAND AREA UNDER 500,000 KM2',
    test: (c) => c.landAreaKm2 < 500_000,
  },
  // Official Language Group axis
  {
    id: 'country_lang_indo_euro',
    domain: 'countries',
    group: 'language',
    label: 'INDO-EUROPEAN OFFICIAL LANGUAGE',
    test: (c) => c.officialLanguageGroup === 'Indo-European',
  },
  {
    id: 'country_lang_non_indo_euro',
    domain: 'countries',
    group: 'language',
    label: 'NON-INDO-EUROPEAN LANGUAGE',
    test: (c) => c.officialLanguageGroup !== 'Indo-European',
  },
  // Name structure / letters axis
  {
    id: 'country_letters_le_6',
    domain: 'countries',
    group: 'name_len',
    label: 'NAME HAS 6 OR FEWER LETTERS',
    test: (c) => c.letterCount <= 6,
  },
  {
    id: 'country_letters_ge_8',
    domain: 'countries',
    group: 'name_len',
    label: 'NAME HAS 8 OR MORE LETTERS',
    test: (c) => c.letterCount >= 8,
  },
  {
    id: 'country_ends_in_a',
    domain: 'countries',
    group: 'name_ending',
    label: 'NAME ENDS WITH LETTER "A"',
    test: (c) => c.name.toLowerCase().endsWith('a'),
  },
  {
    id: 'country_not_ends_in_a',
    domain: 'countries',
    group: 'name_ending',
    label: 'NAME DOES NOT END IN "A"',
    test: (c) => !c.name.toLowerCase().endsWith('a'),
  },
  {
    id: 'country_starts_a_to_i',
    domain: 'countries',
    group: 'name_alpha',
    label: 'STARTS WITH LETTERS A TO I',
    test: (c) => /^[a-i]/i.test(c.name),
  },
  {
    id: 'country_starts_j_to_z',
    domain: 'countries',
    group: 'name_alpha',
    label: 'STARTS WITH LETTERS J TO Z',
    test: (c) => /^[j-z]/i.test(c.name),
  },
];

export const CINEMA_CONSTRAINTS: ConstraintDef<MovieItem>[] = [
  {
    id: 'cinema_any',
    domain: 'cinema',
    group: 'root',
    label: 'ANY ICONIC FEATURE FILM',
    isRoot: true,
    test: () => true,
  },
  // Release era axis
  {
    id: 'cinema_2000_or_later',
    domain: 'cinema',
    group: 'era',
    label: 'RELEASED 2000 OR LATER',
    test: (m) => m.releaseYear >= 2000,
  },
  {
    id: 'cinema_before_2000',
    domain: 'cinema',
    group: 'era',
    label: 'RELEASED BEFORE 2000',
    test: (m) => m.releaseYear < 2000,
  },
  {
    id: 'cinema_2010_or_later',
    domain: 'cinema',
    group: 'era',
    label: 'RELEASED 2010 OR LATER',
    test: (m) => m.releaseYear >= 2010,
  },
  {
    id: 'cinema_1990_to_2009',
    domain: 'cinema',
    group: 'era',
    label: 'RELEASED BETWEEN 1990 AND 2009',
    test: (m) => m.releaseYear >= 1990 && m.releaseYear <= 2009,
  },
  // Runtime axis
  {
    id: 'cinema_runtime_over_135',
    domain: 'cinema',
    group: 'runtime',
    label: 'RUNTIME OVER 135 MINUTES',
    test: (m) => m.runtimeMin > 135,
  },
  {
    id: 'cinema_runtime_under_125',
    domain: 'cinema',
    group: 'runtime',
    label: 'RUNTIME UNDER 125 MINUTES',
    test: (m) => m.runtimeMin < 125,
  },
  {
    id: 'cinema_runtime_120_or_more',
    domain: 'cinema',
    group: 'runtime',
    label: 'RUNTIME 120 MINUTES OR LONGER',
    test: (m) => m.runtimeMin >= 120,
  },
  // Title word count axis
  {
    id: 'cinema_single_word',
    domain: 'cinema',
    group: 'title_words',
    label: 'SINGLE-WORD TITLE',
    test: (m) => m.wordCount === 1,
  },
  {
    id: 'cinema_two_plus_words',
    domain: 'cinema',
    group: 'title_words',
    label: 'MULTI-WORD TITLE (2+ WORDS)',
    test: (m) => m.wordCount >= 2,
  },
  {
    id: 'cinema_three_plus_words',
    domain: 'cinema',
    group: 'title_words',
    label: 'TITLE HAS 3 OR MORE WORDS',
    test: (m) => m.wordCount >= 3,
  },
  // Best Picture axis
  {
    id: 'cinema_best_picture',
    domain: 'cinema',
    group: 'oscar',
    label: 'WON OSCAR FOR BEST PICTURE',
    test: (m) => m.wonBestPicture,
  },
  {
    id: 'cinema_not_best_picture',
    domain: 'cinema',
    group: 'oscar',
    label: 'DID NOT WIN BEST PICTURE',
    test: (m) => !m.wonBestPicture,
  },
  // Director origin axis
  {
    id: 'cinema_non_us_director',
    domain: 'cinema',
    group: 'director',
    label: 'NON-US BORN DIRECTOR',
    test: (m) => m.nonUsDirector,
  },
  {
    id: 'cinema_us_director',
    domain: 'cinema',
    group: 'director',
    label: 'US-BORN DIRECTOR',
    test: (m) => !m.nonUsDirector,
  },
  // Setting axis
  {
    id: 'cinema_set_outside_us',
    domain: 'cinema',
    group: 'setting',
    label: 'SET OUTSIDE THE UNITED STATES',
    test: (m) => m.setOutsideUS,
  },
  {
    id: 'cinema_set_in_us',
    domain: 'cinema',
    group: 'setting',
    label: 'PRIMARILY SET IN THE US',
    test: (m) => !m.setOutsideUS,
  },
  // Franchise axis
  {
    id: 'cinema_franchise',
    domain: 'cinema',
    group: 'franchise',
    label: 'PART OF A FILM FRANCHISE',
    test: (m) => m.isPartOfFranchise,
  },
  {
    id: 'cinema_standalone',
    domain: 'cinema',
    group: 'franchise',
    label: 'STANDALONE FILM (NO FRANCHISE)',
    test: (m) => !m.isPartOfFranchise,
  },
  // Genre axis
  {
    id: 'cinema_genre_scifi_action_fantasy',
    domain: 'cinema',
    group: 'genre',
    label: 'SCI-FI, ACTION, OR FANTASY',
    test: (m) =>
      m.primaryGenre === 'Sci-Fi' ||
      m.primaryGenre === 'Action' ||
      m.primaryGenre === 'Fantasy',
  },
  {
    id: 'cinema_genre_drama_war',
    domain: 'cinema',
    group: 'genre',
    label: 'DRAMA OR WAR FILM',
    test: (m) => m.primaryGenre === 'Drama' || m.primaryGenre === 'War',
  },
  {
    id: 'cinema_genre_crime_thriller_horror',
    domain: 'cinema',
    group: 'genre',
    label: 'CRIME, THRILLER, OR HORROR',
    test: (m) =>
      m.primaryGenre === 'Crime' ||
      m.primaryGenre === 'Thriller' ||
      m.primaryGenre === 'Horror',
  },
  {
    id: 'cinema_genre_anim_comedy',
    domain: 'cinema',
    group: 'genre',
    label: 'ANIMATION OR COMEDY',
    test: (m) =>
      m.primaryGenre === 'Animation' || m.primaryGenre === 'Comedy',
  },
  // Alphabetical axis
  {
    id: 'cinema_starts_a_to_l',
    domain: 'cinema',
    group: 'title_alpha',
    label: 'TITLE STARTS WITH A TO L',
    test: (m) => /^[a-l]/i.test(m.name),
  },
  {
    id: 'cinema_starts_m_to_z',
    domain: 'cinema',
    group: 'title_alpha',
    label: 'TITLE STARTS WITH M TO Z',
    test: (m) => /^[m-z]/i.test(m.name),
  },
];

export const ELEMENT_CONSTRAINTS: ConstraintDef<ElementItem>[] = [
  {
    id: 'element_any',
    domain: 'elements',
    group: 'root',
    label: 'ANY CHEMICAL ELEMENT',
    isRoot: true,
    test: () => true,
  },
  // Atomic number axis
  {
    id: 'element_num_le_36',
    domain: 'elements',
    group: 'atomic_num',
    label: 'ATOMIC NUMBER 36 OR LOWER',
    test: (e) => e.atomicNumber <= 36,
  },
  {
    id: 'element_num_le_50',
    domain: 'elements',
    group: 'atomic_num',
    label: 'ATOMIC NUMBER 50 OR LOWER',
    test: (e) => e.atomicNumber <= 50,
  },
  {
    id: 'element_num_gt_50',
    domain: 'elements',
    group: 'atomic_num',
    label: 'ATOMIC NUMBER ABOVE 50',
    test: (e) => e.atomicNumber > 50,
  },
  {
    id: 'element_num_21_to_60',
    domain: 'elements',
    group: 'atomic_num',
    label: 'ATOMIC NUMBER 21 TO 60',
    test: (e) => e.atomicNumber >= 21 && e.atomicNumber <= 60,
  },
  {
    id: 'element_num_even',
    domain: 'elements',
    group: 'parity',
    label: 'EVEN ATOMIC NUMBER',
    test: (e) => e.atomicNumber % 2 === 0,
  },
  {
    id: 'element_num_odd',
    domain: 'elements',
    group: 'parity',
    label: 'ODD ATOMIC NUMBER',
    test: (e) => e.atomicNumber % 2 === 1,
  },
  // Atomic mass axis
  {
    id: 'element_mass_under_100',
    domain: 'elements',
    group: 'atomic_mass',
    label: 'ATOMIC MASS UNDER 100 U',
    test: (e) => e.atomicMass < 100,
  },
  {
    id: 'element_mass_over_140',
    domain: 'elements',
    group: 'atomic_mass',
    label: 'ATOMIC MASS OVER 140 U',
    test: (e) => e.atomicMass > 140,
  },
  // Category axis
  {
    id: 'element_transition_metal',
    domain: 'elements',
    group: 'category',
    label: 'TRANSITION METAL',
    incompatibleIds: ['element_state_gas'],
    test: (e) => e.category === 'Transition Metal',
  },
  {
    id: 'element_nonmetal_or_metalloid',
    domain: 'elements',
    group: 'category',
    label: 'NONMETAL, HALOGEN, NOBLE, OR METALLOID',
    test: (e) => !e.isMetal,
  },
  {
    id: 'element_lanthanide_or_actinide',
    domain: 'elements',
    group: 'category',
    label: 'LANTHANIDE OR ACTINIDE',
    incompatibleIds: ['element_state_gas', 'element_num_le_36', 'element_num_le_50'],
    test: (e) => e.category === 'Lanthanide' || e.category === 'Actinide',
  },
  {
    id: 'element_alkali_or_earth_or_post',
    domain: 'elements',
    group: 'category',
    label: 'ALKALI, ALKALINE EARTH, OR POST-TRANSITION',
    incompatibleIds: ['element_state_gas'],
    test: (e) =>
      e.category === 'Alkali Metal' ||
      e.category === 'Alkaline Earth Metal' ||
      e.category === 'Post-Transition Metal',
  },
  // Discovery era axis
  {
    id: 'element_discovered_after_1900',
    domain: 'elements',
    group: 'discovery',
    label: 'DISCOVERED IN 1900 OR LATER',
    test: (e) => !e.discoveredBefore1900,
  },
  {
    id: 'element_discovered_before_1900',
    domain: 'elements',
    group: 'discovery',
    label: 'DISCOVERED BEFORE 1900',
    test: (e) => e.discoveredBefore1900,
  },
  // Symbol & naming axes
  {
    id: 'element_single_letter_symbol',
    domain: 'elements',
    group: 'symbol_len',
    label: 'SINGLE-LETTER SYMBOL',
    test: (e) => e.singleLetterSymbol,
  },
  {
    id: 'element_symbol_matches_first',
    domain: 'elements',
    group: 'symbol_match',
    label: 'SYMBOL STARTS WITH DIFFERENT LETTER',
    test: (e) => e.symbol[0].toLowerCase() !== e.name[0].toLowerCase(),
  },
  {
    id: 'element_ends_in_ium',
    domain: 'elements',
    group: 'suffix',
    label: 'NAME ENDS IN "-IUM"',
    test: (e) => e.endsInIum,
  },
  {
    id: 'element_not_ends_in_ium',
    domain: 'elements',
    group: 'suffix',
    label: 'NAME DOES NOT END IN "-IUM"',
    test: (e) => !e.endsInIum,
  },
  {
    id: 'element_state_gas',
    domain: 'elements',
    group: 'state',
    label: 'GAS AT ROOM TEMPERATURE',
    incompatibleIds: [
      'element_transition_metal',
      'element_lanthanide_or_actinide',
      'element_alkali_or_earth_or_post',
    ],
    test: (e) => e.stateAtRoomTemp === 'Gas',
  },
  {
    id: 'element_name_le_6',
    domain: 'elements',
    group: 'name_len',
    label: 'NAME HAS 6 OR FEWER LETTERS',
    test: (e) => e.name.length <= 6,
  },
  {
    id: 'element_name_ge_8',
    domain: 'elements',
    group: 'name_len',
    label: 'NAME HAS 8 OR MORE LETTERS',
    test: (e) => e.name.length >= 8,
  },
  {
    id: 'element_starts_a_to_k',
    domain: 'elements',
    group: 'name_alpha',
    label: 'NAME STARTS WITH A TO K',
    test: (e) => /^[a-k]/i.test(e.name),
  },
  {
    id: 'element_starts_l_to_z',
    domain: 'elements',
    group: 'name_alpha',
    label: 'NAME STARTS WITH L TO Z',
    test: (e) => /^[l-z]/i.test(e.name),
  },
];

export const CONSTRAINTS_BY_DOMAIN: Record<DomainId, ConstraintDef<DomainItem>[]> = {
  countries: COUNTRY_CONSTRAINTS as ConstraintDef<DomainItem>[],
  cinema: CINEMA_CONSTRAINTS as ConstraintDef<DomainItem>[],
  elements: ELEMENT_CONSTRAINTS as ConstraintDef<DomainItem>[],
};

const CONSTRAINT_MAP = new Map<string, ConstraintDef<DomainItem>>();
for (const list of Object.values(CONSTRAINTS_BY_DOMAIN)) {
  for (const def of list) {
    CONSTRAINT_MAP.set(def.id, def);
  }
}

export function getConstraintById(id: string): ConstraintDef<DomainItem> | undefined {
  return CONSTRAINT_MAP.get(id);
}

export function getRootConstraint(domain: DomainId): ConstraintDef<DomainItem> {
  const found = CONSTRAINTS_BY_DOMAIN[domain].find((c) => c.isRoot);
  if (!found) {
    throw new Error(`Missing root constraint for domain: ${domain}`);
  }
  return found;
}

export function getValidPoolForRound(
  domain: DomainId,
  constraintIds: string[],
  upToRoundIndex: number,
): DomainItem[] {
  const dataset = getDatasetForDomain(domain);
  const activeDefs = constraintIds
    .slice(0, upToRoundIndex + 1)
    .map((id) => getConstraintById(id))
    .filter((d): d is ConstraintDef<DomainItem> => Boolean(d));

  return dataset.filter((item) => activeDefs.every((def) => def.test(item)));
}

export function evaluateGuessAgainstStack(
  item: DomainItem,
  constraintIds: string[],
  currentRoundIndex: number,
): { passed: boolean; checks: RuleCheckResult[] } {
  const checks: RuleCheckResult[] = [];
  for (let i = 0; i <= currentRoundIndex; i++) {
    const id = constraintIds[i];
    const def = getConstraintById(id);
    if (!def) continue;
    checks.push({
      roundIndex: i,
      constraintId: def.id,
      label: def.label,
      passed: def.test(item),
    });
  }
  return {
    passed: checks.length > 0 && checks.every((c) => c.passed),
    checks,
  };
}

export function detectSelfTrap(
  domain: DomainId,
  constraintIds: string[],
  nextRoundIndex: number,
  usedItemIds: Record<string, number>,
): { trapped: boolean; burnedBy: BurnedSurvivorRef[]; remainingUnused: DomainItem[] } {
  const pool = getValidPoolForRound(domain, constraintIds, nextRoundIndex);
  const remainingUnused = pool.filter((item) => usedItemIds[item.id] === undefined);

  if (remainingUnused.length > 0) {
    return { trapped: false, burnedBy: [], remainingUnused };
  }

  const burnedBy: BurnedSurvivorRef[] = pool
    .map((item) => ({
      itemId: item.id,
      itemName: item.name,
      burnedInRound: usedItemIds[item.id] ?? 1,
    }))
    .sort((a, b) => a.burnedInRound - b.burnedInRound);

  return { trapped: true, burnedBy, remainingUnused: [] };
}
