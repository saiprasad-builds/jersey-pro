export default {
  id: "tshirt",
  name: "T-shirt",
  modelPath: "/models/newuv.glb",
  textureMaterials: ["FABRIC_1_FRONT_4193"],
  colorParts: [
    { id: "body", label: "Body", materials: ["FABRIC_1_FRONT_4193"] },
  ],
  printAreas: {
    front: { u0: 0, u1: 0.55, v0: 0.05, v1: 0.85 },
    back: { u0: 0.6, u1: 1, v0: 0.55, v1: 0.95 },
    armLeft: { u0: 0.6, u1: 0.82, v0: 0.05, v1: 0.45 },
    armRight: { u0: 0.82, u1: 1, v0: 0.05, v1: 0.45 },
  },
};
