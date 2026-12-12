/**
 * Sample content for Support > News (Figma "News" 728:4032 and "News - full
 * article" 1020:5232), transcribed from the design. Sample only: articles,
 * partners and causes will come from a news source and the person's
 * contributions once those exist.
 *
 * The full text of the Saguaro firefly article is Sophie's, from the design.
 * The full text of the other articles is placeholder copy written for this
 * prototype from each article's summary: it is not the original reporting,
 * so replace it with the real text (or a link out) before this is published.
 */
import articleSaguaro from '../assets/photos/nudge-firefly-news.png';
import articleSaguaroCloseup from '../assets/news/article-fireflies-closeup.png';
import articleSaguaroLab from '../assets/news/article-fireflies-lab.png';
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
  /** The organization's website ("Visit …" on a full article). */
  url: string;
  /** Logos with transparent edges sit on white (Sierra Club in the design). */
  onWhite?: boolean;
}

export const PARTNERS: Partner[] = [
  { name: 'Firefly Atlas', logo: logoFireflyAtlas, url: 'https://www.fireflyatlas.org' },
  { name: 'Sierra Club', logo: logoSierraClub, onWhite: true, url: 'https://www.sierraclub.org' },
  { name: 'The Nature Conservancy', logo: logoNatureConservancy, url: 'https://www.nature.org' },
  { name: 'Frog Watch USA', logo: logoFrogWatch, url: 'https://www.aza.org/frogwatch' },
  { name: 'Point Blue Conservation Science', logo: logoPointBlue, url: 'https://www.pointblue.org' },
  { name: 'Western Pennsylvania Conservancy', logo: logoWesternPa, url: 'https://waterlandlife.org' },
  { name: 'Three Rivers Waterkeeper', logo: logoThreeRivers, url: 'https://www.threeriverswaterkeeper.org' },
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
  /** Pinned first in the feed with a "Featured" tag. */
  featured?: boolean;
  /** The full article: paragraphs, with photos (and their credit) in between. */
  body: ArticleBlock[];
}

/** A paragraph of the full article, or a photo with its credit line. */
export type ArticleBlock =
  | string
  | { image: string; alt: string; credit: string; width: number; height: number };

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    id: 'saguaro-fireflies',
    title: 'Rare firefly species spotted at Tucson’s Saguaro National Park | Arizona Star',
    date: '8/11/2024',
    partner: 'Firefly Atlas',
    label: 'Species Conservation',
    topics: ['Conservation', 'Species Recovery', 'Biodiversity'],
    featured: true,
    summary:
      'Henry Brean, Arizona Daily Star | “Each year in late spring, the forest fills with fireflies that flash in unison at Great SmokyMountains National Park. The synchronous show draws so many spectators to western Tennessee that the park service has to hold a lottery to limit the number of vehicles in the area at the …',
    image: articleSaguaro,
    body: [
      'Park biologists at Saguaro National Park have confirmed the discovery of a rare population of Southwest synchronous fireflies (Photinus knulli) in the Rincon Mountain District near Tucson, Arizona. The discovery marks the first documented sighting of the species within the park and provides new insight into the biodiversity of the Sonoran Desert.',
      { image: articleSaguaroCloseup, alt: 'Close-up of a firefly on a green leaf', credit: 'Photo cred: Xerces Society', width: 576, height: 335 },
      'The fireflies were first spotted by park biologist Lucas Hetherington during a nighttime survey in July 2024. Researchers observed approximately 40 individual fireflies flashing in coordinated patterns across a small area near Rincon Creek. Follow-up surveys identified additional populations in nearby riparian habitats, including Madrona Pools and Chimenea Canyon.',
      'Unlike many firefly species, Southwest synchronous fireflies are known for their distinctive ability to flash together in rapid sequences. Their light displays play an important role in attracting mates, making them particularly interesting to researchers studying insect behavior and communication.',
      { image: articleSaguaroLab, alt: 'A researcher in gloves typing on a laptop beside lab equipment', credit: 'Photo cred: Xerces Society', width: 612, height: 357 },
      'Scientists believe the species may be more widespread throughout Southern Arizona than previously documented. However, their short active season and preference for remote, moisture-rich environments make them difficult to locate and monitor.',
      'Conservationists are also raising concerns about threats to firefly populations, including habitat destruction, prolonged drought, pesticide exposure, and artificial nighttime lighting. Because these insects depend on damp environments and undisturbed vegetation during their development, changes in water availability and surrounding land use could significantly affect their survival.',
      'Park officials are encouraging nearby residents to reduce unnecessary outdoor lighting, preserve native vegetation, and avoid disturbing natural waterways. Researchers hope continued nighttime surveys and community science initiatives will help identify additional populations and improve understanding of these rarely observed desert insects.',
      'The discovery highlights the importance of protecting even the smallest species within desert ecosystems and demonstrates how much biodiversity remains undocumented in America’s national parks.',
    ],
  },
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
    body: [
      'On warm summer evenings, fireflies have long been one of the most familiar signs of the season. But across much of North America, people who grew up chasing them say they are seeing far fewer than they remember, and scientists are working to find out how widespread the decline really is.',
      'Fireflies are hard to count. They are active for only a few weeks a year, many species look alike, and some flash for just a short window after sunset. Because of this, researchers rely heavily on volunteers who walk the same routes each summer and record what they see.',
      'Those community surveys suggest that some species are holding steady while others are disappearing from places where they were once common. Species that live in wetlands and along coasts appear to be among the most at risk, as these habitats are drained, developed or affected by rising seas.',
      'Light pollution is another growing concern. Fireflies use their flashes to find mates, and bright outdoor lighting can drown out those signals. Pesticides, mowing and the loss of leaf litter, where many firefly larvae live and hunt, can also reduce local populations.',
      'The good news is that people can help in their own yards. Turning off unnecessary outdoor lights, leaving some areas of grass long, keeping leaf litter and avoiding pesticides all make a yard more welcoming to fireflies.',
      'Volunteers can also contribute by recording the fireflies they see. Every sighting helps scientists build a clearer picture of where these insects are thriving and where they need protection.',
    ],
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
    body: [
      'Shopping for a heat pump, water heater, or another home upgrade? Several federal tax credits have been canceled, but there is still help available to lower your costs. The key is knowing where to look before you buy or start work.',
      'Many states, cities and utility companies run their own rebate programs for energy-efficient equipment. These programs can cover part of the cost of heat pumps, insulation, efficient water heaters and smart thermostats, and some offer extra support for lower-income households.',
      'Before starting a project, check the programs that serve your address. Some rebates must be approved before equipment is purchased or installed, and many require using a participating contractor.',
      'An energy audit is a good first step. Many utilities offer free or low-cost audits that show where a home is losing the most energy. Sealing air leaks and adding insulation are often the cheapest upgrades and can make other improvements, like a new heat pump, work better.',
      'Small changes add up too. Lowering the water heater temperature, using a programmable thermostat and switching to LED lighting can trim monthly bills without a major investment.',
      'Using less energy at home also reduces the pollution that contributes to climate change, which affects the habitats that wildlife depend on.',
    ],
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
    body: [
      'A marine heat wave in the Greater Farallones National Marine Sanctuary is changing life in the waters off the Northern California coast, according to researchers with the nonprofit Point Blue Conservation Science.',
      'Warmer water is shifting where marine animals find food. Some populations are increasing, some are decreasing and some are moving to new locations. Krill, the tiny shrimp-like animals at the base of much of the food web, have become harder to find in their usual places.',
      'Humpback whales, which usually feed on krill far off the coast, have been seeking other food. Schools of anchovy are drawing them closer to shore, into Drakes Bay in Marin County and across the paths of cargo ships and fishing lines, raising the risk of collisions and entanglements.',
      'Seabirds that nest on the Farallon Islands could also be affected. If warmer water conditions persist into 2027, researchers expect some species could raise fewer chicks because of a decrease in the fish and krill they rely on.',
      'Long-term monitoring is what makes these changes visible. By counting seabirds, tracking prey and surveying the water year after year, scientists can tell an unusual season from a lasting shift.',
      'Researchers say that understanding these changes now will help managers protect the sanctuary’s wildlife as ocean conditions continue to warm.',
    ],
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
    body: [
      'Multiple streams and tributaries around Pittsburgh have had levels of E. coli above what the EPA considers safe for recreation. But how are those levels measured, and how do people find out whether a creek is safe for swimming or fishing?',
      'Three Rivers Waterkeeper tests water quality at sites across the region every week during the summer. Turtle Creek in Pitcairn Park is one of 13 locations the group samples, collecting water and testing it for E. coli bacteria.',
      'E. coli is used as a sign that water may be contaminated with sewage or animal waste. After heavy rain, older sewer systems that carry both stormwater and sewage can overflow into rivers and streams, sending bacteria levels up.',
      'The group shares its results publicly so that people can check conditions before heading out to paddle, fish or wade. Levels can change quickly, so the most recent results matter most, especially in the days after a storm.',
      'Healthy waterways matter for wildlife as well as people. Fish, frogs, insects and the birds that feed on them all depend on clean water, and pollution can ripple through the whole ecosystem.',
      'Residents can help by keeping storm drains clear, picking up after pets and supporting local efforts to reduce sewer overflows.',
    ],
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
