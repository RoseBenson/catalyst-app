// The archipelago: twelve places (invented, not real), the seven science strands, difficulty bands, instruments, ways of getting around and the Field Station's growth.
// Pure data and small functions, no DOM. Positions are metres on an 800 by 800 island, x to the east and z to the south.
export const STRANDS = [
  { id: "life", name: "Living things and ecosystems", short: "Life", blurb: "Classifying, food webs, populations and how plants make food.", colour: "moss" },
  { id: "matter", name: "Materials and chemistry", short: "Matter", blurb: "States of matter, density, acids and bases, mixing and separating.", colour: "coral" },
  { id: "force", name: "Forces and motion", short: "Forces", blurb: "Speed, graphs, friction, levers, pulleys and pendulums.", colour: "saffron" },
  { id: "energy", name: "Energy and electricity", short: "Energy", blurb: "Circuits, Ohm's law, power and the sources that supply it.", colour: "uv" },
  { id: "earth", name: "Earth and weather", short: "Earth", blurb: "Rocks, minerals, the water cycle, pressure and forecasting.", colour: "teal" },
  { id: "space", name: "Space", short: "Space", blurb: "Seasons, the Moon, tides and our place in the Solar System.", colour: "uv" },
  { id: "method", name: "Scientific method and data", short: "Method", blurb: "Fair tests, variables, means, graphs and judging evidence.", colour: "teal" },
];
export const strandById = (id) => STRANDS.find((s) => s.id === id);
export const BANDS = [{ n: 1, name: "Band 1", blurb: "First steps" }, { n: 2, name: "Band 2", blurb: "Building up" }, { n: 3, name: "Band 3", blurb: "Stretching" }, { n: 4, name: "Band 4", blurb: "Challenge" }];

/** The places. `r` weights the biome map (bigger = a wider area), `need` is how many research quests must be finished first, `by` the ways to get there. */
export const PLACES = [
  { id: "station", name: "Field Station", short: "Station", x: 400, z: 560, r: 1.0, need: 0, by: ["walk", "rover", "glider"], strand: "method", blurb: "Home base: labs, a greenhouse and a weather mast that grow as your research does.", look: "A cluster of domed huts on a green meadow, with a mast and a flag." },
  { id: "lagoon", name: "Reef Lagoon", short: "Lagoon", x: 235, z: 640, r: 1.0, need: 0, by: ["walk", "kayak", "rover", "glider"], strand: "life", blurb: "Clear shallow water over coral. Something is changing out on the reef.", look: "A pale sandy shore with a jetty and bright coral just under the surface." },
  { id: "forest", name: "Rainforest Canopy", short: "Rainforest", x: 262, z: 340, r: 1.1, need: 0, by: ["walk", "rover", "glider"], strand: "life", blurb: "Towering trees, hanging plants and a platform high in the leaves.", look: "Dense green trees around a wooden platform." },
  { id: "harbour", name: "Tidal Harbour", short: "Harbour", x: 515, z: 676, r: 0.9, need: 0, by: ["walk", "kayak", "rover", "glider"], strand: "earth", blurb: "A working harbour where the tide sets the day. Boats, rust and rock pools.", look: "A stone pier, a crane and a small boat at low tide." },
  { id: "bench", name: "Chemistry Bench-Works", short: "Bench-Works", x: 486, z: 484, r: 0.9, need: 3, by: ["walk", "rover", "glider"], strand: "matter", blurb: "Open-air benches, tanks and a chimney. Virtual chemistry only.", look: "Grey tanks, pipes and a tall chimney." },
  { id: "wetland", name: "Mangrove Wetland", short: "Wetland", x: 160, z: 472, r: 1.0, need: 6, by: ["walk", "kayak", "rover", "glider"], strand: "life", blurb: "Tangled roots, shallow channels and a boardwalk over the mud.", look: "A boardwalk through reeds and mangroves." },
  { id: "power", name: "Power Array", short: "Power Array", x: 604, z: 430, r: 0.9, need: 8, by: ["walk", "rover", "glider"], strand: "energy", blurb: "Panels, turbines and a dam: can the station run on what the island gives?", look: "Rows of solar panels and a wind turbine." },
  { id: "weather", name: "Weather Station", short: "Weather", x: 622, z: 282, r: 0.9, need: 12, by: ["walk", "rover", "glider"], strand: "earth", blurb: "A hilltop mast that reads the sky: pressure, wind and cloud.", look: "A white mast and a small instrument hut on a hill." },
  { id: "ridge", name: "Volcanic Ridge", short: "Ridge", x: 388, z: 316, r: 0.9, need: 16, by: ["walk", "rover", "glider"], strand: "earth", blurb: "Dark rock, steam and a slumbering crater: rocks and minerals to identify.", look: "A dark cone with a glow in the crater." },
  { id: "desert", name: "Desert Basin", short: "Desert", x: 580, z: 150, r: 1.0, need: 20, by: ["walk", "rover", "glider"], strand: "life", blurb: "A hot, dry bowl of sand where living things save every drop of water.", look: "Orange dunes with a few tough plants." },
  { id: "glacier", name: "Glacier", short: "Glacier", x: 292, z: 122, r: 1.0, need: 26, by: ["rover", "glider"], strand: "matter", blurb: "A slow river of ice. How it melts and moves tells a story about temperature.", look: "Blue-white ice under a ridge of rock." },
  { id: "observatory", name: "Observatory Peak", short: "Observatory", x: 448, z: 104, r: 0.8, need: 32, by: ["glider", "rover"], strand: "space", blurb: "The highest point on the island, under the clearest sky.", look: "A white dome on the summit." },
];
export const placeById = (id) => PLACES.find((p) => p.id === id);
export const START = { x: 400, z: 575 };

/** Ways to get around. Speeds are real speeds in metres per second; km/h is shown too. `pace` multiplies speed when you roam, so crossing the island takes minutes, not hours. */
export const VEHICLES = [
  { id: "walk", name: "Field boots", ms: 1.5, pace: 4, kind: "walk", icon: "boot", blurb: "Go anywhere on land that is not too steep. Wading is fine; deep water is not.", own: true },
  { id: "kayak", name: "Kayak", ms: 2.2, pace: 4, kind: "kayak", icon: "kayak", blurb: "Paddle over shallow and deep water. It cannot cross land.", earn: "harbour-kayak" },
  { id: "rover", name: "Rover", ms: 8, pace: 2.2, kind: "rover", icon: "rover", blurb: "A small electric buggy for rough ground and long distances. It cannot climb the very steepest slopes.", earn: "power-rover" },
  { id: "glider", name: "Glider", ms: 18, pace: 1.2, kind: "glider", icon: "glider", blurb: "Fly over land and sea. Needs open air, so it hovers 14 metres up.", earn: "weather-glider" },
];
export const vehicleById = (id) => VEHICLES.find((v) => v.id === id);
export const kmh = (ms) => Math.round(ms * 3.6 * 10) / 10;
/** Straight-line distance in metres between two points, times 1.25 on the ground for bends and hills (1 for gliders and kayaks). */
export const route = (a, b, vehicle) => { const d = Math.hypot(a.x - b.x, a.z - b.z); return d * (vehicle === "walk" || vehicle === "rover" ? 1.25 : 1); };
export const travelSeconds = (a, b, vehicle) => route(a, b, vehicle) / vehicleById(vehicle).ms;

export const INSTRUMENTS = [
  { id: "thermometer", name: "Thermometer", icon: "thermo", blurb: "Reads temperature of air, water and rock.", own: true },
  { id: "lens", name: "Hand lens", icon: "lens", blurb: "Magnifies small features so you can compare them.", own: true },
  { id: "forcemeter", name: "Force meter", icon: "gauge", blurb: "Measures pushes and pulls in newtons.", earn: "station-forcemeter" },
  { id: "multimeter", name: "Multimeter", icon: "bolt", blurb: "Reads voltage, current and resistance.", earn: "bench-multimeter" },
  { id: "barometer", name: "Barometer", icon: "gauge", blurb: "Reads air pressure, the first clue to coming weather.", earn: "harbour-barometer" },
  { id: "anemometer", name: "Anemometer", icon: "wind", blurb: "Measures wind speed.", earn: "weather-anemometer" },
  { id: "spectrometer", name: "Spectrometer", icon: "atom", blurb: "Splits light into colours to tell materials apart.", earn: "ridge-spectrometer" },
  { id: "telescope", name: "Telescope", icon: "telescope", blurb: "Brings the Moon and planets close.", earn: "observatory-telescope" },
];
export const instrumentById = (id) => INSTRUMENTS.find((i) => i.id === id);

/** Field Station facilities that appear as you finish research quests. */
export const FACILITIES = [
  { id: "lab", name: "Field lab", at: 0, blurb: "Your first bench: instruments and a notebook." },
  { id: "greenhouse", name: "Greenhouse", at: 5, blurb: "Grow plants under different light and see photosynthesis for yourself." },
  { id: "mast", name: "Weather mast", at: 10, blurb: "A pressure and wind logger that feeds the daily forecast." },
  { id: "workshop", name: "Workshop", at: 16, blurb: "Ramps, levers and pulleys for testing forces." },
  { id: "dome", name: "Telescope dome", at: 24, blurb: "A small dome for night-sky scans." },
  { id: "array", name: "Station power link", at: 32, blurb: "Connected to the Power Array, so the lights stay on." },
];
/** Which experiments are set up at each place (ones not built yet are ignored). */
export const PLACE_LABS = { station: ["pendulum", "ramp", "motion", "machines"], lagoon: ["heating", "ph", "photosynthesis"], forest: ["photosynthesis", "foodweb"], harbour: ["density", "motion", "weather"], bench: ["circuit", "density", "heating", "ph", "separation"], wetland: ["foodweb", "separation"], power: ["circuit", "powermix"], weather: ["weather"], ridge: ["minerals"], desert: ["photosynthesis", "heating"], glacier: ["heating", "density"], observatory: ["orbit"] };
