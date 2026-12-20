import type {
  Continent,
  CountryItem,
  Hemisphere,
  LanguageGroup,
} from '../types/game';

interface RawCountry {
  id: string;
  name: string;
  aliases?: string[];
  continent: Continent;
  population: number;
  landAreaKm2: number;
  landlocked: boolean;
  islandNation: boolean;
  hemisphere: Hemisphere;
  officialLanguageGroup: LanguageGroup;
}

function countWords(name: string): number {
  return name.trim().split(/\s+/).length;
}

function countLetters(name: string): number {
  return name.replace(/[^a-zA-Z]/g, '').length;
}

const RAW_COUNTRIES: RawCountry[] = [
  // Asia
  { id: 'india', name: 'India', continent: 'Asia', population: 1441720000, landAreaKm2: 2973190, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'china', name: 'China', aliases: ['PRC'], continent: 'Asia', population: 1410710000, landAreaKm2: 9388211, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Sino-Tibetan' },
  { id: 'indonesia', name: 'Indonesia', continent: 'Asia', population: 279798000, landAreaKm2: 1811570, landlocked: false, islandNation: true, hemisphere: 'Both', officialLanguageGroup: 'Austronesian' },
  { id: 'pakistan', name: 'Pakistan', continent: 'Asia', population: 245210000, landAreaKm2: 770880, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'bangladesh', name: 'Bangladesh', continent: 'Asia', population: 174701000, landAreaKm2: 130170, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'japan', name: 'Japan', continent: 'Asia', population: 123970000, landAreaKm2: 364555, landlocked: false, islandNation: true, hemisphere: 'North', officialLanguageGroup: 'Japonic' },
  { id: 'philippines', name: 'Philippines', continent: 'Asia', population: 117337000, landAreaKm2: 298170, landlocked: false, islandNation: true, hemisphere: 'North', officialLanguageGroup: 'Austronesian' },
  { id: 'vietnam', name: 'Vietnam', continent: 'Asia', population: 99498000, landAreaKm2: 310070, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Austroasiatic' },
  { id: 'iran', name: 'Iran', continent: 'Asia', population: 89809000, landAreaKm2: 1628550, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'turkey', name: 'Turkey', aliases: ['Turkiye'], continent: 'Asia', population: 85372000, landAreaKm2: 769630, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Turkic' },
  { id: 'thailand', name: 'Thailand', continent: 'Asia', population: 71801000, landAreaKm2: 510890, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Kra-Dai' },
  { id: 'south-korea', name: 'South Korea', aliases: ['Korea', 'ROK'], continent: 'Asia', population: 51712000, landAreaKm2: 97230, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Koreanic' },
  { id: 'iraq', name: 'Iraq', continent: 'Asia', population: 45504000, landAreaKm2: 434320, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Afro-Asiatic' },
  { id: 'afghanistan', name: 'Afghanistan', continent: 'Asia', population: 42240000, landAreaKm2: 652860, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'saudi-arabia', name: 'Saudi Arabia', aliases: ['KSA'], continent: 'Asia', population: 36947000, landAreaKm2: 2149690, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Afro-Asiatic' },
  { id: 'uzbekistan', name: 'Uzbekistan', continent: 'Asia', population: 36412000, landAreaKm2: 425400, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Turkic' },
  { id: 'malaysia', name: 'Malaysia', continent: 'Asia', population: 34308000, landAreaKm2: 328550, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Austronesian' },
  { id: 'nepal', name: 'Nepal', continent: 'Asia', population: 30896000, landAreaKm2: 143350, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'taiwan', name: 'Taiwan', continent: 'Asia', population: 23420000, landAreaKm2: 35410, landlocked: false, islandNation: true, hemisphere: 'North', officialLanguageGroup: 'Sino-Tibetan' },
  { id: 'sri-lanka', name: 'Sri Lanka', continent: 'Asia', population: 21893000, landAreaKm2: 62710, landlocked: false, islandNation: true, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'kazakhstan', name: 'Kazakhstan', continent: 'Asia', population: 19900000, landAreaKm2: 2699700, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Turkic' },
  { id: 'cambodia', name: 'Cambodia', continent: 'Asia', population: 16944000, landAreaKm2: 176520, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Austroasiatic' },
  { id: 'jordan', name: 'Jordan', continent: 'Asia', population: 11337000, landAreaKm2: 88780, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Afro-Asiatic' },
  { id: 'azerbaijan', name: 'Azerbaijan', continent: 'Asia', population: 10412000, landAreaKm2: 82658, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Turkic' },
  { id: 'united-arab-emirates', name: 'United Arab Emirates', aliases: ['UAE', 'Emirates'], continent: 'Asia', population: 9516000, landAreaKm2: 83600, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Afro-Asiatic' },
  { id: 'israel', name: 'Israel', continent: 'Asia', population: 9756000, landAreaKm2: 21640, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Afro-Asiatic' },
  { id: 'laos', name: 'Laos', continent: 'Asia', population: 7633000, landAreaKm2: 230800, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Kra-Dai' },
  { id: 'singapore', name: 'Singapore', continent: 'Asia', population: 5917000, landAreaKm2: 716, landlocked: false, islandNation: true, hemisphere: 'North', officialLanguageGroup: 'Austronesian' },
  { id: 'mongolia', name: 'Mongolia', continent: 'Asia', population: 3447000, landAreaKm2: 1553560, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Mongolic' },
  { id: 'armenia', name: 'Armenia', continent: 'Asia', population: 2778000, landAreaKm2: 28470, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'qatar', name: 'Qatar', continent: 'Asia', population: 2716000, landAreaKm2: 11610, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Afro-Asiatic' },

  // Europe
  { id: 'russia', name: 'Russia', continent: 'Europe', population: 144444000, landAreaKm2: 16376870, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'germany', name: 'Germany', continent: 'Europe', population: 84552000, landAreaKm2: 348560, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'united-kingdom', name: 'United Kingdom', aliases: ['UK', 'Britain', 'Great Britain'], continent: 'Europe', population: 68350000, landAreaKm2: 241930, landlocked: false, islandNation: true, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'france', name: 'France', continent: 'Europe', population: 68170000, landAreaKm2: 547557, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'italy', name: 'Italy', continent: 'Europe', population: 58870000, landAreaKm2: 294140, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'spain', name: 'Spain', continent: 'Europe', population: 48373000, landAreaKm2: 498800, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'poland', name: 'Poland', continent: 'Europe', population: 37636000, landAreaKm2: 306230, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'ukraine', name: 'Ukraine', continent: 'Europe', population: 37000000, landAreaKm2: 579320, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'romania', name: 'Romania', continent: 'Europe', population: 19056000, landAreaKm2: 230170, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'netherlands', name: 'Netherlands', aliases: ['Holland'], continent: 'Europe', population: 17879000, landAreaKm2: 33720, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'belgium', name: 'Belgium', continent: 'Europe', population: 11787000, landAreaKm2: 30280, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'czech-republic', name: 'Czech Republic', aliases: ['Czechia'], continent: 'Europe', population: 10873000, landAreaKm2: 77240, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'sweden', name: 'Sweden', continent: 'Europe', population: 10536000, landAreaKm2: 410340, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'portugal', name: 'Portugal', continent: 'Europe', population: 10525000, landAreaKm2: 91590, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'greece', name: 'Greece', continent: 'Europe', population: 10361000, landAreaKm2: 128900, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'hungary', name: 'Hungary', continent: 'Europe', population: 9589000, landAreaKm2: 90530, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Uralic' },
  { id: 'belarus', name: 'Belarus', continent: 'Europe', population: 9178000, landAreaKm2: 202910, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'austria', name: 'Austria', continent: 'Europe', population: 9132000, landAreaKm2: 82409, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'switzerland', name: 'Switzerland', continent: 'Europe', population: 8849000, landAreaKm2: 39516, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'serbia', name: 'Serbia', continent: 'Europe', population: 6623000, landAreaKm2: 87460, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'denmark', name: 'Denmark', continent: 'Europe', population: 5946000, landAreaKm2: 42430, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'finland', name: 'Finland', continent: 'Europe', population: 5584000, landAreaKm2: 303890, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Uralic' },
  { id: 'norway', name: 'Norway', continent: 'Europe', population: 5519000, landAreaKm2: 365268, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'slovakia', name: 'Slovakia', continent: 'Europe', population: 5427000, landAreaKm2: 48088, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'ireland', name: 'Ireland', continent: 'Europe', population: 5262000, landAreaKm2: 68890, landlocked: false, islandNation: true, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'croatia', name: 'Croatia', continent: 'Europe', population: 3855000, landAreaKm2: 55960, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'cyprus', name: 'Cyprus', continent: 'Europe', population: 1260000, landAreaKm2: 9240, landlocked: false, islandNation: true, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'luxembourg', name: 'Luxembourg', continent: 'Europe', population: 668000, landAreaKm2: 2590, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'malta', name: 'Malta', continent: 'Europe', population: 553000, landAreaKm2: 320, landlocked: false, islandNation: true, hemisphere: 'North', officialLanguageGroup: 'Afro-Asiatic' },
  { id: 'iceland', name: 'Iceland', continent: 'Europe', population: 393000, landAreaKm2: 100250, landlocked: false, islandNation: true, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },

  // Africa
  { id: 'nigeria', name: 'Nigeria', continent: 'Africa', population: 229152000, landAreaKm2: 910770, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Niger-Congo' },
  { id: 'ethiopia', name: 'Ethiopia', continent: 'Africa', population: 129720000, landAreaKm2: 1000000, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Afro-Asiatic' },
  { id: 'egypt', name: 'Egypt', continent: 'Africa', population: 114484000, landAreaKm2: 995450, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Afro-Asiatic' },
  { id: 'dr-congo', name: 'Democratic Republic of the Congo', aliases: ['DRC', 'DR Congo', 'Congo'], continent: 'Africa', population: 105789000, landAreaKm2: 2267050, landlocked: false, islandNation: false, hemisphere: 'Both', officialLanguageGroup: 'Niger-Congo' },
  { id: 'tanzania', name: 'Tanzania', continent: 'Africa', population: 67438000, landAreaKm2: 885800, landlocked: false, islandNation: false, hemisphere: 'South', officialLanguageGroup: 'Niger-Congo' },
  { id: 'south-africa', name: 'South Africa', aliases: ['RSA'], continent: 'Africa', population: 60414000, landAreaKm2: 1213090, landlocked: false, islandNation: false, hemisphere: 'South', officialLanguageGroup: 'Niger-Congo' },
  { id: 'kenya', name: 'Kenya', continent: 'Africa', population: 55100000, landAreaKm2: 569140, landlocked: false, islandNation: false, hemisphere: 'Both', officialLanguageGroup: 'Niger-Congo' },
  { id: 'uganda', name: 'Uganda', continent: 'Africa', population: 48582000, landAreaKm2: 200520, landlocked: true, islandNation: false, hemisphere: 'Both', officialLanguageGroup: 'Niger-Congo' },
  { id: 'algeria', name: 'Algeria', continent: 'Africa', population: 46278000, landAreaKm2: 2381740, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Afro-Asiatic' },
  { id: 'morocco', name: 'Morocco', continent: 'Africa', population: 37840000, landAreaKm2: 446300, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Afro-Asiatic' },
  { id: 'ghana', name: 'Ghana', continent: 'Africa', population: 34121000, landAreaKm2: 227540, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Niger-Congo' },
  { id: 'madagascar', name: 'Madagascar', continent: 'Africa', population: 30325000, landAreaKm2: 581795, landlocked: false, islandNation: true, hemisphere: 'South', officialLanguageGroup: 'Austronesian' },
  { id: 'mali', name: 'Mali', continent: 'Africa', population: 23294000, landAreaKm2: 1220190, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Niger-Congo' },
  { id: 'zambia', name: 'Zambia', continent: 'Africa', population: 20570000, landAreaKm2: 743390, landlocked: true, islandNation: false, hemisphere: 'South', officialLanguageGroup: 'Niger-Congo' },
  { id: 'zimbabwe', name: 'Zimbabwe', continent: 'Africa', population: 16665000, landAreaKm2: 386850, landlocked: true, islandNation: false, hemisphere: 'South', officialLanguageGroup: 'Niger-Congo' },
  { id: 'rwanda', name: 'Rwanda', continent: 'Africa', population: 14095000, landAreaKm2: 24670, landlocked: true, islandNation: false, hemisphere: 'South', officialLanguageGroup: 'Niger-Congo' },
  { id: 'tunisia', name: 'Tunisia', continent: 'Africa', population: 12458000, landAreaKm2: 155360, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Afro-Asiatic' },
  { id: 'botswana', name: 'Botswana', continent: 'Africa', population: 2675000, landAreaKm2: 566730, landlocked: true, islandNation: false, hemisphere: 'South', officialLanguageGroup: 'Niger-Congo' },

  // North America
  { id: 'united-states', name: 'United States', aliases: ['USA', 'US', 'America'], continent: 'North America', population: 335893000, landAreaKm2: 9147420, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'mexico', name: 'Mexico', continent: 'North America', population: 129388000, landAreaKm2: 1943950, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'canada', name: 'Canada', continent: 'North America', population: 40528000, landAreaKm2: 9093510, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'guatemala', name: 'Guatemala', continent: 'North America', population: 18092000, landAreaKm2: 107160, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'haiti', name: 'Haiti', continent: 'North America', population: 11725000, landAreaKm2: 27560, landlocked: false, islandNation: true, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'dominican-republic', name: 'Dominican Republic', continent: 'North America', population: 11333000, landAreaKm2: 48320, landlocked: false, islandNation: true, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'cuba', name: 'Cuba', continent: 'North America', population: 11194000, landAreaKm2: 106440, landlocked: false, islandNation: true, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'costa-rica', name: 'Costa Rica', continent: 'North America', population: 5212000, landAreaKm2: 51060, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'panama', name: 'Panama', continent: 'North America', population: 4468000, landAreaKm2: 74180, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'jamaica', name: 'Jamaica', continent: 'North America', population: 2825000, landAreaKm2: 10830, landlocked: false, islandNation: true, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'bahamas', name: 'Bahamas', aliases: ['The Bahamas'], continent: 'North America', population: 412000, landAreaKm2: 10010, landlocked: false, islandNation: true, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },

  // South America
  { id: 'brazil', name: 'Brazil', continent: 'South America', population: 216422000, landAreaKm2: 8358140, landlocked: false, islandNation: false, hemisphere: 'Both', officialLanguageGroup: 'Indo-European' },
  { id: 'colombia', name: 'Colombia', continent: 'South America', population: 52215000, landAreaKm2: 1109500, landlocked: false, islandNation: false, hemisphere: 'Both', officialLanguageGroup: 'Indo-European' },
  { id: 'argentina', name: 'Argentina', continent: 'South America', population: 46654000, landAreaKm2: 2736690, landlocked: false, islandNation: false, hemisphere: 'South', officialLanguageGroup: 'Indo-European' },
  { id: 'peru', name: 'Peru', continent: 'South America', population: 34352000, landAreaKm2: 1280000, landlocked: false, islandNation: false, hemisphere: 'South', officialLanguageGroup: 'Indo-European' },
  { id: 'venezuela', name: 'Venezuela', continent: 'South America', population: 28838000, landAreaKm2: 882050, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'chile', name: 'Chile', continent: 'South America', population: 19629000, landAreaKm2: 743532, landlocked: false, islandNation: false, hemisphere: 'South', officialLanguageGroup: 'Indo-European' },
  { id: 'ecuador', name: 'Ecuador', continent: 'South America', population: 18190000, landAreaKm2: 248360, landlocked: false, islandNation: false, hemisphere: 'Both', officialLanguageGroup: 'Indo-European' },
  { id: 'bolivia', name: 'Bolivia', continent: 'South America', population: 12388000, landAreaKm2: 1083300, landlocked: true, islandNation: false, hemisphere: 'South', officialLanguageGroup: 'Indo-European' },
  { id: 'paraguay', name: 'Paraguay', continent: 'South America', population: 6861000, landAreaKm2: 397300, landlocked: true, islandNation: false, hemisphere: 'South', officialLanguageGroup: 'Indo-European' },
  { id: 'uruguay', name: 'Uruguay', continent: 'South America', population: 3423000, landAreaKm2: 175020, landlocked: false, islandNation: false, hemisphere: 'South', officialLanguageGroup: 'Indo-European' },

  // Oceania
  { id: 'australia', name: 'Australia', aliases: ['Oz'], continent: 'Oceania', population: 26638000, landAreaKm2: 7682300, landlocked: false, islandNation: false, hemisphere: 'South', officialLanguageGroup: 'Indo-European' },
  { id: 'papua-new-guinea', name: 'Papua New Guinea', aliases: ['PNG'], continent: 'Oceania', population: 10330000, landAreaKm2: 452860, landlocked: false, islandNation: true, hemisphere: 'South', officialLanguageGroup: 'Austronesian' },
  { id: 'new-zealand', name: 'New Zealand', aliases: ['NZ'], continent: 'Oceania', population: 5223000, landAreaKm2: 263310, landlocked: false, islandNation: true, hemisphere: 'South', officialLanguageGroup: 'Indo-European' },
  { id: 'fiji', name: 'Fiji', continent: 'Oceania', population: 936000, landAreaKm2: 18270, landlocked: false, islandNation: true, hemisphere: 'South', officialLanguageGroup: 'Austronesian' },

  // Additional World Nations (complete sovereign coverage)
  // Asia
  { id: 'myanmar', name: 'Myanmar', aliases: ['Burma'], continent: 'Asia', population: 54578000, landAreaKm2: 653290, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Sino-Tibetan' },
  { id: 'yemen', name: 'Yemen', continent: 'Asia', population: 34450000, landAreaKm2: 527970, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Afro-Asiatic' },
  { id: 'north-korea', name: 'North Korea', aliases: ['DPRK'], continent: 'Asia', population: 26160000, landAreaKm2: 120410, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Koreanic' },
  { id: 'syria', name: 'Syria', continent: 'Asia', population: 23227000, landAreaKm2: 183630, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Afro-Asiatic' },
  { id: 'tajikistan', name: 'Tajikistan', continent: 'Asia', population: 10144000, landAreaKm2: 139960, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'kyrgyzstan', name: 'Kyrgyzstan', continent: 'Asia', population: 7100000, landAreaKm2: 191800, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Turkic' },
  { id: 'turkmenistan', name: 'Turkmenistan', continent: 'Asia', population: 6516000, landAreaKm2: 469930, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Turkic' },
  { id: 'lebanon', name: 'Lebanon', continent: 'Asia', population: 5354000, landAreaKm2: 10230, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Afro-Asiatic' },
  { id: 'oman', name: 'Oman', continent: 'Asia', population: 4644000, landAreaKm2: 309500, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Afro-Asiatic' },
  { id: 'kuwait', name: 'Kuwait', continent: 'Asia', population: 4310000, landAreaKm2: 17820, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Afro-Asiatic' },
  { id: 'georgia', name: 'Georgia', continent: 'Asia', population: 3728000, landAreaKm2: 69490, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'bahrain', name: 'Bahrain', continent: 'Asia', population: 1485000, landAreaKm2: 785, landlocked: false, islandNation: true, hemisphere: 'North', officialLanguageGroup: 'Afro-Asiatic' },
  { id: 'timor-leste', name: 'Timor-Leste', aliases: ['East Timor'], continent: 'Asia', population: 1360000, landAreaKm2: 14870, landlocked: false, islandNation: true, hemisphere: 'South', officialLanguageGroup: 'Austronesian' },
  { id: 'bhutan', name: 'Bhutan', continent: 'Asia', population: 787000, landAreaKm2: 38140, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Sino-Tibetan' },
  { id: 'maldives', name: 'Maldives', continent: 'Asia', population: 521000, landAreaKm2: 300, landlocked: false, islandNation: true, hemisphere: 'Both', officialLanguageGroup: 'Indo-European' },
  { id: 'brunei', name: 'Brunei', continent: 'Asia', population: 452000, landAreaKm2: 5270, landlocked: false, islandNation: true, hemisphere: 'North', officialLanguageGroup: 'Austronesian' },
  { id: 'palestine', name: 'Palestine', continent: 'Asia', population: 5371000, landAreaKm2: 6020, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Afro-Asiatic' },

  // Europe
  { id: 'bulgaria', name: 'Bulgaria', continent: 'Europe', population: 6430000, landAreaKm2: 108560, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'moldova', name: 'Moldova', continent: 'Europe', population: 2513000, landAreaKm2: 32850, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'bosnia-and-herzegovina', name: 'Bosnia and Herzegovina', aliases: ['Bosnia'], continent: 'Europe', population: 3211000, landAreaKm2: 51200, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'albania', name: 'Albania', continent: 'Europe', population: 2746000, landAreaKm2: 27400, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'lithuania', name: 'Lithuania', continent: 'Europe', population: 2872000, landAreaKm2: 62620, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'north-macedonia', name: 'North Macedonia', aliases: ['Macedonia'], continent: 'Europe', population: 1836000, landAreaKm2: 25220, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'slovenia', name: 'Slovenia', continent: 'Europe', population: 2121000, landAreaKm2: 20140, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'latvia', name: 'Latvia', continent: 'Europe', population: 1872000, landAreaKm2: 62200, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'estonia', name: 'Estonia', continent: 'Europe', population: 1366000, landAreaKm2: 43470, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Uralic' },
  { id: 'montenegro', name: 'Montenegro', continent: 'Europe', population: 616000, landAreaKm2: 13450, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'andorra', name: 'Andorra', continent: 'Europe', population: 80000, landAreaKm2: 470, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'liechtenstein', name: 'Liechtenstein', continent: 'Europe', population: 40000, landAreaKm2: 160, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'monaco', name: 'Monaco', continent: 'Europe', population: 36000, landAreaKm2: 2, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'san-marino', name: 'San Marino', continent: 'Europe', population: 34000, landAreaKm2: 60, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'vatican-city', name: 'Vatican City', aliases: ['Holy See', 'Vatican'], continent: 'Europe', population: 800, landAreaKm2: 1, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },

  // Africa
  { id: 'sudan', name: 'Sudan', continent: 'Africa', population: 48109000, landAreaKm2: 1765048, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Afro-Asiatic' },
  { id: 'angola', name: 'Angola', continent: 'Africa', population: 36684000, landAreaKm2: 1246700, landlocked: false, islandNation: false, hemisphere: 'South', officialLanguageGroup: 'Niger-Congo' },
  { id: 'mozambique', name: 'Mozambique', continent: 'Africa', population: 33897000, landAreaKm2: 786380, landlocked: false, islandNation: false, hemisphere: 'South', officialLanguageGroup: 'Niger-Congo' },
  { id: 'ivory-coast', name: 'Ivory Coast', aliases: ["Cote d'Ivoire"], continent: 'Africa', population: 28873000, landAreaKm2: 318000, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Niger-Congo' },
  { id: 'cameroon', name: 'Cameroon', continent: 'Africa', population: 28647000, landAreaKm2: 472710, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Niger-Congo' },
  { id: 'niger', name: 'Niger', continent: 'Africa', population: 27203000, landAreaKm2: 1266700, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Afro-Asiatic' },
  { id: 'burkina-faso', name: 'Burkina Faso', continent: 'Africa', population: 23251000, landAreaKm2: 273600, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Niger-Congo' },
  { id: 'malawi', name: 'Malawi', continent: 'Africa', population: 20932000, landAreaKm2: 94280, landlocked: true, islandNation: false, hemisphere: 'South', officialLanguageGroup: 'Niger-Congo' },
  { id: 'chad', name: 'Chad', continent: 'Africa', population: 18279000, landAreaKm2: 1259200, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Afro-Asiatic' },
  { id: 'somalia', name: 'Somalia', continent: 'Africa', population: 18143000, landAreaKm2: 627340, landlocked: false, islandNation: false, hemisphere: 'Both', officialLanguageGroup: 'Afro-Asiatic' },
  { id: 'senegal', name: 'Senegal', continent: 'Africa', population: 17763000, landAreaKm2: 192530, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Niger-Congo' },
  { id: 'guinea', name: 'Guinea', continent: 'Africa', population: 14191000, landAreaKm2: 245720, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Niger-Congo' },
  { id: 'benin', name: 'Benin', continent: 'Africa', population: 13713000, landAreaKm2: 112760, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Niger-Congo' },
  { id: 'burundi', name: 'Burundi', continent: 'Africa', population: 13239000, landAreaKm2: 25680, landlocked: true, islandNation: false, hemisphere: 'South', officialLanguageGroup: 'Niger-Congo' },
  { id: 'south-sudan', name: 'South Sudan', continent: 'Africa', population: 11089000, landAreaKm2: 631930, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Niger-Congo' },
  { id: 'togo', name: 'Togo', continent: 'Africa', population: 9054000, landAreaKm2: 54390, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Niger-Congo' },
  { id: 'sierra-leone', name: 'Sierra Leone', continent: 'Africa', population: 8791000, landAreaKm2: 72180, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Niger-Congo' },
  { id: 'libya', name: 'Libya', continent: 'Africa', population: 6888000, landAreaKm2: 1759540, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Afro-Asiatic' },
  { id: 'republic-of-the-congo', name: 'Republic of the Congo', aliases: ['Congo-Brazzaville'], continent: 'Africa', population: 6107000, landAreaKm2: 341500, landlocked: false, islandNation: false, hemisphere: 'Both', officialLanguageGroup: 'Niger-Congo' },
  { id: 'central-african-republic', name: 'Central African Republic', aliases: ['CAR'], continent: 'Africa', population: 5742000, landAreaKm2: 622980, landlocked: true, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Niger-Congo' },
  { id: 'liberia', name: 'Liberia', continent: 'Africa', population: 5418000, landAreaKm2: 96320, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Niger-Congo' },
  { id: 'mauritania', name: 'Mauritania', continent: 'Africa', population: 4863000, landAreaKm2: 1030700, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Afro-Asiatic' },
  { id: 'eritrea', name: 'Eritrea', continent: 'Africa', population: 3749000, landAreaKm2: 121041, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Afro-Asiatic' },
  { id: 'gambia', name: 'Gambia', aliases: ['The Gambia'], continent: 'Africa', population: 2773000, landAreaKm2: 10120, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Niger-Congo' },
  { id: 'namibia', name: 'Namibia', continent: 'Africa', population: 2604000, landAreaKm2: 823290, landlocked: false, islandNation: false, hemisphere: 'South', officialLanguageGroup: 'Niger-Congo' },
  { id: 'gabon', name: 'Gabon', continent: 'Africa', population: 2437000, landAreaKm2: 257670, landlocked: false, islandNation: false, hemisphere: 'Both', officialLanguageGroup: 'Niger-Congo' },
  { id: 'lesotho', name: 'Lesotho', continent: 'Africa', population: 2330000, landAreaKm2: 30360, landlocked: true, islandNation: false, hemisphere: 'South', officialLanguageGroup: 'Niger-Congo' },
  { id: 'guinea-bissau', name: 'Guinea-Bissau', continent: 'Africa', population: 2151000, landAreaKm2: 28120, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Niger-Congo' },
  { id: 'equatorial-guinea', name: 'Equatorial Guinea', continent: 'Africa', population: 1715000, landAreaKm2: 28050, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Niger-Congo' },
  { id: 'mauritius', name: 'Mauritius', continent: 'Africa', population: 1261000, landAreaKm2: 2030, landlocked: false, islandNation: true, hemisphere: 'South', officialLanguageGroup: 'Indo-European' },
  { id: 'eswatini', name: 'Eswatini', aliases: ['Swaziland'], continent: 'Africa', population: 1211000, landAreaKm2: 17200, landlocked: true, islandNation: false, hemisphere: 'South', officialLanguageGroup: 'Niger-Congo' },
  { id: 'djibouti', name: 'Djibouti', continent: 'Africa', population: 1136000, landAreaKm2: 23180, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Afro-Asiatic' },
  { id: 'comoros', name: 'Comoros', continent: 'Africa', population: 852000, landAreaKm2: 1861, landlocked: false, islandNation: true, hemisphere: 'South', officialLanguageGroup: 'Afro-Asiatic' },
  { id: 'cabo-verde', name: 'Cabo Verde', aliases: ['Cape Verde'], continent: 'Africa', population: 599000, landAreaKm2: 4030, landlocked: false, islandNation: true, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'sao-tome-and-principe', name: 'Sao Tome and Principe', continent: 'Africa', population: 232000, landAreaKm2: 960, landlocked: false, islandNation: true, hemisphere: 'Both', officialLanguageGroup: 'Indo-European' },
  { id: 'seychelles', name: 'Seychelles', continent: 'Africa', population: 120000, landAreaKm2: 460, landlocked: false, islandNation: true, hemisphere: 'South', officialLanguageGroup: 'Indo-European' },

  // North America & Caribbean
  { id: 'honduras', name: 'Honduras', continent: 'North America', population: 10594000, landAreaKm2: 111890, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'nicaragua', name: 'Nicaragua', continent: 'North America', population: 7046000, landAreaKm2: 120340, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'el-salvador', name: 'El Salvador', continent: 'North America', population: 6365000, landAreaKm2: 20720, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'trinidad-and-tobago', name: 'Trinidad and Tobago', continent: 'North America', population: 1535000, landAreaKm2: 5130, landlocked: false, islandNation: true, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'belize', name: 'Belize', continent: 'North America', population: 411000, landAreaKm2: 22810, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'barbados', name: 'Barbados', continent: 'North America', population: 282000, landAreaKm2: 430, landlocked: false, islandNation: true, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'saint-lucia', name: 'Saint Lucia', aliases: ['St Lucia'], continent: 'North America', population: 180000, landAreaKm2: 610, landlocked: false, islandNation: true, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'grenada', name: 'Grenada', continent: 'North America', population: 126000, landAreaKm2: 340, landlocked: false, islandNation: true, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'saint-vincent', name: 'Saint Vincent and the Grenadines', aliases: ['St Vincent'], continent: 'North America', population: 104000, landAreaKm2: 390, landlocked: false, islandNation: true, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'antigua-and-barbuda', name: 'Antigua and Barbuda', continent: 'North America', population: 94000, landAreaKm2: 440, landlocked: false, islandNation: true, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'dominica', name: 'Dominica', continent: 'North America', population: 73000, landAreaKm2: 750, landlocked: false, islandNation: true, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'saint-kitts-and-nevis', name: 'Saint Kitts and Nevis', aliases: ['St Kitts'], continent: 'North America', population: 48000, landAreaKm2: 260, landlocked: false, islandNation: true, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },

  // South America
  { id: 'guyana', name: 'Guyana', continent: 'South America', population: 814000, landAreaKm2: 196850, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },
  { id: 'suriname', name: 'Suriname', continent: 'South America', population: 623000, landAreaKm2: 156000, landlocked: false, islandNation: false, hemisphere: 'North', officialLanguageGroup: 'Indo-European' },

  // Oceania
  { id: 'solomon-islands', name: 'Solomon Islands', continent: 'Oceania', population: 740000, landAreaKm2: 27990, landlocked: false, islandNation: true, hemisphere: 'South', officialLanguageGroup: 'Austronesian' },
  { id: 'vanuatu', name: 'Vanuatu', continent: 'Oceania', population: 334000, landAreaKm2: 12190, landlocked: false, islandNation: true, hemisphere: 'South', officialLanguageGroup: 'Austronesian' },
  { id: 'samoa', name: 'Samoa', continent: 'Oceania', population: 226000, landAreaKm2: 2830, landlocked: false, islandNation: true, hemisphere: 'South', officialLanguageGroup: 'Austronesian' },
  { id: 'kiribati', name: 'Kiribati', continent: 'Oceania', population: 134000, landAreaKm2: 810, landlocked: false, islandNation: true, hemisphere: 'Both', officialLanguageGroup: 'Austronesian' },
  { id: 'micronesia', name: 'Micronesia', continent: 'Oceania', population: 115000, landAreaKm2: 700, landlocked: false, islandNation: true, hemisphere: 'North', officialLanguageGroup: 'Austronesian' },
  { id: 'tonga', name: 'Tonga', continent: 'Oceania', population: 108000, landAreaKm2: 720, landlocked: false, islandNation: true, hemisphere: 'South', officialLanguageGroup: 'Austronesian' },
  { id: 'marshall-islands', name: 'Marshall Islands', continent: 'Oceania', population: 42000, landAreaKm2: 180, landlocked: false, islandNation: true, hemisphere: 'North', officialLanguageGroup: 'Austronesian' },
  { id: 'palau', name: 'Palau', continent: 'Oceania', population: 18000, landAreaKm2: 460, landlocked: false, islandNation: true, hemisphere: 'North', officialLanguageGroup: 'Austronesian' },
  { id: 'nauru', name: 'Nauru', continent: 'Oceania', population: 13000, landAreaKm2: 21, landlocked: false, islandNation: true, hemisphere: 'South', officialLanguageGroup: 'Austronesian' },
  { id: 'tuvalu', name: 'Tuvalu', continent: 'Oceania', population: 11000, landAreaKm2: 26, landlocked: false, islandNation: true, hemisphere: 'South', officialLanguageGroup: 'Austronesian' },
];

export const COUNTRIES: CountryItem[] = RAW_COUNTRIES.map((c) => ({
  ...c,
  aliases: c.aliases ?? [],
  wordCount: countWords(c.name),
  letterCount: countLetters(c.name),
}));
