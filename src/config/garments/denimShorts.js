export default {
  id: "denim-shorts",
  name: "Denim shorts",
  modelPath: "/models/denim-shorts.glb",
  projectionBounds: {
    x: [-0.196322, 0.196322],
    y: [0, 0.360476],
  },
  textureMaterials: ["Denim_Light", "Denim_Light_In"],
  uvBoundsByMaterial: {
    Denim_Light: [6.14, 0, 9.74, 10.7064],
    Denim_Light_In: [24.56, 0, 38.8, 42.7257],
  },
  colorParts: [
    { id: "body", label: "Denim", materials: ["Denim_Light"] },
    { id: "lining", label: "Inside", materials: ["Denim_Light_In"] },
    { id: "stitching", label: "Stitching", materials: ["Stitch"] },
    { id: "hardware", label: "Hardware", materials: ["Brass"] },
  ],
  printAreas: {
    front: { u0: 0.06, u1: 0.44, v0: 0.18, v1: 0.86 },
    back: { u0: 0.56, u1: 0.94, v0: 0.18, v1: 0.86 },
    armLeft: { u0: 0.06, u1: 0.44, v0: 0.05, v1: 0.48 },
    armRight: { u0: 0.56, u1: 0.94, v0: 0.05, v1: 0.48 },
  },
};
