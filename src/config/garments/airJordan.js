export default {
  id: "air-jordan",
  name: "Air Jordan sneakers",
  modelPath: "/models/nike_air_jordan.glb",
  textureMaterials: ["Main"],
  colorParts: [
    { id: "upper", label: "Shoe upper", materials: ["Main"] },
    { id: "details", label: "Logos and details", materials: ["Material.001"] },
  ],
  printAreas: {
    front: { u0: 0.05, u1: 0.45, v0: 0.2, v1: 0.85 },
    back: { u0: 0.55, u1: 0.95, v0: 0.2, v1: 0.85 },
    armLeft: { u0: 0.05, u1: 0.45, v0: 0.45, v1: 0.9 },
    armRight: { u0: 0.55, u1: 0.95, v0: 0.45, v1: 0.9 },
  },
};
