/**
 * Logged sightings shown on the logging page, transcribed from the
 * "Filled logs" section of the Y(OUR) ECO Figma file.
 */
import type { CSSProperties } from 'react';
import { entriesChanged, loadSaved, save } from './entryStore';
import littleGrayFireflyPhoto from '../assets/photos/little-gray-firefly.png';
import springTreetopFlasherPhoto from '../assets/photos/spring-treetop-flasher.png';
import blueOrchardMasonBeePhoto from '../assets/photos/blue-orchard-mason-bee.png';
import squashBeePhoto from '../assets/photos/squash-bee.png';
import snowyTreeCricketPhoto from '../assets/photos/snowy-tree-cricket.png';
import stripedGroundCricketPhoto from '../assets/photos/striped-ground-cricket.png';
import paintedLadyPhoto from '../assets/photos/painted-lady.png';
import pearlCrescentPhoto from '../assets/photos/pearl-crescent.png';
import isabellaTigerMothPhoto from '../assets/photos/isabella-tiger-moth.png';
import whiteLinedSphinxPhoto from '../assets/photos/white-lined-sphinx.png';
import pacificTreefrogPhoto from '../assets/photos/pacific-treefrog.png';
import woodFrogPhoto from '../assets/photos/wood-frog.png';
import americanRobinPhoto from '../assets/photos/american-robin.png';
import houseFinchPhoto from '../assets/photos/house-finch.png';
import blanketFlowerPhoto from '../assets/photos/blanket-flower.png';
import newEnglandAsterPhoto from '../assets/photos/new-england-aster.png';
import fireMossPhoto from '../assets/photos/fire-moss.png';
import grayReindeerLichenPhoto from '../assets/photos/gray-reindeer-lichen.png';


export type CategoryId =
  | 'fireflies'
  | 'bees'
  | 'crickets'
  | 'butterflies'
  | 'moths'
  | 'frogs'
  | 'birds'
  | 'flowers'
  | 'moss';

/** Where the shared map image is cropped and where the location dot sits. */
export interface MapView {
  /** Position/size of the map image inside its 320×239 frame (percentages). */
  crop: Pick<CSSProperties, 'width' | 'height' | 'left' | 'top'>;
  /** Top-left of the 45×45 location marker, in px within the frame. */
  pin: { x: number; y: number };
}

export interface LogEntry {
  id: string;
  category: CategoryId;
  /** Page number within its folder; page 1 sits in front. */
  page: number;
  commonName: string;
  scientificName: string;
  date: string;
  time: string;
  photo: string;
  /** Custom crop from the design; photos without one use object-fit: cover. */
  photoCrop?: Pick<CSSProperties, 'width' | 'height' | 'left' | 'top'>;
  /** Empty when the user has not written one (the placeholder is shown). */
  caption: string;
  location: string;
  map: MapView;
  quantity: string;
  temperature: string;
  habitat: string;
  weather: string;
  observations: string;
  behavior: string;
  /** Logged with "Custom (other)": it has no folder in the binder yet. */
  custom?: boolean;
}

const MAP_DEFAULT: MapView = {
  crop: { width: '237.05%', height: '180.66%', left: '-136.94%', top: '-22.58%' },
  pin: { x: 137, y: 90 },
};
const MAP_PA_WEST: MapView = {
  crop: { width: '202.51%', height: '154.34%', left: '-88.32%', top: '-12.55%' },
  pin: { x: 205, y: 88 },
};
const MAP_BOSTON: MapView = {
  crop: { width: '338.01%', height: '257.6%', left: '-245.94%', top: '-21.85%' },
  pin: { x: 137, y: 90 },
};
// Drawn on a 365px-wide frame in Figma; rescaled here to the 320px column.
const MAP_BALTIMORE: MapView = {
  crop: { width: '286.11%', height: '218.04%', left: '-175.75%', top: '-50.56%' },
  pin: { x: 160, y: 81 },
};
const MAP_PHILADELPHIA: MapView = { crop: MAP_DEFAULT.crop, pin: { x: 176, y: 83 } };
const MAP_MINNEAPOLIS: MapView = {
  crop: { width: '237.05%', height: '180.66%', left: '-82%', top: '-3.61%' },
  pin: { x: 137, y: 90 },
};

export const LOGS: LogEntry[] = [
  {
    id: "little-gray-firefly",
    category: "fireflies",
    page: 1,
    commonName: "Little Gray Firefly",
    scientificName: "Photinus marginellus",
    date: "3/26/2026",
    time: "5:42 PM EST",
    photo: littleGrayFireflyPhoto,
    caption: "Found in my backyard recently! It’s my first time finding this firefly up close.",
    location: "Pittsburgh, PA",
    map: MAP_DEFAULT,
    quantity: "1",
    temperature: "68°F",
    habitat: "Open field",
    weather: "Sunny",
    observations:
      "As I walked through the grass in the evening, I noticed a little gray firefly resting on a small green leaf. Its tiny gray body blended in with the surrounding plants, making it difficult to spot at first. I watched as it slowly crawled along the edge of the leaf before briefly opening its wings",
    behavior:
      "I observed a little gray firefly moving slowly through the grass and stopping frequently on nearby leaves. It seemed to be cautious, often pausing before crawling in another direction. Occasionally, it would flutter its wings and fly short distances before landing again. As the surroundings became darker, it began flashing its light intermittently, possibly to communicate with other fireflies.",
  },
  {
    id: "spring-treetop-flasher",
    category: "fireflies",
    page: 2,
    commonName: "Spring Treetop Flasher",
    scientificName: "Pyractomena borealis",
    date: "4/4/2026",
    time: "6:54 PM EST",
    photo: springTreetopFlasherPhoto,
    caption: "Found this in my tree nearby. There was another one but it flew away.",
    location: "Pittsburgh, PA",
    map: MAP_PA_WEST,
    quantity: "2",
    temperature: "75°F",
    habitat: "Deciduous forest",
    weather: "Cloudy",
    observations:
      "I spotted a spring treetop flasher resting on a small branch near the top of a tree. It had a dark, slender body with a subtle glow coming from its lower abdomen. Its wings were folded against its body while it remained still. It was difficult to notice at first because it blended in with the surrounding branches and leaves. As the evening became darker, its flashing light became easier to see.",
    behavior:
      "I observed the spring treetop flasher staying mostly among the upper branches of the tree. It occasionally moved between nearby leaves and branches, briefly stopping before moving again. It flashed its light in short, repeated patterns, likely to attract potential mates. It appeared more active as the daylight faded, using its bioluminescence as a form of communication.",
  },
  {
    id: "blue-orchard-mason-bee",
    category: "bees",
    page: 1,
    commonName: "Blue Orchard Mason Bee",
    scientificName: "Osmia lignaria",
    date: "5/12/2026",
    time: "3:34 PM EST",
    photo: blueOrchardMasonBeePhoto,
    caption: "Saw a hoard of bees past by and one landed on my finger! I was worried it was going to sting but it didn’t.",
    location: "Boston, MA",
    map: MAP_BOSTON,
    quantity: "1",
    temperature: "71°F",
    habitat: "Urban",
    weather: "Rainy",
    observations:
      "I noticed a blue orchard mason bee hovering around a group of flowering plants. Its body had a shiny metallic blue color that stood out against the green leaves and colorful flowers. It had dark, delicate wings and a slightly fuzzy appearance. I watched it land on several flowers, where tiny specks of yellow pollen became visible on its body. It was constantly moving and rarely stayed in one place for very long",
    behavior:
      "I observed the bee moving from flower to flower while collecting pollen and nectar. It used its legs to gather pollen and occasionally crawled deeper into the flowers. It appeared focused on visiting as many blooms as possible. I also noticed it frequently flew short distances between nearby plants. This behavior helps pollinate plants by transferring pollen from one flower to another.",
  },
  {
    id: "squash-bee",
    category: "bees",
    page: 2,
    commonName: "Squash Bee",
    scientificName: "Peponapis pruinosa",
    date: "5/16/2026",
    time: "12:42 PM EST",
    photo: squashBeePhoto,
    caption: "Found these group of squash bees trying to pollinate the flower I recently planted.",
    location: "Pittsburgh, PA",
    map: MAP_PA_WEST,
    quantity: "3",
    temperature: "85°F",
    habitat: "Fields",
    weather: "Rainy",
    observations:
      "I spotted a squash bee near a large yellow squash blossom in the garden. It had a fuzzy brownish-yellow body with darker stripes and resembled a small honeybee. I noticed it crawling around the inside of the flower, where its body picked up bright yellow pollen. It was mostly found near squash plants and blended in with the flower's yellow petals.",
    behavior:
      "I observed the squash bee actively collecting pollen from the squash flowers. It crawled deep inside the blossoms and used its legs to gather pollen before flying to nearby flowers. It seemed especially active around the flowers in the morning. I noticed it repeatedly returning to squash blossoms, helping pollinate the plants as it moved between them.",
  },
  {
    id: "snowy-tree-cricket",
    category: "crickets",
    page: 1,
    commonName: "Snowy Tree Cricket",
    scientificName: "Oecanthus fultoni",
    date: "5/19/2026",
    time: "1:30 PM EST",
    photo: snowyTreeCricketPhoto,
    photoCrop: { width: '100%', height: '192.95%', left: '0%', top: '-29.18%' },
    caption: "This was on my front lawn the other day. It was hard to spot among the grass!",
    location: "Pittsburgh, PA",
    map: MAP_DEFAULT,
    quantity: "1",
    temperature: "73°F",
    habitat: "Meadows",
    weather: "Windy",
    observations:
      "I spotted a snowy tree cricket resting on a thin tree branch among green leaves. It had a pale greenish-white body, long antennae, and thin legs. Its body was narrow and delicate, making it blend in with the surrounding vegetation. I noticed its long back legs were positioned outward, allowing it to grip the branch as it remained still.",
    behavior:
      "I observed the snowy tree cricket slowly moving along the branch and occasionally adjusting its antennae. It seemed to prefer staying hidden among the leaves. I could hear its high-pitched, rhythmic chirping, which became more noticeable in the quiet surroundings. The male cricket produces this sound by rubbing its wings together to attract females.",
  },
  {
    id: "striped-ground-cricket",
    category: "crickets",
    page: 2,
    commonName: "Striped Ground Cricket",
    scientificName: "Allonemobius fasciatus",
    date: "10/16/2025",
    time: "11:25 AM EST",
    photo: stripedGroundCricketPhoto,
    photoCrop: { width: '120%', height: '122.18%', left: '-14.06%', top: '-18.31%' },
    caption: "Cricket on the ground and looking for grass to rest on I think.",
    location: "Baltimore, MD",
    map: MAP_BALTIMORE,
    quantity: "1",
    temperature: "56°F",
    habitat: "Grassland",
    weather: "Sunny",
    observations:
      "It was moving through a patch of grass near the soil. It had a small brown body with darker stripes running along its back, long antennae, and strong hind legs. Its coloring helped it blend into the dirt, dried leaves, and surrounding vegetation. It moved quickly and was difficult to follow as it disappeared between blades of grass.",
    behavior:
      "The striped ground cricket hopping short distances and crawling between patches of grass. It frequently paused and moved its antennae, seemingly sensing its surroundings. When disturbed, it quickly jumped away and hid near the soil. I also noticed it stayed close to the ground, where it could find food and shelter.",
  },
  {
    id: "painted-lady",
    category: "butterflies",
    page: 1,
    commonName: "Painted Lady",
    scientificName: "Vanessa cardui",
    date: "6/20/2026",
    time: "3:45 PM EST",
    photo: paintedLadyPhoto,
    caption: "",
    location: "Pittsburgh, PA",
    map: MAP_DEFAULT,
    quantity: "1",
    temperature: "62°F",
    habitat: "Garden",
    weather: "Sunny",
    observations:
      "A painted lady butterfly was resting on a colorful flower in the garden. It had orange and brown wings with black markings and small white spots near the tips. The underside of its wings had a more muted brown pattern that helped it blend into its surroundings. I noticed its wings opening and closing slowly while it rested on the flower.",
    behavior:
      "It was moving between several flowers, using its long proboscis to drink nectar. It occasionally opened its wings to warm itself in the sunlight before flying to another nearby plant. It moved quickly between flowers and paused frequently to feed. Its feeding behavior also helped pollinate the surrounding plants.",
  },
  {
    id: "pearl-crescent",
    category: "butterflies",
    page: 2,
    commonName: "Pearl Crescent",
    scientificName: "Phyciodes tharos",
    date: "7/2/2026",
    time: "3:23 PM EST",
    photo: pearlCrescentPhoto,
    caption: "Went outside and saw this butterfly on a leaf earlier today! Super beautiful.",
    location: "Pittsburgh, PA",
    map: MAP_DEFAULT,
    quantity: "1",
    temperature: "75°F",
    habitat: "Garden",
    weather: "Sunny",
    observations:
      "A pearl crescent butterfly was resting on a small flowering plant. It had orange wings with dark brown and black markings, along with a small pale spot near the edge of its hindwings. Its wings had a slightly checkered appearance, and its body was small and dark. It blended in with the surrounding vegetation when its wings were closed.",
    behavior:
      "The butterfly moving between nearby flowers and stopping to feed on nectar. It occasionally opened and closed its wings while resting in the sunlight. It flew in short, quick bursts before landing on another plant. It seemed particularly interested in low-growing flowers and spent much of its time feeding and searching for nectar.",
  },
  {
    id: "isabella-tiger-moth",
    category: "moths",
    page: 1,
    commonName: "Isabella Tiger Moth",
    scientificName: "Pyrrharctia isabella",
    date: "7/14/2026",
    time: "4:12 PM EST",
    photo: isabellaTigerMothPhoto,
    caption: "This tiger moth landed on me while I was observing it nearby! It’s a lot more orange in person.",
    location: "Pittsburgh, PA",
    map: MAP_DEFAULT,
    quantity: "1",
    temperature: "84°F",
    habitat: "Garden",
    weather: "Sunny",
    observations:
      "An Isabella tiger moth resting on a leafy plant. It had narrow, yellowish-orange forewings with darker markings and a fuzzy body. Its wings were folded over its back while it remained still. I noticed its thick, hairy appearance, which made it stand out from other moths nearby.",
    behavior:
      "It was resting quietly on the vegetation and occasionally moving its antennae and legs. When disturbed, it fluttered its wings and moved to another nearby spot. It appeared more active during the evening and nighttime. Adult moths are attracted to lights and are generally nocturnal, while their caterpillars feed on a variety of plants.",
  },
  {
    id: "white-lined-sphinx",
    category: "moths",
    page: 2,
    commonName: "White-lined Sphinx",
    scientificName: "Hyles lineata",
    date: "6/12/2026",
    time: "5:48 PM EST",
    photo: whiteLinedSphinxPhoto,
    caption: "I saw this moth the other day trying to get food from the plants in my garden!",
    location: "Pittsburgh, PA",
    map: MAP_DEFAULT,
    quantity: "1",
    temperature: "53°F",
    habitat: "Garden",
    weather: "Cloudy",
    observations:
      "A white-lined sphinx moth was hovering near a group of flowering plants. It had a large, streamlined body with brown and gray wings marked by distinct white lines. Its hindwings had noticeable pink and black coloring. It moved quickly through the air and looked similar to a small hummingbird as it hovered above the flowers.",
    behavior:
      "It moved rapidly between blooms without needing to land. Its wings beat very quickly, allowing it to remain suspended in the air while feeding. It appeared most active around dusk and during the evening, when it searches for nectar-rich flowers.",
  },
  {
    id: "pacific-treefrog",
    category: "frogs",
    page: 1,
    commonName: "Pacific Treefrog",
    scientificName: "Pseudacris regilla",
    date: "3/7/2026",
    time: "8:44 PM EST",
    photo: pacificTreefrogPhoto,
    caption: "I was walking near the trail and saw a frog nearby that was perched on the rocks!",
    location: "Pittsburgh, PA",
    map: MAP_DEFAULT,
    quantity: "1",
    temperature: "55°F",
    habitat: "River",
    weather: "Cloudy",
    observations:
      "It resting on a green leaf near a damp area. It had smooth skin, a small body, and a greenish-brown coloring with a dark stripe running from its nose through its eye. Its large, rounded toe pads helped it grip the nearby leaves and branches. I noticed its throat moving slightly as it breathed.",
    behavior:
      "It was sitting still for long periods before suddenly hopping to another nearby spot. It occasionally climbed along leaves and vegetation using its sticky toe pads. I also noticed it staying close to moist areas, where it could avoid drying out. Male Pacific treefrogs make repeated, high-pitched calls to attract females, especially during breeding season.",
  },
  {
    id: "wood-frog",
    category: "frogs",
    page: 2,
    commonName: "Wood Frog",
    scientificName: "Lithobates sylvaticus",
    date: "5/18/2026",
    time: "6:19 PM EST",
    photo: woodFrogPhoto,
    caption: "I saw a wood frog too near my river. Maybe I would like to set up a pond someday to have them in my yard too.",
    location: "Pittsburgh, PA",
    map: MAP_DEFAULT,
    quantity: "1",
    temperature: "72°F",
    habitat: "River",
    weather: "Sunny",
    observations:
      "It was sitting among damp leaves near a wooded area. It had smooth, brownish skin with darker patches and a noticeable dark mask extending from its eyes toward its front legs. Its belly was lighter in color, and its body was compact with strong hind legs. It blended in well with the fallen leaves and forest floor.",
    behavior:
      "It seemed to prefer staying in shaded, moist areas. When disturbed, it quickly jumped away and disappeared beneath nearby leaves.",
  },
  {
    id: "american-robin",
    category: "birds",
    page: 1,
    commonName: "American Robin",
    scientificName: "Turdus migratorius",
    date: "2/12/2026",
    time: "2:58 PM EST",
    photo: americanRobinPhoto,
    caption: "This robin was outside of my Mom’s place eating a worm. So cool!",
    location: "Philadelphia, PA",
    map: MAP_PHILADELPHIA,
    quantity: "1",
    temperature: "68°F",
    habitat: "Grassland",
    weather: "Sunny",
    observations:
      "It was hopping across a grassy area near a tree. It had a reddish-orange breast, a dark grayish-brown back, and a yellow bill. Its belly was lighter in color, with small dark markings near the throat. I noticed it frequently tilting its head while looking down at the grass.",
    behavior:
      "It tilted its head toward the ground before pulling a small worm from the soil. It also flew to nearby branches and made several short, melodic calls. The robin seemed alert to its surroundings and frequently paused to watch for movement.",
  },
  {
    id: "house-finch",
    category: "birds",
    page: 2,
    commonName: "House Finch",
    scientificName: "Haemorhous mexicanus",
    date: "5/2/2026",
    time: "5:25 PM EST",
    photo: houseFinchPhoto,
    photoCrop: { width: '100%', height: '200.84%', left: '0.15%', top: '-42.03%' },
    caption: "This bird was on my trees and seemed to be looking for some food I think.",
    location: "Pittsburgh, PA",
    map: MAP_DEFAULT,
    quantity: "1",
    temperature: "60°F",
    habitat: "Woodland",
    weather: "Sunny",
    observations:
      "It was perched on a tree branch near a group of bushes. It had a small, rounded body with brown streaks along its back and wings. Its head and upper chest had reddish-pink coloring, while its belly was lighter with brown streaks. It had a short, thick beak suited for eating seeds.",
    behavior:
      "It was hopping between branches and occasionally flying down to search for food. It appeared to be feeding on small seeds and frequently looked around its surroundings between bites. I also noticed it making repeated chirping and warbling sounds while perched. It seemed comfortable around other nearby birds and was relatively unbothered by activity in the area.",
  },
  {
    id: "blanket-flower",
    category: "flowers",
    page: 1,
    commonName: "Blanket Flower",
    scientificName: "Gaillardia",
    date: "8/24/2026",
    time: "12:24 PM EST",
    photo: blanketFlowerPhoto,
    caption: "A field of blanket flowers were blooming in my garden. I’m so happy; They look so beautiful.",
    location: "Pittsburgh, PA",
    map: MAP_DEFAULT,
    quantity: "N/A",
    temperature: "51°F",
    habitat: "Garden",
    weather: "Cloudy",
    observations:
      "A blanket flower growing in a sunny area of the garden. It had bright red petals with yellow edges surrounding a round, dark reddish-brown center. Its petals were slightly spread outward, creating a colorful, daisy-like appearance. The plant had green, narrow leaves and several flowers blooming along its stems.",
    behavior:
      "It was attracting bees and butterflies that landed on its center to collect nectar and pollen. It remained open in the sunlight and appeared to thrive in the warm, dry soil. Its bright colors helped attract pollinators, which transfer pollen between flowers and support reproduction.",
  },
  {
    id: "new-england-aster",
    category: "flowers",
    page: 2,
    commonName: "New England Aster",
    scientificName: "Symphyotrichum novae-angliae",
    date: "1/14/2026",
    time: "2:43 PM EST",
    photo: newEnglandAsterPhoto,
    caption: "",
    location: "Pittsburgh, PA",
    map: MAP_DEFAULT,
    quantity: "N/A",
    temperature: "83°F",
    habitat: "Garden",
    weather: "Sunny",
    observations:
      "It was growing among other flowering plants in a sunny garden area. It had clusters of small, purple-pink flowers with bright yellow centers. Its petals were narrow and arranged in a daisy-like pattern around the center. The plant had thin green stems with narrow leaves growing along its length. I noticed several flowers blooming together, making the plant stand out.",
    behavior:
      "I saw bees and butterflies visiting the New England aster to collect nectar and pollen. The flowers remained open in the sunlight, attracting different pollinators throughout the day. I noticed insects moving from one flower to another, helping transfer pollen. The plant typically blooms in late summer and fall, providing an important food source for pollinators preparing for colder weather.",
  },
  {
    id: "fire-moss",
    category: "moss",
    page: 1,
    commonName: "Fire Moss",
    scientificName: "Ceratodon purpureus",
    date: "2/2/2026",
    time: "12:54 PM EST",
    photo: fireMossPhoto,
    caption: "This fire moss was growing near my house, but there wasn’t a fire recently so I wonder where it’s from.",
    location: "Pittsburgh, PA",
    map: MAP_DEFAULT,
    quantity: "N/A",
    temperature: "66°F",
    habitat: "Field",
    weather: "Sunny",
    observations:
      "It was growing in a small, dense patch across damp soil and a nearby rock. It had bright green, soft-looking stems with tiny leaves clustered closely together. Some areas appeared reddish or orange-brown, especially near the tips. The moss grew close to the ground and formed a thick carpet-like covering over the surface.",
    behavior:
      "It appeared to spread across the surface in small clusters rather than growing upward like larger plants. Moss absorbs water directly through its surface and relies on moisture to carry out reproduction. I noticed it growing in patches where it could receive sunlight and retain some moisture.",
  },
  {
    id: "gray-reindeer-lichen",
    category: "moss",
    page: 2,
    commonName: "Gray Reindeer Lichen",
    scientificName: "Cladonia rangiferina",
    date: "11/9/2025",
    time: "2:12 PM EST",
    photo: grayReindeerLichenPhoto,
    caption: "Wow, this type of lichen is so cool up close! I’m glad I spotted it when I was walking.",
    location: "Minneapolis, MN",
    map: MAP_MINNEAPOLIS,
    quantity: "N/A",
    temperature: "39°F",
    habitat: "Pine forest",
    weather: "Sunny",
    observations:
      "It growing across a patch of soil near rocks and other low-growing vegetation. It had a pale grayish-green color with a bushy, branching structure that looked almost like tiny coral. Its branches were thin, delicate, and covered in a soft-looking texture. It formed a dense cluster close to the ground and stood out against the darker soil.",
    behavior:
      "It was growing slowly across the ground, spreading outward into new branching clusters. It appeared to thrive in open areas with plenty of sunlight and well-drained soil. Unlike typical plants, it does not have roots and absorbs water and nutrients directly from its surroundings. It can survive dry conditions by becoming dormant and becoming active again when moisture returns.",
  },
];

/* ---------- logs you add ----------
 * Logs from "Create new log" are kept in this browser (entryStore.ts) and
 * added to LOGS, so the binder, garden, sidebar, profile and map include them. */

const STORAGE_KEY = 'yourEco.addedLogs';
/** Changes you've made to sample logs (by id), and sample logs you've deleted. */
const EDITS_KEY = 'yourEco.logEdits';
const DELETED_KEY = 'yourEco.deletedLogs';
const sampleEdits: Record<string, Partial<LogEntry>> = (() => {
  try {
    return JSON.parse(localStorage.getItem(EDITS_KEY) ?? '{}');
  } catch {
    return {};
  }
})();
const deletedSamples = new Set(loadSaved<string>(DELETED_KEY));
for (let i = LOGS.length - 1; i >= 0; i--) {
  const log = LOGS[i];
  if (deletedSamples.has(log.id)) LOGS.splice(i, 1);
  else if (sampleEdits[log.id]) Object.assign(log, sampleEdits[log.id]);
}

/** How many sample logs there are (minus any you deleted); anything after
 *  them in LOGS was added by you. */
export let SAMPLE_LOG_COUNT = LOGS.length;
LOGS.push(...loadSaved<LogEntry>(STORAGE_KEY));

/** Logs you've added (oldest first). */
export const addedLogs = () => LOGS.slice(SAMPLE_LOG_COUNT);

/** Save a new log and tell everything showing logs to update. */
export function addLog(log: LogEntry) {
  LOGS.push(log);
  save(STORAGE_KEY, addedLogs());
  entriesChanged();
}

/** Change a log's fields (the page you're on) and save it. */
export function updateLog(id: string, patch: Partial<LogEntry>) {
  const i = LOGS.findIndex((l) => l.id === id);
  if (i < 0) return;
  Object.assign(LOGS[i], patch);
  if (i < SAMPLE_LOG_COUNT) {
    sampleEdits[id] = { ...sampleEdits[id], ...patch };
    try {
      localStorage.setItem(EDITS_KEY, JSON.stringify(sampleEdits));
    } catch {
      /* kept until reload */
    }
  } else {
    save(STORAGE_KEY, addedLogs());
  }
  entriesChanged();
}

/** Remove a log everywhere (binder, garden, sidebar, profile, map). */
export function deleteLog(id: string) {
  const i = LOGS.findIndex((l) => l.id === id);
  if (i < 0) return;
  LOGS.splice(i, 1);
  if (i < SAMPLE_LOG_COUNT) {
    SAMPLE_LOG_COUNT--;
    deletedSamples.add(id);
    save(DELETED_KEY, [...deletedSamples]);
  } else {
    save(STORAGE_KEY, addedLogs());
  }
  entriesChanged();
}

export const logsByCategory = (id: CategoryId) =>
  LOGS.filter((log) => log.category === id && !log.custom).sort((a, b) => a.page - b.page);

/** The number printed on a log's page: its place in its folder, counting from
 *  the front (so a log you add in front of page 1 reads 1, not 0). */
export function pageNumber(log: LogEntry): number {
  const i = logsByCategory(log.category).indexOf(log);
  return i >= 0 ? i + 1 : 1;
}
