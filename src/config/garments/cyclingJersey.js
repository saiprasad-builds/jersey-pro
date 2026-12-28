export default {
  id: "cycling-jersey",
  name: "Cycling jersey",
  modelPath: "/models/cycling_jersey.glb",
  textureMaterials: ["FRONT_PRINT_FRONT_3990"],
  colorParts: [
    {
      id: "body",
      label: "Jersey panels",
      materials: [
        "FRONT_PRINT_FRONT_3990",
        "Fabric4436098_FRONT_10266",
        "Fabric4436098_SIDE_10266",
      ],
    },
    {
      id: "trim",
      label: "Trim and details",
      materials: ["Material4127", "Material4435999", "Material4436000"],
    },
  ],
  printAreas: {
    front: { u0: 0.05, u1: 0.45, v0: 0.2, v1: 0.85 },
    back: { u0: 0.55, u1: 0.95, v0: 0.2, v1: 0.85 },
    armLeft: { u0: 0.05, u1: 0.45, v0: 0.45, v1: 0.9 },
    armRight: { u0: 0.55, u1: 0.95, v0: 0.45, v1: 0.9 },
  },
};
