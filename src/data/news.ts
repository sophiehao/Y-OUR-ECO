/**
 * Sample content for Support > News (Figma "News" 728:4032), transcribed from
 * the design. Sample only: articles, partners and causes will come from a
 * news source and the person's contributions once those exist.
 */
import articleFireflies from '../assets/news/article-fireflies.png';
import articleHomeEnergy from '../assets/news/article-home-energy.png';
import articleFarallones from '../assets/news/article-farallones.png';
import articleEcoli from '../assets/news/article-ecoli-monitoring.png';
import causePollinatorGardens from '../assets/news/cause-pollinator-gardens.png';
import causeWetland from '../assets/news/cause-wetland-restoration.png';
import causeNativePlants from '../assets/news/cause-native-plants.png';
import causeWildlifeCrossings from '../assets/news/cause-wildlife-crossings.png';
import logoFireflyAtlas from '../assets/news/logo-firefly-atlas.png';
import logoSierraClub from '../assets/news/logo-sierra-club.png';
import logoNatureConservancy from '../assets/news/logo-nature-conservancy.png';
import logoFrogWatch from '../assets/news/logo-frog-watch.png';
import logoPointBlue from '../assets/news/logo-point-blue.png';
import logoWesternPa from '../assets/news/logo-western-pa-conservancy.png';
import logoThreeRivers from '../assets/news/logo-three-rivers-waterkeeper.png';

export interface Partner {
  name: string;
  logo: string;
  /** Logos with transparent edges sit on white (Sierra Club in the design). */
  onWhite?: boolean;
}

export const PARTNERS: Partner[] = [
  { name: 'Firefly Atlas', logo: logoFireflyAtlas },
  { name: 'Sierra Club', logo: logoSierraClub, onWhite: true },
  { name: 'The Nature Conservancy', logo: logoNatureConservancy },
  { name: 'Frog Watch USA', logo: logoFrogWatch },
  { name: 'Point Blue Conservation Science', logo: logoPointBlue },
  { name: 'Western Pennsylvania Conservancy', logo: logoWesternPa },
  { name: 'Three Rivers Waterkeeper', logo: logoThreeRivers },
];

/** The topic filters under the search bar. */
export const NEWS_TOPICS = [
  'Conservation',
  'Species Recovery',
  'Biodiversity',
  'Climate change',
  'Advice/Tips',
  'Native Plants',
  'Ecological Landscaping',
] as const;

export type NewsTopic = (typeof NEWS_TOPICS)[number];

export interface NewsArticle {
  id: string;
  title: string;
  date: string;
  /** The partner organization it comes from (dark tag). */
  partner: string;
  /** The article's own label (outlined tag). */
  label: string;
  /** Which topic filters it appears under. */
  topics: NewsTopic[];
  summary: string;
  image: string;
}

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    id: 'fireflies-ap',
    title: 'The flickering glow of summer’s fireflies: too important to lose, too small to notice them gone | Associated Press',
    date: '12/24/2025',
    partner: 'Firefly Atlas',
    label: 'Species Conservation',
    topics: ['Conservation', 'Species Recovery', 'Biodiversity'],
    summary:
      'Seth Borenstein, Associated Press | “On a muggy July evening, Delaware state biologist Jason Davis is doing what kids have done for ages: Trying to catch a firefly. It’s nowhere near as easy as the summer evenings of his own childhood, with only a few in this large wetland between a bay and the Atlantic …',
    image: articleFireflies,
  },
  {
    id: 'home-energy-2026',
    title: 'Home Energy Savings Guide 2026: Fewer Options, But Still Opportunities to Save',
    date: '11/18/2025',
    partner: 'Sierra Club',
    label: 'Advice/Tips',
    topics: ['Advice/Tips', 'Climate change'],
    summary:
      'Shopping for a heat pump, water heater, or another home upgrade? Several federal tax credits have been canceled by the Trump administration, but there is still some help available to lower your costs. Check the program serving your address before buying or starting work.',
    image: articleHomeEnergy,
  },
  {
    id: 'farallones-warmup',
    title: 'Farallones researchers sound alarm on marine warmup',
    date: '12/12/2024',
    partner: 'Point Blue Conservation Science',
    label: 'Nature Research',
    topics: ['Climate change', 'Biodiversity', 'Species Recovery'],
    summary:
      'A heat wave in the Greater Farallones National Marine Sanctuary is changing life in the waters off the coast, according to researchers with the Petaluma nonprofit Point Blue Conservation Science. Some populations are increasing, some are decreasing and some are shifting to new locations. If warmer water conditions persist into 2027, some seabirds could have a reduction because of a decrease in food sources. Humpback whales, which usually feast on tiny shrimp-like krill 40 miles off the coast, are already seeking new food sources because krill availability has changed. Schools of anchovy are drawing them closer to shore, into Drakes Bay in Marin County and across the path of cargo ships and fishing lines.',
    image: articleFarallones,
  },
  {
    id: 'pittsburgh-ecoli',
    title: 'How a Pittsburgh environmental group is monitoring E. coli in popular swimming and fishing spots',
    date: '2/13/2025',
    partner: 'Three Rivers Waterkeeper',
    label: 'Species Conservation',
    topics: ['Conservation'],
    summary:
      'Multiple streams and tributaries have had levels of E. coli above what the EPA calls safe for recreation, but how is that figured out? KDKA tagged along with a group that monitors water quality across the Pittsburgh area. Turtle Creek in Pitcairn Park is one of 13 sites the group Three Rivers Waterkeeper tests every week in the summer for E. coli levels...',
    image: articleEcoli,
  },
];

export interface ContributedCause {
  title: string;
  summary: string;
  image: string;
}

/** "Your data contributed to these causes:" */
export const CONTRIBUTED_CAUSES: ContributedCause[] = [
  {
    title: 'Pollinator Gardens Help Restore Declining Bee Populations',
    summary:
      'Communities across North America are turning unused lawns and public green spaces into pollinator gardens filled with native flowers.',
    image: causePollinatorGardens,
  },
  {
    title: 'Wetland Restoration Creates New Habitats for Migratory Birds',
    summary:
      'Wetland restoration projects are gaining momentum across North America as conservation groups work to protect migratory bird populations. Restoring native vegetation brings back food and shelter.',
    image: causeWetland,
  },
  {
    title: 'Native Plant Movement Gains Momentum Among Homeowners',
    summary: 'Homeowners are increasingly replacing traditional ornamental lawns with native plants that support local wildlife.',
    image: causeNativePlants,
  },
  {
    title: 'Wildlife Crossings Help Protect Animals Along Busy Highways',
    summary: 'Wildlife overpasses and underpasses are becoming an increasingly important tool for keeping animals safe on busy roads.',
    image: causeWildlifeCrossings,
  },
];
