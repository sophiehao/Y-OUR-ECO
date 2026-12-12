/**
 * Written example Memories and Reflections (sample only), so the garden has
 * one entry per plant: 45 memories and 50 reflections with the two in
 * entries.ts, dated so every month from Sep 2025 to Dec 2026 has reflections. Reflections are short thoughts on conservation in your own
 * yard or area. Replace with real entries once they are stored.
 */
import americanRobin from '../assets/photos/american-robin.png';
import blackEyedSusan from '../assets/photos/black-eyed-susan.png';
import blueOrchardMasonBee from '../assets/photos/blue-orchard-mason-bee.png';
import fireMoss from '../assets/photos/fire-moss.png';
import houseFinch from '../assets/photos/house-finch.png';
import littleGrayFirefly from '../assets/photos/little-gray-firefly.png';
import newEnglandAster from '../assets/photos/new-england-aster.png';
import paintedLady from '../assets/photos/painted-lady.png';
import purpleConeflower from '../assets/photos/purple-coneflower.png';
import snowyTreeCricket from '../assets/photos/snowy-tree-cricket.png';
import squashBee from '../assets/photos/squash-bee.png';
import woodFrog from '../assets/photos/wood-frog.png';
import type { MemoryEntry, ReflectionEntry } from './entries';

/** Some entries carry a photo (reusing the species photos from the logs). */
type Row = [prompt: string, date: string, time: string, body: string, photo?: string];

const slug = (prefix: string, i: number) => `${prefix}-${String(i + 1).padStart(2, '0')}`;

const MEMORY_ROWS: Row[] = [
  ['What sound outside made you stop and listen today?', '12/7/2026', '4:48 PM EST', 'A pair of crows arguing on the telephone wire, loud enough to hear through the window. I went out on the porch just to watch them. They flew off together, so maybe it wasn’t an argument after all.'],
  ['What did the first snow make you think of?', '12/2/2026', '7:05 AM EST', 'The whole street went quiet. It made me think of walking to the bus stop with my brother, both of us trying to step only in each other’s footprints.'],
  ['Did a smell outside remind you of someone?', '11/28/2026', '3:30 PM EST', 'Wet leaves and woodsmoke. My grandfather raked every Saturday in November and burned the piles at the edge of his garden. I can still see his orange hat.'],
  ['What did you notice on your walk today?', '11/21/2026', '9:12 AM EST', 'Frost on every single blade of grass in the park, and a robin that clearly hadn’t left for the winter yet.', americanRobin],
  ['When was the last time you watched the sky?', '11/14/2026', '6:40 PM EST', ''],
  ['What made you smile outside today?', '11/6/2026', '12:20 PM EST', 'A squirrel trying to carry a whole slice of pizza crust up the oak tree. It took three tries.'],
  ['What did tonight remind you of?', '10/31/2026', '8:55 PM EST', 'Walking home under a full moon with my friends after trick-or-treating, the leaves crunching so loudly we kept laughing about it.'],
  ['What color stood out to you today?', '10/24/2026', '2:15 PM EST', 'The sugar maple on the corner turned completely red overnight. It looked lit from inside.'],
  ['Who would you have liked to share today’s walk with?', '10/17/2026', '5:02 PM EST', 'My mom. She would have known the name of every mushroom on that trail, and she would have made me stop at every one of them.'],
  ['What did you see today that reminded you of home?', '10/9/2026', '7:30 AM EST', 'Fog sitting low over the soccer field, just like the river valley where I grew up. For a minute I forgot where I was.'],
  ['When did you last feel small in nature?', '10/2/2026', '9:45 PM EST', 'Lying on the hood of the car at the lake, counting satellites. There were more stars than I remembered existing.'],
  ['What did the rain bring out today?', '9/25/2026', '4:10 PM EST', 'Worms all over the sidewalk and the smell of hot pavement cooling down. I moved about a dozen worms back into the grass.'],
  ['What did you hear before you fell asleep?', '9/18/2026', '11:05 PM EST', 'Crickets and one very persistent katydid right under the bedroom window.', snowyTreeCricket],
  ['When was the last time you stepped outside barefoot?', '9/11/2026', '6:25 PM EST', ''],
  ['What did today’s sunset remind you of?', '9/3/2026', '7:48 PM EST', 'Peach and lavender, the exact colors of the bridesmaid dresses at my sister’s wedding. I sent her a photo.'],
  ['What did you find on the ground today?', '8/27/2026', '10:30 AM EST', 'A blue jay feather by the mailbox, perfectly striped. It’s on my desk now next to the pinecone from last spring.'],
  ['Did tonight remind you of someone or a memory you miss?', '8/20/2026', '9:20 PM EST', 'Fireflies over the back fence. My dad used to call them the neighborhood’s Christmas lights in July.', littleGrayFirefly],
  ['What did you notice about the light today?', '8/12/2026', '5:55 PM EST', 'Golden hour came earlier than last week. The shadows of the fence slats stretched all the way across the lawn.'],
  ['What did the garden smell like this morning?', '8/5/2026', '6:45 AM EST', 'Tomato leaves and wet basil. It reminded me of my aunt’s kitchen window in August.'],
  ['What creature surprised you today?', '7/29/2026', '1:15 PM EST', 'A tiny toad hiding in the watering can. We both jumped.'],
  ['When did you last swim somewhere wild?', '7/22/2026', '4:40 PM EST', 'The quarry pond with my cousins. The water was cold on top and colder at our feet, and dragonflies kept landing on the dock.'],
  ['What did you see today that reminded you of home?', '7/14/2026', '8:05 PM EST', 'Honeysuckle on the chain-link fence behind the grocery store. We used to pull the stems and taste the drop of nectar.'],
  ['What did the storm leave behind?', '7/7/2026', '7:30 AM EST', ''],
  ['What made you slow down today?', '6/30/2026', '3:20 PM EST', 'A mother duck crossing the bike path with nine ducklings. Everyone stopped, nobody minded.'],
  ['What did the evening feel like?', '6/23/2026', '9:10 PM EST', 'Warm and heavy, like the air was holding its breath. Lightning far away with no thunder at all.'],
  ['When did you last pick something to eat outside?', '6/16/2026', '11:40 AM EST', 'Wild strawberries along the edge of the trail, tiny and sour. My grandmother would have made jam out of a handful.'],
  ['What did you hear at dawn?', '6/8/2026', '5:30 AM EST', 'The robins start first, then the cardinals, then the traffic. I listened until the traffic won.'],
  ['What bloomed this week?', '6/1/2026', '2:05 PM EST', 'The peonies by the front steps finally opened. The ants did their job.'],
  ['What did today’s walk remind you of?', '5/24/2026', '6:15 PM EST', 'Lilac hedges on the way to my old school. I would always pull a sprig and bring it to my teacher.'],
  ['What did you see from your window today?', '5/9/2026', '10:20 AM EST', 'Two house finches building a nest in the hanging planter. I guess I’m not watering it for a while.', houseFinch],
  ['Who taught you the name of a plant?', '5/2/2026', '4:45 PM EST', 'My neighbor Mrs. Alvarez taught me “bleeding heart” when I was seven. I saw one today and said it out loud without thinking.'],
  ['What did the spring rain smell like?', '4/25/2026', '3:00 PM EST', ''],
  ['When did you last sit still outside for ten minutes?', '4/18/2026', '5:35 PM EST', 'On the bench by the creek. A heron landed about twenty feet away and didn’t notice me at all.'],
  ['What did you notice coming back this spring?', '4/10/2026', '8:25 AM EST', 'The red-winged blackbirds are back at the marsh, calling from every cattail.'],
  ['What did the morning frost look like?', '4/3/2026', '7:10 AM EST', 'Lace on the car windshield. I didn’t want to scrape it off.'],
  ['What did the first warm day feel like?', '3/19/2026', '1:50 PM EST', 'Everyone on the block came outside at once, like we had all agreed to. Kids on bikes, someone washing a car, the smell of cut grass from somewhere.'],
  ['What reminded you of a trip you took?', '3/12/2026', '4:15 PM EST', 'Moss on the north side of the old oak, as thick as the forest floor we hiked through in Oregon.', fireMoss],
  ['What did you see in the snow?', '2/26/2026', '9:30 AM EST', 'Rabbit tracks circling the shed, then a fox’s tracks following them. I hope the rabbit made it.'],
  ['What did winter sound like today?', '2/19/2026', '6:50 PM EST', 'Ice ticking on the branches in the wind, almost like wind chimes.'],
  ['What made you go outside today?', '2/6/2026', '12:35 PM EST', ''],
  ['What did the full moon remind you of?', '1/29/2026', '10:15 PM EST', 'Sledding at night with my friends, the hill lit up silver and the sled runners loud in the quiet.'],
  ['What bird did you see at the feeder?', '1/15/2026', '8:40 AM EST', 'A downy woodpecker, the first one this winter. My grandfather always kept suet out for them.'],
  ['What did you notice on the shortest day of the year?', '12/21/2025', '4:20 PM EST', 'The sun set behind the water tower before I’d even finished work. The sky stayed pink for a long time after.'],
];

const REFLECTION_ROWS: Row[] = [
  ['What did you change in your yard this season to help wildlife?', '12/15/2026', '11:00 AM EST', 'I left the seed heads on the coneflowers and black-eyed Susans instead of cutting them back. The goldfinches have been on them every morning.', purpleConeflower],
  ['How are you leaving the leaves this fall?', '11/30/2026', '2:30 PM EST', 'Raked them into the flower beds instead of bagging them. Fireflies and moths overwinter in leaf litter, so the beds will look messy until spring, and that’s fine.'],
  ['Did you notice any new visitors since last week?', '11/23/2026', '9:45 AM EST', 'A white-throated sparrow under the brush pile. It turns out the pile of branches I kept meaning to haul away is a shelter.'],
  ['What’s one thing your neighborhood could do for pollinators?', '11/16/2026', '7:20 PM EST', 'Plant natives on the medians instead of mowed grass. I’m going to bring it up at the next association meeting.'],
  ['How did the water feature do this year?', '11/8/2026', '10:10 AM EST', 'The shallow dish with stones was used by bees all summer and by robins every evening. Cheap, simple, and probably the best thing I added.'],
  ['What did you stop doing in your yard this year?', '11/1/2026', '3:45 PM EST', 'No more pesticide on the lawn. There are more clover patches now, and way more bees.'],
  ['What did you learn about a plant you grow?', '10/26/2026', '1:15 PM EST', 'Milkweed is the only plant monarch caterpillars eat. I counted eleven caterpillars on my three plants this year.'],
  ['How can your outdoor lights be kinder to night animals?', '10/19/2026', '8:30 PM EST', 'Switched the porch light to a warm bulb on a motion sensor. Fewer moths circling it all night, and the fireflies along the fence seemed brighter.'],
  ['What invasive plant did you notice nearby?', '10/12/2026', '4:00 PM EST', 'Japanese knotweed is taking over the creek bank by the park. I reported it to the township and signed up for the spring removal day.'],
  ['What would you plant differently next year?', '10/4/2026', '11:25 AM EST', 'More early bloomers. The bees were out in March and there was nothing for them until the lilacs.'],
  ['What new colors do you see in your garden compared to last week?', '9/27/2026', '10:30 AM EST', 'Purple asters and the goldenrod finally opening. Goldenrod gets blamed for allergies, but it’s a late-season feast for bees.', newEnglandAster],
  ['How did your rain barrel help this summer?', '9/20/2026', '9:05 AM EST', 'It filled up four times and watered the vegetable beds through the dry stretch in August. Less runoff into the storm drain too.'],
  ['What did the local cleanup day teach you?', '9/13/2026', '5:40 PM EST', 'We pulled more fishing line than anything else out of the pond. A heron was tangled in it last year. Small things matter.'],
  ['What wild corner are you letting grow?', '9/6/2026', '12:50 PM EST', 'The strip behind the garage. It’s full of goldenrod, fleabane and a few things I can’t name yet, and the crickets love it.'],
  ['How did the heat wave change what you saw outside?', '8/30/2026', '6:15 PM EST', 'Fewer butterflies during the day, more birds at the water dish. I started refilling it twice a day.'],
  ['What is one native plant you would recommend to a neighbor?', '8/22/2026', '2:20 PM EST', 'Wild bergamot. It’s tough, smells amazing, and the bumblebees are on it from morning to dusk.'],
  ['How did you share your garden this month?', '8/15/2026', '4:35 PM EST', 'Split my black-eyed Susans and gave clumps to three neighbors. Now there are four yards with them on our street.', blackEyedSusan],
  ['What did you notice about the fireflies this summer?', '8/8/2026', '9:50 PM EST', 'There were more in the unmowed part of the yard than the lawn. Next year I’ll mow less and keep the lights off longer.', littleGrayFirefly],
  ['Did your mowing schedule change this year?', '7/31/2026', '11:10 AM EST', 'Mowed every three weeks instead of every week. The clover and self-heal bloomed, and I saw a bumblebee nest at the edge of the lawn.'],
  ['What did you compost this month?', '7/24/2026', '8:00 AM EST', 'Kitchen scraps, coffee grounds and grass clippings. The pile is warm and full of worms, which the robins have figured out.'],
  ['What did the drought teach you about your garden?', '7/17/2026', '6:30 PM EST', 'The native plants barely noticed. The lawn and the hydrangeas needed constant water. That tells me what to plant more of.'],
  ['Who in your area is doing something good for nature?', '7/10/2026', '3:25 PM EST', 'The library put in a pollinator garden with little signs for every plant. Kids were reading them out loud when I walked by.'],
  ['How did you help a bird this season?', '7/2/2026', '10:45 AM EST', 'Put decals on the big sliding door after a sparrow hit it. No more strikes since.'],
  ['What did you notice at the creek this month?', '6/25/2026', '7:40 PM EST', 'The water is clearer since the township planted the buffer strip along the bank. I saw minnows for the first time in years.'],
  ['What small habitat did you build?', '6/18/2026', '1:05 PM EST', 'A bee hotel from bamboo and drilled wood. Mason bees moved in within a week and have been capping the tubes with mud.', blueOrchardMasonBee],
  ['What is a plant you removed and why?', '6/11/2026', '5:20 PM EST', 'The burning bush by the driveway. It’s invasive and spreads into the woods. I replaced it with a native serviceberry.'],
  ['How did the birds use your yard this spring?', '6/3/2026', '6:55 AM EST', 'Chickadees nested in the box on the maple. I kept the cat inside for the three weeks they were fledging.'],
  ['What are you noticing about the bees?', '5/27/2026', '12:15 PM EST', 'Lots of small native bees on the chives, much smaller than the honeybees. I didn’t know there were so many kinds.', squashBee],
  ['Did you plant anything for the butterflies?', '5/20/2026', '3:40 PM EST', 'Three milkweed plugs and a row of zinnias. The zinnias are for me, the milkweed is for the monarchs.', paintedLady],
  ['What did you see at the community garden?', '5/12/2026', '10:00 AM EST', 'Someone made a little sign: “No spray zone — bees at work.” Every plot around it had flowers along the edges.'],
  ['What does “messy” mean in your garden now?', '5/5/2026', '4:25 PM EST', 'Hollow stems left standing for nesting bees, leaves left in the beds, dandelions left for the first pollinators. Messy means alive.'],
  ['How did you reduce water use outside?', '4/28/2026', '9:30 AM EST', 'Mulched every bed and switched to a soaker hose on a timer. Watering now takes ten minutes, not forty.'],
  ['What changed after you added native plants?', '4/21/2026', '2:50 PM EST', 'The yard is louder. More birds, more bees, more crickets at night. It finally feels like it belongs to more than just us.'],
  ['What did you learn from a neighbor this month?', '4/13/2026', '5:10 PM EST', 'Mr. Chen showed me how he saves seeds from his native asters in paper envelopes. He gave me a packet.'],
  ['What will you leave for wildlife this winter?', '3/31/2026', '11:35 AM EST', 'The brush pile, the seed heads, the hollow stems and the water dish with a heater. Everything else can wait until spring.'],
  ['What did you notice about the frogs this spring?', '3/24/2026', '8:15 PM EST', 'The spring peepers at the retention pond are back, louder than last year. The pond has more cattails now that it isn’t being mowed to the edge.', woodFrog],
  ['How did you keep salt out of the garden this winter?', '3/5/2026', '10:55 AM EST', 'Used sand on the front walk instead of rock salt. The hostas along the path came back healthy.'],
  ['What would make your street better for wildlife?', '2/20/2026', '1:30 PM EST', 'More trees. Our block has two. I’m looking into the city’s free street tree program for spring.'],
  ['What are you planning for the garden this year?', '1/24/2026', '7:45 PM EST', 'Paging through seed catalogs and circling only natives this time. Swamp milkweed, wild bergamot, and something that blooms in early spring for the bees.'],
  ['How are the birds getting through the cold?', '1/9/2026', '8:20 AM EST', 'The heated water dish is the busiest spot in the yard. Juncos, cardinals and a pair of blue jays take turns all morning.'],
  ['What did you give back to nature this year?', '12/28/2025', '3:10 PM EST', 'Looking back, the biggest change was simply doing less: less mowing, less raking, less spraying. The yard did the rest.'],
  ['What did you learn this fall about your yard?', '12/10/2025', '11:50 AM EST', 'The brush pile I meant to haul away is where the wrens spent every cold night. It stays.'],
  ['What did you notice once the trees were bare?', '11/22/2025', '4:05 PM EST', 'Three old nests I never saw all summer, one right over the back door. The yard was busier than I knew.'],
  ['Why are you leaving the garden standing this fall?', '11/3/2025', '1:40 PM EST', 'Hollow stems for nesting bees, seed heads for the finches, leaves for the fireflies. Cleaning up can wait until it’s warm.'],
  ['What is one thing you want to change in your yard?', '10/18/2025', '10:15 AM EST', 'Replace part of the front lawn with a native bed. I measured it today: twelve feet by six. Starting small.'],
  ['What did you notice at the start of autumn?', '10/2/2025', '6:00 PM EST', 'The monarchs passing through, one or two a day, all heading the same way. I wish I had milkweed for them.'],
  ['Why did you start logging what you see outside?', '9/14/2025', '9:00 PM EST', 'I realized I didn’t know the names of the birds that wake me up every morning. I want to notice what lives here.'],
  ['What did your yard look like this summer?', '9/2/2025', '5:30 PM EST', 'Mostly lawn and a few hostas. Quiet. I want next summer to sound different.'],
];

export const EXTRA_MEMORIES: MemoryEntry[] = MEMORY_ROWS.map(([prompt, date, time, body, photo], i) => ({
  id: slug('memory', i),
  prompt,
  date,
  time,
  body,
  photo,
}));

export const EXTRA_REFLECTIONS: ReflectionEntry[] = REFLECTION_ROWS.map(([prompt, date, time, body, photo], i) => ({
  id: slug('reflection', i),
  prompt,
  date,
  time,
  body,
  photo,
}));
