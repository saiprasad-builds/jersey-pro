export default {
  id: "baseball-cap",
  name: "Baseball cap",
  modelPath: "/models/baseball_cap.glb",
  textureMaterials: ["baseballCap"],
  colorParts: [
    { id: "crown", label: "Cap fabric", materials: ["baseballCap"] },
    { id: "brim", label: "Brim", materials: ["plastic"] },
    { id: "details", label: "Details", materials: ["blinn1SG"] },
  ],
  printAreas: {
    front: { u0: 0.2, u1: 0.8, v0: 0.2, v1: 0.8 },
    back: { u0: 0.2, u1: 0.8, v0: 0.2, v1: 0.8 },
    armLeft: { u0: 0.05, u1: 0.45, v0: 0.45, v1: 0.9 },
    armRight: { u0: 0.55, u1: 0.95, v0: 0.45, v1: 0.9 },
  },
};
