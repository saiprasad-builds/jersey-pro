export default {
  id: "hoodie",
  name: "Hoodie",
  modelPath: "/models/white-hoodie.glb",
  projectionBounds: {
    x: [-0.743313, 0.740695],
    y: [-0.941929, 0.961795],
  },
  textureMeshes: ["Mesh"],
  textureMaterials: [],
  colorParts: [
    { id: "body", label: "Body, sleeves and hood", meshes: ["Mesh"] },
  ],
  printAreas: {
    front: { u0: 0.05, u1: 0.45, v0: 0.22, v1: 0.86 },
    back: { u0: 0.55, u1: 0.95, v0: 0.22, v1: 0.86 },
    armLeft: { u0: 0.05, u1: 0.45, v0: 0.35, v1: 0.88 },
    armRight: { u0: 0.55, u1: 0.95, v0: 0.35, v1: 0.88 },
  },
};
