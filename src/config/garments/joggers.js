export default {
  id: "joggers",
  name: "Jogger sweatpants",
  modelPath: "/models/jogger-sweatpants.glb",
  projectionBounds: {
    x: [-0.189971, 0.189971],
    y: [0, 0.932103],
  },
  textureMaterials: ["Fleece_Grey", "Fleece_In", "Rib_Grey"],
  uvBoundsByMaterial: {
    Fleece_Grey: [2.3333, 0, 33.3333, 35.688],
    Fleece_In: [2.3333, 0, 33.3333, 35.6047],
    Rib_Grey: [1.75, 0, 25.05, 15.708],
  },
  colorParts: [
    { id: "body", label: "Body", materials: ["Fleece_Grey"] },
    { id: "lining", label: "Lining", materials: ["Fleece_In"] },
    { id: "cuffs", label: "Waist and cuffs", materials: ["Rib_Grey"] },
    { id: "cord", label: "Drawcord", materials: ["Cord_White", "Aglet"] },
  ],
  printAreas: {
    front: { u0: 0.05, u1: 0.45, v0: 0.42, v1: 0.9 },
    back: { u0: 0.55, u1: 0.95, v0: 0.42, v1: 0.9 },
    armLeft: { u0: 0.05, u1: 0.45, v0: 0.08, v1: 0.55 },
    armRight: { u0: 0.55, u1: 0.95, v0: 0.08, v1: 0.55 },
  },
};
