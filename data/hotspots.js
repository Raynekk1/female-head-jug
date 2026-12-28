// Where each hotspot sits on the jug. The words are in content.js, matched by id.
// To move one, open the page with ?edit=1, click the jug, and paste the result here.
//
// position : point on the surface [x, y, z], 1 unit = 10 cm on the real jug
// yaw,tilt : the side it is seen best from, in degrees (yaw 0 = her face, 180 = the back; tilt 90 = level)
// image    : close-up shown in the round window; "" shows "Image to be added"
export const SPOTS = {
  lip:      { position: [0.046, 2.485, 0.196], yaw: 40, tilt: 78, image: "assets/img/details/lip.webp" },
  figures:  { position: [0.005, 1.886, 0.053], yaw: 0, tilt: 86, image: "assets/img/details/figures.webp" },
  wreath:   { position: [-0.159, 1.61, 0.318], yaw: -20, tilt: 84, image: "assets/img/details/wreath.webp" },
  face:     { position: [-0.136, 0.881, 0.456], yaw: 0, tilt: 86, image: "assets/img/details/face.webp" },
  earrings: { position: [0.356, 0.726, 0.098], yaw: 50, tilt: 86, image: "assets/img/details/earrings.webp" },
  colour:   { position: [0.255, 1.294, 0.324], yaw: 18, tilt: 84, image: "assets/img/details/colour.webp" },
  acanthus: { position: [-0.224, 0.238, -0.311], yaw: -135, tilt: 86, image: "assets/img/details/acanthus.webp" },
};
