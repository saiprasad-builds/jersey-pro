export default {
  id: "athletic-shorts",
  name: "Athletic shorts",
  modelPath: "/models/athletic-shorts.glb",
  projectionBounds: {
    x: [-0.200352, 0.200352],
    y: [0, 0.422367],
  },
  textureMaterials: ["Nylon_Navy", "Nylon_In"],
  uvBoundsByMaterial: {
    Nylon_Navy: [46.6667, 0, 81.8333, 89.2201],
    Nylon_In: [22.4, 0, 39.2, 42.7257],
  },
  colorParts: [
    { id: "body", label: "Body", materials: ["Nylon_Navy"] },
    { id: "lining", label: "Lining", materials: ["Nylon_In"] },
    { id: "stripe", label: "Side stripe", materials: ["Stripe_White"] },
    { id: "cord", label: "Drawcord", materials: ["Cord_White", "Aglet"] },
  ],
  printAreas: {
    front: { u0: 0.06, u1: 0.44, v0: 0.18, v1: 0.88 },
    back: { u0: 0.56, u1: 0.94, v0: 0.18, v1: 0.88 },
    armLeft: { u0: 0.06, u1: 0.44, v0: 0.05, v1: 0.5 },
    armRight: { u0: 0.56, u1: 0.94, v0: 0.05, v1: 0.5 },
  },
};
