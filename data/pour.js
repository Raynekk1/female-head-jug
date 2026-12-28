// Where the light leaves the jug, and at which angle it starts.
// Points are on the upright jug: [x, y, z], 1 unit = 10 cm on the real jug.
// To find a point, open the page with ?edit=1 and click the jug: the panel shows the three numbers.
export const POUR = {
  lip: [-0.005, 2.505, 0.238],                            // the front edge of the spout
  channel: [[0, 2.37, -0.05], [0, 2.46, 0.09]],           // the way through the spout towards the lip
  width: 0.055,             // half the width of the stream at the lip

  start: 48,                // the light starts at this angle, in degrees
  full: 76,                 // and is strongest from here on
  max: 88,                  // the jug stops turning here

  seconds: 3.2,             // how long the light has to flow before the journey opens

  phoneGain: 2,             // 1 degree of the phone turns the jug this many degrees
  phoneRest: 3,             // smaller movements of the hand are ignored, in degrees

  yaw: -62,                 // the side the jug is seen from while pouring
  tilt: 83,                 // the height it is seen from (90 = level)
  lift: 0.35,               // how far the jug rises while it tips
  ground: -0.3,             // the height at which the light lands
};
