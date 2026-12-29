// ---------------------------------------------------------------------------
// ALL WORDS, EVIDENCE LABELS AND SOURCES LIVE IN THIS FILE.
// Edit the text between the quotation marks, save, and reload the page.
//
// label   : recorded | comparable | interpretation | unknown (shown as "Yet to be discovered")
// sources : ["S1"]  or with a page  [{ id: "S3", page: "p. 376" }]
//           "own" = the author's own interpretation
//           []    = shows "Source to be added"
//
// Any claim that uses a source whose status is "to-check" also shows the
// "Source to check" label automatically. When you have checked a source,
// change its status to "checked" and the extra label disappears everywhere.
// ---------------------------------------------------------------------------

export const SITE = {
  name: "Female-head jug",               // the project, shown in the browser tab
  title: ["Female-headed", "jug"],       // the jug; the two parts stand on either side of it
  subtitle: "Attica, c. 350 BC",
  subtitleEvidence: { label: "recorded", sources: ["S1"] },
  startButton: "Explore the jug",
  exploreHint: "Drag to turn. Pinch or scroll to zoom. Tap a light to read.",
  loading: "Loading the jug",
  footer: "Student project. Not affiliated with the British Museum.",   // the short line at the foot of every screen
  notice:                                                                // the full statement, in the Sources window
    "Student concept prototype. Not affiliated with the British Museum. Illustrations are interpretive.",
  imageAlt:
    "3D model of a terracotta jug shaped as a woman’s head, with a wreath of flowers, small figures around the neck, a spouted lip and a tall double handle.",
};

export const POUR_TEXT = {
  cue: "Tip the jug to pour the light.",
  done: "The light becomes a path.",
  start: "Start pouring",
  ask: "Tilt your phone to pour the light.",
  motion: "Tip your phone to the right to pour. Hold it level to stop.",
  hint: "Drag the jug, move the slider, or press the arrow keys.",
  hintTouch: "Drag the jug or move the slider.",
  refused: "Motion access is off. Use the slider to pour.",
  noMotion: "This device does not report motion. Use the slider to pour.",
  slider: "Tilt the jug",
  useSlider: "Use the slider",
  useMotion: "Use phone tilt",
  pour: "Pour",
  upright: "Set upright",
  flowing: "Light is pouring from the jug.",
  stopped: "The light has stopped.",
};

export const LABELS = {
  recorded: { name: "Recorded", meaning: "Stated directly in a museum record or catalogue." },
  comparable: { name: "Comparable", meaning: "Known from similar objects, not from this jug." },
  interpretation: { name: "Interpretation", meaning: "An explanation by a scholar or by the author of this project." },
  unknown: { name: "Yet to be discovered", meaning: "No record has been found so far." },
  "to-check": { name: "Source to check", meaning: "The original source has not been checked yet." },
};

export const SOURCES = {
  S1: {
    text: "British Museum, collection record 1841,0927.1.",
    url: "https://www.britishmuseum.org/collection/object/G_1841-0927-1",
    status: "checked",
    note: "",
  },
  S2: {
    text: "Walters, H. B. (1896). Catalogue of the Greek and Etruscan Vases in the British Museum, vol. 4, p. 236, G 1.",
    url: "https://digi.ub.uni-heidelberg.de/diglit/bm_vases1896bd4/0241",
    status: "to-check",
    note: "Only a search excerpt has been seen.",
  },
  S3: {
    text: "Williams, E. R. “Figurine Vases from the Athenian Agora”, Hesperia, pp. 356–401.",
    url: "https://www.ascsa.edu.gr/uploads/media/hesperia/147809.pdf",
    status: "to-check",
    note: "Read in part. Volume, year and page range to be checked.",
  },
  S4: {
    text: "Pizzirani, C. & Tonglet, D. (2024). “Athenian Masterpieces in Etruscan Tombs”, The Metropolitan Museum of Art.",
    url: "https://www.metmuseum.org/perspectives/underwater-necropolis",
    status: "checked",
    note: "",
  },
  S5: {
    text: "Bundrick, S. D. (2019). Athens, Etruria, and the Many Lives of Greek Figured Pottery, ch. 5.",
    url: "",
    status: "to-check",
    note: "Only a search excerpt has been seen. Page number to be added.",
  },
};

export const HOTSPOTS = [
  {
    id: "lip",
    title: "Lip and handles",
    claims: [
      { text: "A prochoos is a jug for pouring. This one has a double handle and two rosettes on its lip.", label: "recorded", sources: ["S1"] },
    ],
  },
  {
    id: "figures",
    title: "Relief figures",
    claims: [
      { text: "A woman rides a panther, a head rises from acanthus leaves, and a seated woman holds out a fruit.", label: "recorded", sources: ["S1"] },
      { text: "Their identities are not recorded.", label: "unknown", sources: ["S1"] },
    ],
  },
  {
    id: "wreath",
    title: "Flower wreath",
    claims: [
      { text: "Gilded flowers circle her head. Most of the gold has worn away.", label: "recorded", sources: ["S1"] },
    ],
  },
  {
    id: "face",
    title: "Face",
    claims: [
      { text: "The museum describes her as “perhaps Athene”.", label: "recorded", sources: ["S1", "S2"] },
      { text: "Her calm, regular features suggest an ideal, not a portrait.", label: "interpretation", sources: ["own"] },
      { text: "Wreaths, flowers and necklaces on some early fourth-century head vases have been read as signs of Aphrodite.", label: "comparable", sources: [{ id: "S3", page: "p. 376" }] },
    ],
  },
  {
    id: "earrings",
    title: "Earrings",
    claims: [
      { text: "Rosettes hold pendants shaped as winged women, all gilded on a red ground.", label: "recorded", sources: ["S1"] },
    ],
  },
  {
    id: "colour",
    title: "Colour",
    claims: [
      { text: "Her skin was painted white, her hair pink and the back of her head blue.", label: "recorded", sources: ["S1"] },
      { text: "The original shades are still to be discovered.", label: "unknown", sources: ["S1"] },
    ],
  },
  {
    id: "acanthus",
    title: "Acanthus leaves",
    claims: [
      { text: "Acanthus leaves appear below the lower handle.", label: "recorded", sources: ["S1"] },
    ],
  },
];

export const USES = [
  {
    id: "display",
    title: "Display",
    drawing: "In a house, the owner shows the jug to a guest. The people, their clothes and the room are imagined.",
    missing: "This source is about figure vases from Olynthos, not this jug. Who owned it first, and where it stood, is still to be discovered.",
    claims: [
      { text: "At Olynthos, figure vases of the mid-fourth century BC were mainly kept in private collections.", label: "comparable", sources: [{ id: "S3", page: "p. 367" }] },
    ],
  },
  {
    id: "banquet",
    title: "Banquet",
    drawing: "At a banquet, an attendant pours from the jug for a guest on a couch. The people, their clothes and the furniture are imagined.",
    missing: "No source in this project places this jug at a banquet.",
    claims: [
      { text: "Its shape is made for pouring. No record places this jug at a banquet.", label: "interpretation", sources: ["S1"] },
    ],
  },
  {
    id: "ritual",
    title: "Ritual",
    // what the animation shows, and what the evidence does not tell us
    drawing: "In an Etruscan sanctuary, a woman tips the jug and pours liquid onto the ground. Her clothes, her gesture and the building are imagined.",
    missing: "These sources are cited for similar jugs, not for this one. Whether this jug was ever used in this way is still an open question.",
    claims: [
      { text: "Similar head-jugs were used to pour liquid onto the ground in ceremonies for Persephone.", label: "comparable", sources: ["S4"] },
      { text: "Head-jugs have also been found at Gravisca, the port of Tarquinia.", label: "comparable", sources: ["S5"] },
    ],
  },
  {
    id: "tomb",
    title: "Tomb",
    drawing: "In a tomb chamber, a woman sets the jug down beside other vessels. The woman, her clothes and the chamber are imagined.",
    missing: "This source is about similar jugs, not this one. The sources in this project do not say whether this jug came from a tomb.",
    claims: [
      { text: "Similar jugs were often placed in the tombs of women.", label: "comparable", sources: ["S4"] },
      { text: "The tomb of this jug, if there was one, is not recorded.", label: "unknown", sources: [] },
    ],
  },
];

// lineToNext: "solid" = recorded, "dashed" = unknown
export const JOURNEY = [
  { id: "attica", title: "Attica, c. 350 BC", text: "Made, painted and gilded in Attica.", label: "recorded", sources: ["S1"], lineToNext: "dashed" },
  { id: "sea", title: "Across the sea", text: "How and when it left Greece is still to be discovered.", label: "unknown", sources: [], lineToNext: "dashed" },
  { id: "etruria", title: "Etruria", text: "It reached Tarquinia. Who owned it is still to be discovered.", label: "unknown", sources: [], lineToNext: "dashed" },
  { id: "findspot", title: "Findspot", text: "It was found at Tarquinia. The date and circumstances are not recorded on the museum page.", label: "recorded", sources: ["S1"], lineToNext: "dashed" },
  { id: "london", title: "London, 1841", text: "The British Museum bought it from John Robert Steuart.", label: "recorded", sources: ["S1"], lineToNext: "solid" },
  { id: "room20", title: "Room 20, today", text: "It is displayed under the theme “Luxury”.", label: "recorded", sources: ["S1"], lineToNext: null },
];

export const JOURNEY_END = "See her in Room 20, the British Museum.";

export const JOURNEY_TEXT = {
  drawing: "A line of golden light passes six drawn places, from Attica to Room 20.",
  imagined: "The places, people and objects in this drawing are imagined. Only the line shows what is recorded and what is not.",
};
