// Research quests: each has 3 to 6 steps. Step kinds: scan (catalogue a specimen), q (a generated skill question), lab (run an experiment until a goal is met),
// pick (a judgement with more than one defensible answer: "best" and "ok" both count, with different feedback). `reward` can unlock an instrument or a vehicle.
// Everything here is waiting for review: src/content/baseline.js lists what a reviewer has approved (nothing yet).
import { QUESTS_B } from "./quests-b.js";
import { S, Qs, L, D, quest } from "./quest-kit.js";

const A = [
  quest("station-first-day", "station", "First day in the field", "method", 1, "Dr Imara, the station lead, hands you a notebook and a hand lens. Learn how this team investigates: look closely, ask a question, test one thing at a time.", [
    S("meadow-grass", "Scan the meadow grass outside the station door."),
    Qs("method-fair", "Dr Imara asks you to plan a fair test before you touch any equipment."),
    D("The team wants to know whether the meadow grows faster in the morning sun or in shade. What is your first move?", [["Measure the same patch of grass at the same times for several days in each place", "best", "Repeated measurements in the same way make the comparison fair and reliable."], ["Compare one sunny patch and one shady patch once, today", "ok", "A fair start, but one day cannot show how fast it grows: repeat it over several days."], ["Decide the sunny patch must be faster and stop there", "no", "A hunch is a hypothesis. It needs a test."]], "A test should change one thing and measure another."),
    Qs("method-mean", "Dr Imara hands you five timings for the same experiment.")]),
  quest("station-timing", "station", "The timing problem", "force", 2, "The station clock is broken, so the team times swings with a pendulum. Find a length that beats one second per swing and judge how trustworthy the result is.", [
    Qs("force-pend", "Before you build one, predict how a pendulum behaves."),
    L("pendulum", "T2", "Build a pendulum that takes 2 seconds for one swing."),
    Qs("method-error", "You timed one swing by hand. How would you improve the measurement?"),
    D("Your friend says a heavier weight will make the swing faster, so the clock will be better with a big weight. What do you do?", [["Test it: change only the mass, keep the length and angle the same, and compare", "best", "A fair test settles it, and the data will show that mass does not change the period."], ["Take their word for it because heavy things fall faster", "no", "Heavier does not mean faster: gravity pulls harder but the weight is harder to accelerate too."], ["Compare two different pendulums that differ in both mass and length", "no", "Two changes at once cannot show which one mattered."]], "Which variable do you want to test?")], { instrument: "forcemeter" }),
  quest("station-weather-log", "station", "Reading the station log", "earth", 1, "The station has a handwritten log of cloud, wind and rain. Learn the language of weather before you try to forecast it.", [
    S("cirrus", "Scan the high cloud above the mast."),
    Qs("earth-water", "The log says: heavy dew this morning. Where did that water come from?"),
    Qs("earth-wind", "A weather vane points west. Which way is the wind coming from?"),
    D("Today's log entry says light wind, high wispy cloud, falling pressure. How do you report it to the team?", [["Weather may change soon: the pressure is falling and high cloud can arrive before a front", "best", "Falling pressure and high wispy cloud are classic early signs."], ["Fine weather all day: the wind is light", "no", "Light wind alone does not tell you much; the pressure trend matters."], ["Say you cannot say anything without more data and ask for readings every hour", "ok", "Cautious and scientific: more frequent readings would give a better forecast."]], "What signs came before the change?")]),
  quest("station-greenhouse", "station", "The greenhouse trial", "life", 2, "The new greenhouse has bean seedlings under different light. Work out what limits their growth.", [
    S("seedhead", "Scan a seed head in the greenhouse garden."),
    S("pollinator", "A pollinator has found the flowers. Scan it."),
    Qs("life-photo", "The seedlings' growth is poor: which factor is limiting?"),
    Qs("life-classify", "A student asks what group the pollinator belongs to.")]),
  quest("lagoon-first-dive", "lagoon", "First look at the reef", "life", 1, "Snorkel along the jetty and catalogue what lives in the shallows.", [
    S("coral", "Scan the nearest coral head."),
    S("reeffish", "Scan a reef fish."),
    Qs("life-classify", "Decide which group each animal belongs to."),
    D("You find a coral colony with white patches. What do you note down first?", [["Describe where the patches are, how big they are and take a measurement of the water temperature", "best", "Observe and measure before you explain."], ["Write that the reef is dying", "no", "That jumps to a conclusion without evidence."], ["Take a photo and move on", "ok", "A record helps, but numbers would be better for comparing later."]], "What can you measure right now?")]),
  quest("lagoon-bleaching", "lagoon", "Why is the reef bleaching?", "life", 2, "White patches are spreading on the reef. Test the main hypotheses: is it the heat, or something in the water?", [
    S("coral", "Look closely at a bleached coral."),
    D("Which hypothesis will you test first?", [["The water is too warm: corals lose their algae when stressed by heat", "best", "Temperature is easy to measure and well linked to bleaching."], ["The water has become too acidic", "ok", "Also plausible: measure the pH and compare it to a healthy reef."], ["The fish ate the colour", "no", "There is no mechanism for that, and fish are not the likeliest cause."]], "A good hypothesis can be tested by a measurement."),
    L("ph", "neutral", "A lab sample of reef water is acidic. Use the indicator bench (virtual only) to see how neutralising it changes the pH."),
    Qs("mat-ph", "Read the pH of the water samples you have taken."),
    Qs("method-fair", "Plan a fair test for your hypothesis.")]),
  quest("lagoon-clam-filter", "lagoon", "The clam filter", "matter", 2, "Giant clams filter the lagoon. Compare how separating methods clean water.", [
    S("clam", "Scan the giant clam."),
    Qs("mat-separate", "Match a separating method to each mixture the clam handles."),
    Qs("mat-conserve", "Measure what is left when sea water is evaporated."),
    D("How would you check whether the lagoon is getting cloudier over several weeks?", [["Lower a white disc on a rope and note the depth where it disappears, at the same time each day", "best", "A simple, repeatable measurement gives comparable data."], ["Just look at it and decide how cloudy it seems", "no", "Judgements by eye vary from person to person."], ["Collect a bottle of water each week and compare them side by side", "ok", "Also works, if the bottles and light are the same each time."]], "Which method would give a number?")]),
  quest("lagoon-seagrass", "lagoon", "Seagrass nursery", "life", 1, "The seagrass meadow is a nursery for young fish. Learn who eats what.", [
    S("seagrass", "Scan the seagrass."),
    Qs("life-chain", "Place the animals in a food chain."),
    Qs("life-photo", "Seagrass needs light: what limits it in murky water?"),
    D("A storm has covered the seagrass with sediment. What is the best way to find out whether the nursery has been harmed?", [["Count the young fish in the same area before and after", "best", "A before and after comparison gives evidence."], ["Assume the nursery is destroyed", "no", "You have no evidence yet."], ["Ask the harbour fishers how many they usually catch", "ok", "Local knowledge is useful evidence, though less precise than a count."]], "Evidence beats assumption.")]),
  quest("lagoon-star-count", "lagoon", "Counting sea stars", "life", 3, "A colony of sea stars is growing. Predict how many there will be and what happens to the animals they eat.", [
    S("seastar", "Scan a sea star."),
    Qs("life-pop", "The colony grows at a steady percentage each year. Predict it."),
    Qs("life-web", "What happens to the animals that sea stars eat?"),
    D("The team could count every sea star, or count one small square and scale up. What do you choose?", [["Count several randomly placed squares and use the mean to estimate", "best", "Random sampling with repeats gives an estimate and a sense of the spread."], ["Count every single one", "ok", "Accurate but slow; fine for a small colony."], ["Count one square near the jetty", "no", "One square next to the jetty may not represent the reef."]], "Sampling needs more than one square.")]),
  quest("lagoon-heat-wave", "lagoon", "Why the sea warms slowly", "matter", 3, "Sand heats up fast in the sun but the sea barely changes. Find out why with a heating experiment.", [
    L("heating", "plateau", "Heat water at a steady power and watch where the temperature stops rising."),
    Qs("mat-heat", "Work out how much energy 200 g of water needs for a 10 degree rise."),
    Qs("mat-state", "What state is water at the temperatures in the lagoon?"),
    D("Which explanation best fits the data: water needs a lot of energy to warm up?", [["Water has a high specific heat, so it takes a lot of energy to raise its temperature", "best", "That is the cause: 4.2 J per gram per degree."], ["The sea is just bigger than the sand", "ok", "Size matters too, but the same mass of water still warms more slowly than sand."], ["Water cannot absorb heat", "no", "It absorbs plenty, which is why it is so slow to warm."]], "Compare the same mass of water and sand.")]),
  quest("lagoon-reef-survey", "lagoon", "The survey", "method", 2, "Your reef survey has five readings for each site. What do they say, and how far can you trust them?", [
    S("reeffish", "Scan a fish to log the site."),
    Qs("method-mean", "Find the mean temperature reading."),
    Qs("method-range", "Find the spread of the readings."),
    D("One of the five readings is far higher than the others. What do you do?", [["Check whether it was a mistake, then repeat the reading", "best", "Never delete a result without checking: it could be a real event."], ["Delete it because it spoils the mean", "no", "Removing data to get a tidier answer is not honest."], ["Report all five readings and the mean, and flag the odd one", "ok", "Transparent: let others see it."]], "What would a careful scientist do?")]),
  quest("forest-canopy", "forest", "Up to the canopy", "life", 1, "Climb to the platform. The canopy is a different world from the forest floor.", [
    S("buttress", "Scan a buttress-root tree."),
    S("orchid", "Scan an orchid growing on a branch."),
    Qs("life-classify", "Classify the plants and animals you pass."),
    Qs("life-chain", "Build a short food chain from the canopy.")]),
  quest("forest-frog", "forest", "Frog chorus", "life", 1, "At dusk the frogs call. Survey them to see how healthy the stream is.", [
    S("treefrog", "Scan a tree frog."),
    Qs("life-classify", "Decide which group a frog belongs to."),
    Qs("method-mean", "Average the night's frog counts."),
    D("Fewer frogs than last year. What does that tell you?", [["Something may be wrong, but one year is not enough: keep counting and check the water", "best", "A single count does not prove a trend."], ["The forest is definitely polluted", "no", "That is a conclusion without enough evidence."], ["Nothing: frog numbers change at random", "no", "Natural variation exists, but it needs to be checked, not assumed."]], "How many years of data do you have?")]),
  quest("forest-ants", "forest", "The ant highway", "life", 1, "A column of ants is carrying leaf pieces along a branch. Measure how fast they travel.", [
    S("ants", "Scan the ants."),
    Qs("force-speed", "Work out how fast the ants walk."),
    Qs("life-chain", "Where do the ants sit in the food chain?"),
    D("How would you measure the ants' speed accurately?", [["Time how long an ant takes to cover a measured distance, and repeat with several ants", "best", "Speed is distance divided by time; repeats give a mean."], ["Watch for a while and guess", "no", "Guessing is not measuring."], ["Time one ant over a long distance", "ok", "A longer distance reduces timing error, but one ant is one sample."]], "Speed needs two measurements.")]),
  quest("forest-fern", "forest", "Ferns in the shade", "life", 2, "Ferns thrive in the shade. How do they make food with so little light?", [
    S("treefern", "Scan the tree fern."),
    Qs("life-photo", "Is light or something else limiting growth?"),
    Qs("method-graph", "Decide what a table of growth data tells you."),
    D("You want to test if ferns grow better in more light. What is your best plan?", [["Grow several ferns under different light levels, same water and soil, and measure the same way", "best", "One variable, controls and repeats."], ["Move one fern to a sunny spot and see", "no", "One sample and no comparison."], ["Compare ferns from different parts of the forest", "ok", "A start, but many things differ, so it is not a fair test."]], "What stays the same?")]),
  quest("forest-rain", "forest", "Rain under the leaves", "earth", 1, "Rain takes time to reach the forest floor. Follow the water cycle through the canopy.", [
    Qs("earth-water", "Name the stage when water leaves the leaves as vapour."),
    Qs("earth-wind", "Which way does the wind blow the rain?"),
    D("You put out rain gauges at three heights. Why?", [["To see how much the canopy intercepts before the rain reaches the ground", "best", "Comparing heights shows where the water goes."], ["Because three gauges look better than one", "no", "The aim is a comparison, not appearance."], ["To check the gauges disagree", "no", "Gauges should agree under the same conditions; you want a difference due to height."]], "Compare, do not copy.")]),
  quest("forest-web", "forest", "Who eats whom?", "life", 2, "A beetle outbreak is munching the leaves. Predict how the web will respond.", [
    Qs("life-web", "Predict the effect of a fall in the number of predators."),
    Qs("life-chain", "Place the beetle in a food chain."),
    Qs("life-pop", "The beetle population doubles every year: how many after three years?"),
    D("Should the team remove the beetles by hand?", [["Not yet: first count and observe whether predators respond", "best", "Interfering can cause unexpected changes: gather evidence first."], ["Yes, remove all of them straight away", "no", "Removing a whole species can upset the web."], ["Remove some beetles from one patch only and compare with an untouched patch", "ok", "A controlled trial: good, if it is done carefully."]], "What might go wrong if you act too quickly?")]),
  quest("harbour-barometer", "harbour", "The tide timetable", "space", 2, "The harbour master needs tide times. Work out how the Moon controls them, and earn the station barometer.", [
    S("barnacles", "Scan the barnacles at the waterline."),
    Qs("space-moon", "Which phase of the Moon is it on the day in the table?"),
    Qs("space-tide", "When are the tides biggest?"),
    D("The harbour master wants a rule of thumb for the boats. What do you tell her?", [["Biggest tides at New and Full Moon, smallest at the quarters; check the tide tables for exact times", "best", "A rule plus a pointer to real data."], ["The tide always peaks at noon", "no", "Tide times shift by about 50 minutes each day."], ["I do not know: ask the tide tables", "ok", "Honest, though a rule of thumb helps boats plan."]], "What decides the size of the tide?")], { instrument: "barometer" }),
  quest("harbour-kayak", "harbour", "Paddle plan", "force", 1, "The kayak is the quickest way to the reef lagoon. Plan the trip and earn the kayak.", [
    Qs("force-speed", "How long does it take to paddle the harbour mouth?"),
    Qs("force-graph", "Read a distance-time graph of last week's trip."),
    D("The tide is running against you. What do you do?", [["Wait for the tide to turn, or plan the trip for slack water", "best", "Working with the tide saves energy and time."], ["Paddle harder", "ok", "It works, but tires you, and it is slower."], ["Cancel the trip altogether", "no", "A planned alternative is better."]], "Speed, distance and time."),
    Qs("force-speed", "Check your calculation with a different set of numbers.")], { vehicle: "kayak" }),
  quest("harbour-rust", "harbour", "Rust on the pier", "matter", 2, "The pier chain is rusting. Design a fair test of what makes iron rust faster.", [
    S("rust", "Scan the rusty chain."),
    Qs("method-fair", "Which variables must you keep the same?"),
    D("You have iron nails in four jars: dry air, tap water, salt water and oil-covered water. What do you predict?", [["Salt water rusts fastest: salt helps the reaction, and water and oxygen are needed", "best", "A reasoned prediction based on what rust needs."], ["Dry air rusts fastest", "no", "No water, no rust."], ["All rust at the same rate", "no", "The conditions differ, so the rates should differ."]], "What does rusting need?"),
    Qs("method-error", "Which part of this test is least reliable?")]),
  quest("harbour-gulls", "harbour", "Why gulls glide", "force", 2, "Gulls hang motionless in the wind. Investigate the forces on a gliding bird.", [
    S("gull", "Scan a gliding gull."),
    Qs("force-fall", "Why do feathers fall slowly in air but not on the Moon?"),
    Qs("force-net", "What is the net force on a gull gliding at a steady speed?"),
    D("How could you test how wing shape affects lift without harming a bird?", [["Make paper wings of different shapes and compare how far they glide", "best", "A safe model: change only the shape."], ["Catch a gull and measure it", "no", "Never harm animals for an experiment."], ["Watch gulls and record how they use their wings", "ok", "Observation is a valid and gentle method."]], "A model can stand in for the real thing.")]),
  quest("harbour-rockpool", "harbour", "The rock pool", "life", 1, "A rock pool at low tide is a small ecosystem. Find out who lives there.", [
    S("rockcrab", "Scan the rock-pool crab."),
    S("kelp", "Scan the kelp."),
    Qs("life-classify", "Which group does a crab belong to?"),
    Qs("life-chain", "Build a food chain for the pool.")]),
  quest("harbour-float", "harbour", "Float or sink?", "matter", 2, "A small boat is carrying odd cargo. Which items will float, and which sink?", [
    Qs("mat-float", "Which sinks in fresh water?"),
    L("density", "float", "Test materials in the density tank and find one that floats in fresh water."),
    Qs("mat-density", "Work out the density of a cargo sample."),
    D("A ship made of steel floats. Is that a contradiction?", [["No: the whole ship, with its air-filled hull, is less dense than water", "best", "The overall density counts, not the material alone."], ["Yes: steel always sinks", "no", "Hollow shapes change the overall density."], ["It only floats because it is moving", "no", "A ship floats when still."]], "Think of the whole ship, not the steel.")]),
  quest("bench-multimeter", "bench", "Bench induction", "matter", 1, "Welcome to the open-air bench. Learn the safety rules, sort some materials and earn the multimeter.", [
    S("saltcrystal", "Scan the salt crystals on the bench."),
    Qs("mat-state", "Say which state each sample is in."),
    Qs("mat-separate", "Which method would separate the mixture on the tray?"),
    D("A bottle on the bench is labelled with a hazard sign. What do you do?", [["Do not touch it: ask an adult, and keep hazardous chemistry virtual", "best", "Safety first: leave it and ask."], ["Open it to see what it is", "no", "Never open unlabelled or hazardous containers."], ["Smell it", "no", "Never smell unknown chemicals."]], "Safety rule number one.")], { instrument: "multimeter" }),
  quest("bench-series", "bench", "A loop of resistors", "energy", 2, "The bench lights are wired in a single loop. Work out the current in a series circuit.", [
    Qs("en-wiring", "Predict what happens when a bulb is removed."),
    L("circuit", "I2", "Wire the circuit so the battery supplies exactly 2 A."),
    Qs("en-ohm", "Work out a voltage from a current and a resistance."),
    Qs("en-series", "Add the resistances in series.")]),
  quest("bench-parallel", "bench", "Branches", "energy", 3, "The workshop lamps are wired on separate branches. What does that do to the total resistance?", [
    Qs("en-wiring", "Why do the other lamps stay lit?"),
    L("circuit", "parless", "Find a parallel arrangement with less than 2 ohms total."),
    Qs("en-par", "Calculate the total resistance of two parallel resistors."),
    Qs("en-power", "Find the power each lamp uses.")]),
  quest("bench-salt", "bench", "Salt from the sea", "matter", 2, "The bench makes salt by evaporating sea water. Track the mass at each stage.", [
    S("saltcrystal", "Scan the crystals from the tray."),
    Qs("mat-conserve", "How much salt will you get from a sample?"),
    Qs("mat-separate", "Why does evaporation leave the salt behind?"),
    D("The tray looks dry but weighs more than the empty tray plus salt. Why might that be?", [["Some water is still trapped in the crystals: heat gently and reweigh until the mass stops falling", "best", "Reweighing until the mass is constant is the standard check."], ["The scales must be wrong", "ok", "Possible, but check the simpler explanation first."], ["Mass is created when salt forms", "no", "Mass is conserved: it cannot appear from nothing."]], "What else could still be in the tray?")]),
  quest("bench-ph", "bench", "The indicator bench", "matter", 2, "A virtual acid has been spilled. Neutralise it with an alkali and read the indicator at each step.", [
    L("ph", "neutral", "Add alkali until the mixture is neutral."),
    Qs("mat-ph", "Say what the indicator colours mean."),
    D("In a real lab how would you handle an acid spill?", [["Tell an adult at once, keep others away and follow the lab's spill procedure", "best", "Safety procedure comes first."], ["Wipe it up with your hands", "no", "Never touch an acid spill."], ["Add a strong alkali to neutralise it quickly", "no", "A strong alkali can make the problem worse and release heat."]], "Safety rules apply to everyone."),
    Qs("method-error", "What could be wrong with using an indicator colour to judge pH?")]),
  quest("bench-heat", "bench", "The heating curve", "matter", 3, "Heat a sample at a steady power and see why melting and boiling flatten the curve.", [
    L("heating", "plateau", "Find a time when the water is part-way through melting."),
    L("heating", "boil", "Find a time when the water is boiling at 100 degrees."),
    Qs("mat-heat", "Calculate the energy needed for the liquid stage."),
    Qs("mat-state", "Name the state at each stage of the curve.")]),
  quest("bench-density", "bench", "The mystery block", "matter", 2, "A block of unknown material is on the bench. Use mass and volume to find out what it is.", [
    S("quartz", "Scan the clear crystal for comparison."),
    Qs("mat-density", "Work out the density of the block."),
    L("density", "sinkfloat", "Find a block that floats in syrup but sinks in cooking oil."),
    D("Two students disagree about what the block is made of. How do you settle it?", [["Measure its density and compare with a table of known values", "best", "Density is a property of the material."], ["Trust the louder student", "no", "Evidence matters, not volume."], ["Compare how it looks", "ok", "Looks are a clue but many materials look alike."]], "A property you can measure.")]),
];
export const QUESTS = [...A, ...QUESTS_B];
export const questById = (id) => QUESTS.find((q) => q.id === id);
export const questsOf = (place) => QUESTS.filter((q) => q.place === place);
