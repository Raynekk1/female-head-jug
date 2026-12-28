// Which 3D files to load, and how the jug is first shown.
// See README.md, "Change the 3D model".
export const MODEL = {
  file: "assets/model/jug.glb",
  bytes: 6078908,                 // file size, used for the loading percentage when the host does not report it
  fallbackImage: "assets/img/jug-still.jpg",
  placeholder: false,       // true shows a clear "Placeholder model" notice
};

export const VIEW = {
  turnY: 0,                 // extra turn of the whole jug in degrees, if a new model faces another way
  introTurn: 40,            // how far the jug turns in the intro, in degrees
  introSeconds: 4.8,        // the intro turn stops by itself after this time
  minTilt: 28,              // how far you can look from above (smaller = more from above)
  maxTilt: 97,              // how far you can look from below
  closest: 0.95,            // closest zoom, in model units (1 unit = 10 cm on the real jug)
  farthest: 1.35,           // farthest zoom, as a multiple of the starting distance
};
