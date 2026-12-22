// Part B research quests: wetland, Power Array, weather station, volcanic ridge, desert, glacier and observatory (40 quests). Same rules as quests.js: three to six steps,
// scan / skill question / experiment / judgement. Nothing here is approved yet: src/content/baseline.js lists what a reviewer has signed off (nothing yet).
import { S, Qs, L, D, quest } from "./quest-kit.js";

export const QUESTS_B = [
  // ---- Mangrove Wetland ------------------------------------------------------------------------------------------------------------------------
  quest("wetland-roots", "wetland", "Roots in the mud", "life", 2, "Mangrove roots arch out of salty mud. Work out what they do for the tree and for everything living around them.", [
    S("mangrove", "Scan a mangrove at the water's edge."),
    Qs("life-chain", "Follow who eats whom among the creatures that shelter in the roots."),
    D("The roots slow the water and trap mud. What is the best description of what this does for the wetland?", [["It builds up land and shelters young fish from the tide", "best", "Slowing the water drops sediment, which builds banks and makes calm nurseries."], ["It makes the water saltier", "no", "Roots do not add salt to the water."], ["It stops any animal from living there", "no", "The opposite: the roots are a hiding place."]], "Slow water drops what it carries."),
    Qs("life-web", "Show how a loss of mangrove would ripple through the food web.")]),
  quest("wetland-filter", "wetland", "The living filter", "matter", 2, "Reeds clean the water that drains through the wetland. Match each method of cleaning to what it can and cannot remove.", [
    S("reeds", "Scan the reed bed with the hand lens."),
    L("separation", "salt", "Collect both the salt and the water from salty water."),
    Qs("mat-separate", "Pick the method that separates this mixture."),
    D("Muddy water runs through the reeds and comes out clearer. Which part of that is filtering, and which is not?", [["The reeds catch the mud, which is filtering, but dissolved salt would still pass through", "best", "Filtering only removes undissolved solids."], ["The reeds also remove all the salt", "no", "Dissolved salt passes through a filter."], ["Nothing is filtered; the water just looks clearer", "no", "The mud really is caught."]], "Dissolved or not dissolved?")]),
  quest("wetland-heron", "wetland", "Heron on the bank", "life", 3, "A heron fishes the shallows. How many small fish can the wetland support, and what happens when there are more herons?", [
    S("heron", "Scan the heron from a distance."),
    Qs("life-web", "Name the producers and consumers in the heron's web."),
    L("foodweb", "steady", "Keep at least 20 prey and 2 predators alive after 20 seasons."),
    Qs("life-pop", "Predict the next season's population.")]),
  quest("wetland-tide", "wetland", "Between tide and land", "earth", 2, "A mudskipper hops across the mud at low tide. The tide sets the rhythm of the whole wetland.", [
    S("mudskipper", "Scan the mudskipper on the exposed mud."),
    Qs("earth-water", "Where does the water go when the tide goes out?"),
    Qs("space-tide", "Match the Moon's position to spring and neap tides."),
    D("You need to cross the mud flats safely. When do you go?", [["Just after low tide, and I plan to be back well before the tide turns", "best", "Tide tables let you plan around a safe window."], ["Whenever it is convenient, the tide is slow", "no", "Tides come in faster than you can walk over soft mud."], ["At high tide by wading", "no", "Deep water over soft mud is dangerous."]], "Plan around the tide, never against it.")]),
  quest("wetland-dragonfly", "wetland", "Counting dragonflies", "method", 3, "Is there really more insect life near the water than at the dry edge? Plan a count that you can trust.", [
    S("dragonfly", "Scan a dragonfly with the hand lens."),
    Qs("method-mean", "Find the mean of the repeated counts."),
    Qs("method-range", "Find the range of the counts and judge how consistent they are."),
    D("Your counts of 12 and 30 at the same spot differ a lot. What is your best next step?", [["Repeat the count several more times and look at the mean and the spread", "best", "More repeats show whether one count was a fluke."], ["Throw away the high one", "no", "Ignoring data you dislike is not a fair test."], ["Report only the average of those two", "ok", "A mean of two is a start but not much evidence."]], "Repeat, then look at the spread."),
    Qs("method-fair", "Plan a fair comparison between the water's edge and the dry edge.")]),
  quest("wetland-crash", "wetland", "When the prey crash", "life", 3, "A dry spell cut the number of small animals. Show what the numbers do and what the herons can do about it.", [
    L("foodweb", "crash", "Show a prey population that falls below 20 within 20 seasons."),
    S("mangrove", "Look again at the mangrove nursery."),
    Qs("life-pop", "Work out how quickly a small population can recover."),
    D("Prey are scarce and herons are hungry. Which is the most sensible conservation response?", [["Protect the wetland habitat so the prey can recover, and watch the numbers", "best", "Healthy habitat lets the prey breed back up."], ["Feed the herons so they never go hungry", "ok", "A short-term fix that does not help the prey recover."], ["Do nothing: populations never change", "no", "Populations rise and fall, and a crash can be lasting."]], "Look after the habitat first."),
    Qs("life-chain", "Trace what would be lost next if the herons left.")]),

  // ---- Power Array ------------------------------------------------------------------------------------------------------------------------------
  quest("power-sun", "power", "Panels in the sun", "energy", 2, "The array's solar panels turn sunlight into electricity. Work out how much a station needs and how to angle the panels.", [
    S("solarpanel", "Scan a solar panel."),
    Qs("en-source", "Sort renewable from non-renewable sources of energy."),
    Qs("en-power", "Work out how much energy an appliance uses in a day."),
    D("Where is the best place to put solar panels on this island?", [["Facing the Sun, with nothing shading them", "best", "Panels make most when the sunlight hits them straight on without shade."], ["In the deep shade of the forest", "no", "Shade cuts the power sharply."], ["Anywhere; the angle makes no difference", "no", "The angle and shading both matter."]], "Sunlight is the fuel.")]),
  quest("power-turbine", "power", "How a turbine turns", "force", 3, "Wind turns the blades and a gearbox trades speed for force. See how machines swap force for distance.", [
    S("turbine", "Scan the wind turbine."),
    L("machines", "lift", "Lift a 120 N load with an effort below 30 N."),
    Qs("force-lever", "Balance a lever to find the missing force."),
    Qs("force-pulley", "Find the effort needed for a pulley system.")]),
  quest("power-dam", "power", "The spillway", "energy", 3, "Water stored high up has energy. A spillway lets surplus water go safely. Why is height so important?", [
    S("spillway", "Scan the spillway."),
    Qs("en-source", "Is hydroelectric power renewable? Explain."),
    Qs("force-net", "Work out the net force on a gate holding back the water."),
    D("Heavy rain is filling the reservoir above its safe line. What should the operators do?", [["Open the spillway gates in a controlled way to release the surplus", "best", "A controlled release protects the dam and the people downstream."], ["Close every gate to keep the water", "no", "Water would spill over the top uncontrolled."], ["Wait to see if it stops raining", "ok", "Acting early is safer than waiting."]], "Safety first, controlled release.")]),
  quest("power-cable", "power", "Cables and current", "energy", 2, "A long cable has resistance. Use Ohm's law to see how much power is lost on the way to the station.", [
    S("cable", "Scan the thick cable."),
    L("circuit", "I2", "Wire the circuit so 2 amps flow."),
    Qs("en-ohm", "Use V = I x R to find the missing value."),
    Qs("en-series", "Add the resistances in series."),
    D("Why are long power cables made thick?", [["A thicker wire has less resistance, so less energy is wasted as heat", "best", "Resistance falls as a wire gets wider."], ["Thick wire is heavier so it looks stronger", "no", "Strength is not the reason."], ["It makes the current flow in the other direction", "no", "Thickness does not change the direction."]], "Resistance and heating.")]),
  quest("power-battery", "power", "Storing the surplus", "energy", 3, "The sun sets but the lights must stay on. See how circuits share a battery and how much it can store.", [
    S("batterybank", "Scan the battery bank with the multimeter."),
    Qs("en-power", "Work out how long a battery can run an appliance."),
    L("circuit", "parless", "Wire a parallel circuit that has a lower resistance than either resistor."),
    Qs("en-par", "Find the total resistance of two resistors in parallel.")]),
  quest("power-rover", "power", "Build the rover", "force", 3, "The team can build an electric rover to reach the high places. Choose the design and check its numbers. Earns the rover.", [
    Qs("force-speed", "How long will the rover take to cross the island at 8 metres a second?"),
    Qs("en-power", "How much energy does one charge need?"),
    D("The rover must climb steep ground and carry equipment. Which design is the best choice?", [["Wide wheels and a low centre of mass for grip and stability", "best", "Grip and a low centre of mass stop it from slipping or tipping."], ["Tall narrow wheels for speed", "ok", "Fast on flat ground but unstable on slopes."], ["No brakes, to save weight", "no", "Brakes are essential for safety."]], "Stability and grip."),
    Qs("en-wiring", "Wire the rover's lights so one bulb failing does not turn them all off.")], { vehicle: "rover" }),

  // ---- Weather Station --------------------------------------------------------------------------------------------------------------------------
  quest("weather-anemometer", "weather", "Reading the wind", "earth", 2, "The weather station needs a wind gauge. Learn which way the wind blows and earn the anemometer.", [
    S("cumulus", "Scan the cumulus clouds drifting overhead."),
    S("dew", "Scan the dew on the grass with the thermometer."),
    Qs("earth-wind", "Which way is the wind blowing if it comes from the east?"),
    D("You need to measure the wind at the station. Where do you put the anemometer?", [["High on the mast in open ground, away from buildings", "best", "Obstacles disturb the wind and give false readings."], ["Beside the wall, out of the wind", "no", "Sheltered readings are too low."], ["Wherever is closest to the door", "ok", "Convenient but probably sheltered."]], "Open, high and clear.")], { instrument: "anemometer" }),
  quest("weather-windsock", "weather", "Windsock and anemometer", "method", 2, "Two ways to measure the same wind. Do they agree? Compare readings and decide how much to trust them.", [
    S("windsock", "Scan the windsock and read the wind."),
    Qs("earth-wind", "Give the wind direction from the windsock."),
    Qs("method-mean", "Find the mean of five gust readings."),
    Qs("method-error", "Name the error when the anemometer is read at an angle.")]),
  quest("weather-fog", "weather", "Dew point and fog", "earth", 3, "Morning fog fills the valley. Find the temperature at which the air gives up its water, and how high the clouds start.", [
    S("dew", "Look at the dew on the grass again."),
    L("weather", "fog", "Make the air so humid that fog is likely."),
    Qs("earth-press", "Read the pressure pattern from this morning."),
    D("Humid air cools overnight. What is the first thing that happens when it reaches the dew point?", [["Water vapour condenses into tiny droplets", "best", "Cooler air cannot hold as much vapour, so it condenses."], ["The air gets much hotter", "no", "Condensing releases a little heat but the air does not get hotter."], ["Nothing: air never carries water", "no", "Air always carries some water vapour."]], "Cooling to the dew point.")]),
  quest("weather-storm", "weather", "A storm on the barometer", "earth", 3, "The barometer is dropping fast. Decide how worried to be and what to do first.", [
    S("thunderhead", "Scan the towering thunderhead from a safe distance."),
    L("weather", "storm", "Set up conditions where a storm is likely."),
    Qs("earth-press", "Explain what a quickly falling barometer means."),
    D("Lightning is flashing and you are on open high ground. What do you do?", [["Move to a low, enclosed building or vehicle and stay away from tall objects", "best", "Shelter in a building and keep away from the highest points."], ["Shelter under the tallest tree", "no", "Tall objects are where lightning strikes."], ["Keep walking along the ridge to get home faster", "no", "A ridge is one of the most exposed places."]], "Lightning looks for the highest point.")]),
  quest("weather-power", "weather", "Can the wind run the station?", "energy", 4, "Use the weather data to see how much power the island really gives, and whether a battery can cover the gaps.", [
    S("raingauge", "Scan the rain gauge and note the day's rainfall."),
    L("powermix", "enough", "Meet the station's 6000 W using at least one panel and one turbine."),
    Qs("en-power", "Convert watts and hours into kilowatt-hours."),
    L("powermix", "calm", "Meet the 6000 W on a gloomy day with only 30% sunshine and an 8 m/s wind."),
    D("A calm, cloudy week is forecast. What is the most sensible plan?", [["Add storage and spread the load, while using less power at the busiest times", "best", "Storage and careful use cover the gaps without waste."], ["Run everything as normal and hope", "no", "Hope is not a plan when the supply is low."], ["Turn off the station entirely", "ok", "Safe but unnecessary if you plan."]], "Match supply and demand.")]),
  quest("weather-glider", "weather", "Glider flight plan", "force", 3, "The hilltop is the best launch site. Plan the flight, think about the wind, and earn the glider.", [
    Qs("force-speed", "How long will the glider take at 18 metres a second?"),
    Qs("earth-wind", "Which way should you face to launch into the wind?"),
    L("motion", "catch", "Make runner A catch runner B in under 20 seconds."),
    D("The wind has picked up to a strong gust. What do you decide?", [["Postpone the flight until the wind drops", "best", "Strong gusts make gliders hard to control."], ["Launch anyway to save the day", "no", "Risk outweighs the benefit."], ["Launch but fly low", "ok", "Lower is not safer in a strong gust."]], "Weather decides the day.")], { vehicle: "glider" }),

  // ---- Volcanic Ridge ---------------------------------------------------------------------------------------------------------------------------
  quest("ridge-spectrometer", "ridge", "Light from the rock", "earth", 3, "Different materials give back different colours of light. Learn to read the rocks of the ridge and earn the spectrometer.", [
    S("obsidian", "Scan the glassy black obsidian."),
    S("basalt", "Scan the dark basalt."),
    Qs("earth-rock", "Sort rocks by how they formed."),
    D("Two dark rocks look the same. How do you tell them apart?", [["Compare their grains, hardness and density rather than just their colour", "best", "Colour alone can mislead; several properties tell more."], ["Trust the colour alone", "no", "Different rocks can share a colour."], ["Pick the heavier one and call it basalt", "ok", "Density helps but is not enough alone."]], "More than one property.")], { instrument: "spectrometer" }),
  quest("ridge-minerals", "ridge", "Scratch and streak", "earth", 3, "Geologists identify minerals by how hard they are and what colour their powder is. Test a sample.", [
    S("pumice", "Scan the pumice."),
    L("minerals", "bracket", "Find a tool that scratches Calcite but not Quartz."),
    Qs("earth-mineral", "Use hardness to decide which mineral is which."),
    D("Your sample is dark grey but leaves a red-brown streak. What does the streak tell you?", [["The true colour of the mineral powder, which here points to hematite", "best", "Streak shows the mineral's real colour."], ["Nothing: the streak is just dirt", "no", "Streak is a reliable test."], ["That the sample is a different shape", "no", "Streak does not show shape."]], "The powder shows the truth.")]),
  quest("ridge-sulphur", "ridge", "Yellow crust", "matter", 3, "Yellow crystals form where steam vents out of the rock. Identify the mineral and stay safe.", [
    S("sulphur", "Scan the yellow crust with the spectrometer."),
    Qs("mat-state", "Name the state of the sulphur at each temperature."),
    Qs("mat-ph", "Is the vent water acidic or alkaline?"),
    D("Steam is venting and the air smells sharp. What is the safest action?", [["Move upwind, keep your distance and do not touch the crust", "best", "Vent gases and hot crust can be dangerous."], ["Lean in to get a closer look", "no", "Gases and heat can harm you."], ["Pick up a sample to smell it", "no", "Never smell or handle unknown vent gases."]], "Distance is safety.")]),
  quest("ridge-lichen", "ridge", "First colonisers", "life", 2, "Bare rock is slowly turned into soil by tiny living things. Follow the chain.", [
    S("lichen", "Scan the lichen with the hand lens."),
    Qs("life-chain", "Put the stages of colonising bare rock in order."),
    Qs("earth-rock", "Explain how rock slowly breaks into soil."),
    D("Why are lichens among the first living things on fresh volcanic rock?", [["They need very little: light, air and rainwater, and they can grow on bare rock", "best", "Lichens survive where nothing else can."], ["They need rich soil", "no", "There is no soil on fresh rock."], ["They eat the rock whole", "no", "They slowly weather the surface, not eat it."]], "They start where nothing else can.")]),
  quest("ridge-pumice", "ridge", "Rock that floats", "matter", 2, "Pumice is solid rock, yet it floats. Use density to see why.", [
    S("pumice", "Pick up the pumice. It feels very light."),
    L("density", "float", "Find a material that floats in water."),
    Qs("mat-float", "Predict whether each material floats or sinks."),
    Qs("mat-density", "Work out the density of a sample from its mass and volume.")]),
  quest("ridge-lava", "ridge", "Cooling lava", "earth", 3, "Fast cooling and slow cooling make different rocks. Link the temperature curve to the crystals.", [
    Qs("earth-rock", "Match the cooling speed to the type of rock."),
    L("heating", "plateau", "Find a time when the temperature stays flat while the substance melts."),
    Qs("mat-heat", "Work out the energy needed to warm the rock."),
    D("A sample has large crystals. What does that suggest about how it cooled?", [["It cooled slowly, giving crystals time to grow", "best", "Slow cooling lets large crystals form."], ["It cooled instantly", "no", "Fast cooling gives tiny crystals or glass."], ["It was never molten", "no", "It formed from molten rock."]], "Slow means big crystals.")]),

  // ---- Desert Basin -------------------------------------------------------------------------------------------------------------------------------
  quest("desert-cactus", "desert", "Saving every drop", "life", 3, "A cactus stores water and loses almost none. See how its shape and its photosynthesis suit the heat.", [
    S("cactus", "Scan the cactus."),
    Qs("life-photo", "Name what a plant needs to make its own food."),
    L("photosynthesis", "limit", "Make carbon dioxide the limiting factor."),
    D("Why is a thick waxy skin useful in a desert?", [["It cuts water loss from the surface", "best", "A waxy surface slows evaporation."], ["It helps the plant catch more light", "no", "Wax is not about light."], ["It attracts more rain", "no", "Wax does not attract rain."]], "Keeping water in.")]),
  quest("desert-lizard", "desert", "Cold-blooded sunbather", "life", 2, "The lizard warms up in the morning sun and hides at noon. Read its temperature over a day.", [
    S("sandlizard", "Scan the sand lizard."),
    Qs("mat-heat", "How much energy does a lizard's body gain when it warms by a few degrees?"),
    Qs("method-graph", "Read the pattern in a day's temperature graph."),
    D("Why does the lizard hide under a rock at noon?", [["To avoid overheating when the sand is hottest", "best", "Cold-blooded animals manage temperature by moving."], ["To catch rain", "no", "There is no rain at noon in a desert."], ["Because lizards cannot see in the daylight", "no", "They see perfectly well."]], "Temperature control.")]),
  quest("desert-dunes", "desert", "Moving sand", "force", 3, "Sand creeps up the windward side of a dune and tumbles down the other. Find the angle it settles at.", [
    S("dunes", "Scan the dunes."),
    Qs("earth-wind", "Which way do the dunes move if the wind blows from the west?"),
    L("ramp", "slide2", "Find a ramp angle where the block slides 2 metres in under 2 seconds."),
    Qs("force-ramp", "Work out the acceleration down a slope.")]),
  quest("desert-beetle", "desert", "The fog-basking beetle", "earth", 3, "A beetle on a dune ridge collects water from fog on its back. Where does the fog come from?", [
    S("beetle", "Scan the beetle with the hand lens."),
    L("weather", "fog", "Make the air so humid that fog is likely."),
    Qs("earth-water", "Place condensation in the water cycle."),
    D("How does the beetle get a drink from the fog?", [["Droplets condense on its back and roll down to its mouth", "best", "Fog droplets collect on bumps and run to the mouth."], ["It drinks the sand", "no", "Dry sand has no drinkable water."], ["It does not need to drink at all", "no", "All animals need water."]], "Condensation.")]),
  quest("desert-rose", "desert", "Crystals in the sand", "earth", 3, "Where water dries out, minerals are left behind as crystals. Test the sample.", [
    S("desertrose", "Scan the desert rose crystals."),
    L("minerals", "unknown", "Show that Fluorite is harder than Calcite using the same tool."),
    Qs("earth-mineral", "Decide which mineral is harder from a scratch test."),
    Qs("mat-conserve", "Check that the mass is the same before and after the water dries.")]),

  // ---- Glacier ------------------------------------------------------------------------------------------------------------------------------------
  quest("glacier-crevasse", "glacier", "Edge of the ice", "force", 3, "Deep cracks open as the ice flows. Plan a safe route and work out the forces.", [
    S("crevasse", "Scan the crevasse from a safe distance."),
    Qs("force-net", "Work out the net force on a sled on the ice."),
    Qs("force-speed", "How long will a safe route take at walking pace?"),
    D("Snow may hide a crevasse. What is the safest way to travel?", [["Stay roped together and keep to marked, tested routes", "best", "Roped teams and tested routes reduce the risk."], ["Run across quickly", "no", "Speed does not make a snow bridge safer."], ["Go alone to save time", "no", "Never travel alone on a glacier."]], "Never alone, never untested.")]),
  quest("glacier-algae", "glacier", "Life on snow", "life", 3, "Pink snow is full of living algae. What do they need to grow in such cold?", [
    S("snowalgae", "Scan the pink snow with the hand lens."),
    L("photosynthesis", "best", "Reach a rate of at least 36 bubbles a minute."),
    Qs("life-photo", "Identify the limiting factor for a plant in the cold."),
    D("Why are the algae pink or red?", [["A red pigment protects them from strong sunlight on bright snow", "best", "The pigment shields the cell like sunscreen."], ["They are painted by birds", "no", "The colour is made by the algae."], ["Because the snow is warm", "no", "The snow is cold."]], "A pigment with a job.")]),
  quest("glacier-melt", "glacier", "Meltwater measurements", "matter", 3, "A stream of meltwater runs off the glacier. Track the temperature and the energy it takes to melt ice.", [
    S("meltwater", "Scan the meltwater and read its temperature."),
    L("heating", "plateau", "Find a time when the temperature stays flat while the substance melts."),
    Qs("mat-heat", "Work out the energy to heat water by a given number of degrees."),
    Qs("method-error", "Name the error that makes your thermometer readings too high.")]),
  quest("glacier-core", "glacier", "Reading the ice core", "method", 4, "Each layer in the core is a year of snow. Read the pattern and decide how confident you can be.", [
    S("icecore", "Scan the ice core with the hand lens."),
    Qs("method-graph", "Read the trend from a graph of layer thickness."),
    Qs("space-season", "Why do summer and winter leave different layers?"),
    D("The layers in one part are blurred. What do you do?", [["Say how uncertain that part is and use the clearer parts for your claims", "best", "Honest uncertainty is part of good science."], ["Make up what the layers would have looked like", "no", "Never invent data."], ["Ignore the whole core", "ok", "Too cautious: clearer parts are still useful."]], "Honesty about uncertainty.")]),
  quest("glacier-moraine", "glacier", "What the ice carried", "earth", 3, "Rubble piled in a ridge shows where the glacier once reached. Sort the stones by what they are.", [
    S("moraine", "Scan the moraine ridge."),
    L("density", "sinkfloat", "Find a block that floats in syrup but sinks in cooking oil."),
    Qs("earth-rock", "Sort the stones in the moraine by type."),
    D("Boulders of a rock that is found only far away are lying here. What is the best explanation?", [["The glacier carried them here, then melted", "best", "Ice moves rock far from where it formed."], ["They fell from space", "no", "Meteorites are rare and look different."], ["They grew here", "no", "Boulders do not grow."]], "Ice is a conveyor.")]),

  // ---- Observatory Peak -----------------------------------------------------------------------------------------------------------------------------
  quest("observatory-telescope", "observatory", "Aim the telescope", "space", 2, "The peak has the clearest sky on the island. Learn the telescope's basics and earn it. Never look at the Sun through it.", [
    S("frostrock", "Scan the frost-shattered rock beside the dome."),
    Qs("space-scale", "Order the Sun, Moon, Earth and stars by size."),
    Qs("space-moon", "Name the Moon's phase from a picture."),
    D("A bright object is in the sky at midday. May you point the telescope at it?", [["No: never look at the Sun through a telescope without a proper solar filter", "best", "Looking at the Sun can blind you instantly."], ["Yes, if it is cloudy", "no", "Thin cloud does not make it safe."], ["Yes, for a quick look", "no", "Even a moment can cause permanent damage."]], "Eye safety first.")], { instrument: "telescope" }),
  quest("observatory-seasons", "observatory", "Tilt and seasons", "space", 3, "Why is summer warm and winter cold? Tilt the planet and watch the days change.", [
    L("orbit", "long", "Find a day with more than 16 hours of daylight at 50 degrees north."),
    Qs("space-season", "Explain what causes the seasons."),
    L("orbit", "equal", "Show that days are 12 hours long at the equator all year."),
    D("A friend says summer is when the Earth is closest to the Sun. What do you say?", [["Tilt causes the seasons: the Earth is actually a little closer to the Sun in January", "best", "Distance is not the cause."], ["You are right: closer means hotter", "no", "A common mistake."], ["Seasons are caused by the Moon", "no", "The Moon causes tides, not seasons."]], "It is the tilt.")]),
  quest("observatory-moon", "observatory", "Phases of the Moon", "space", 3, "The Moon looks different night after night. Track one month and explain the pattern.", [
    S("moon", "Scan the Moon through the telescope (a night job)."),
    Qs("space-moon", "Which phase comes after the first quarter?"),
    Qs("space-tide", "How do the Moon and the Sun together make spring tides?"),
    D("The Moon rises later each night. Is that a surprise?", [["No: the Moon moves around the Earth, so it rises about 50 minutes later each day", "best", "The Moon's orbit makes it rise later each night."], ["Yes: it should always rise at the same time", "no", "It does not."], ["It rises later because clouds delay it", "no", "Clouds do not move the Moon."]], "The Moon orbits the Earth.")]),
  quest("observatory-planet", "observatory", "Wandering stars", "space", 3, "Some bright points drift against the background stars. They are planets. How far away are they?", [
    S("planet", "Scan the bright planet (a night job)."),
    Qs("space-scale", "Compare the sizes and distances of planets."),
    Qs("force-speed", "Find how long light or a spacecraft takes at a given speed."),
    D("How can you tell a planet from a star by eye?", [["Planets shine steadily and drift slowly night to night; stars twinkle and keep their places", "best", "Planets do not twinkle much and move against the fixed stars."], ["Planets always twinkle the most", "no", "Stars twinkle more."], ["You cannot tell them apart ever", "no", "You can, by watching."]], "Steady light, slow drift.")]),
  quest("observatory-cluster", "observatory", "A cluster of stars", "space", 4, "A glittering cluster fills the eyepiece. Count the stars and judge how many there really are.", [
    S("cluster", "Scan the star cluster (a night job)."),
    Qs("space-scale", "Think about distances measured in light years."),
    Qs("method-graph", "Read the trend from a graph of star brightness."),
    D("You count 50 stars; a friend counts 63. What should you do?", [["Count again carefully and report a range or a mean", "best", "Repeat counts and give a range."], ["Insist that you are right", "no", "Evidence matters more than pride."], ["Pick the larger number", "no", "Choosing the larger one is not evidence."]], "Counts vary: report the spread.")]),
  quest("observatory-sun", "observatory", "Sunspots, safely", "space", 4, "Dark patches move across the Sun. See them with a projected image only, and read what they tell us.", [
    S("sunspot", "Scan the projected sunspots from the safe screen."),
    Qs("space-season", "Link the angle of the Sun to the seasons."),
    Qs("method-error", "Identify an error that could make your sunspot count too low."),
    D("A classmate wants to look at the Sun directly 'just for a second'. What do you say?", [["No: use the projected image only, never look at the Sun directly", "best", "Direct looking can blind permanently."], ["OK, if you squint", "no", "Squinting does not protect your eyes."], ["OK, with sunglasses", "no", "Ordinary sunglasses are not enough."]], "Project the Sun, never stare.")]),
];
