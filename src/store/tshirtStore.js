import { create } from "zustand";

export const useTshirtStore = create((set, get) => ({

  // ==========================
  // COLORS / PATTERNS
  // ==========================
  color: "#ffffff",
  secondary: "#0099ff",

  patternKey: "none",
  patternColor: "#000000",
  customPattern: null,

  setColor: (v) => set({ color: v }),
  setSecondary: (v) => set({ secondary: v }),
  setPatternKey: (v) => set({ patternKey: v }),
  setPatternColor: (v) => set({ patternColor: v }),
  setCustomPattern: (v) => set({ customPattern: v }),


  // ==========================
  // TEXT VALUES (front/back/arms)
  // ==========================
  teamName: "TEAM",
  playerName: "PLAYER",
  playerNumber: "10",

  // separate arm texts
  armLeftText: "",
  armRightText: "",

  setTeamName: (v) => set({ teamName: v }),
  setPlayerName: (v) => set({ playerName: v }),
  setPlayerNumber: (v) => set({ playerNumber: v }),
  setArmLeftText: (v) => set({ armLeftText: v }),
  setArmRightText: (v) => set({ armRightText: v }),

  // Colors
  textColor: "#000000",
  numberColor: "#000000",
  armLeftColor: "#ffffff",
  armRightColor: "#ffffff",

  setTextColor: (v) => set({ textColor: v }),
  setNumberColor: (v) => set({ numberColor: v }),
  setArmLeftColor: (v) => set({ armLeftColor: v }),
  setArmRightColor: (v) => set({ armRightColor: v }),


  // ==========================
  // TRANSFORMS FOR TEXT (UV SPACE)
  // ==========================
  team: {
    uv: { u: 0.28, v: 0.10 },
    scale: 1.0,
    rotation: 0,
    arc: 0,
    side: "front",
  },

  player: {
    uv: { u: 0.28, v: 0.18 },
    scale: 1.0,
    rotation: 0,
    arc: 0,
    side: "back",
  },

  number: {
    uv: { u: 0.28, v: 0.41 },
    scale: 1.0,
    rotation: 0,
    arc: 0,
    side: "back",
  },

  armLeft: {
    uv: { u: 0.5, v: 0.5 }, // local 0..1 inside arm-left island
    scale: 1.0,
    rotation: 0,
    arc: 0,
    side: "armLeft",
  },

  armRight: {
    uv: { u: 0.5, v: 0.5 }, // local 0..1 inside arm-right island
    scale: 1.0,
    rotation: 0,
    arc: 0,
    side: "armRight",
  },

  setTeamUV: (uv) => set((s) => ({ team: { ...s.team, uv } })),
  setPlayerUV: (uv) => set((s) => ({ player: { ...s.player, uv } })),
  setNumberUV: (uv) => set((s) => ({ number: { ...s.number, uv } })),
  setArmLeftUV: (uv) => set((s) => ({ armLeft: { ...s.armLeft, uv } })),
  setArmRightUV: (uv) => set((s) => ({ armRight: { ...s.armRight, uv } })),

  setTeamTransform: (patch) =>
    set((s) => ({ team: { ...s.team, ...patch } })),

  setPlayerTransform: (patch) =>
    set((s) => ({ player: { ...s.player, ...patch } })),

  setNumberTransform: (patch) =>
    set((s) => ({ number: { ...s.number, ...patch } })),

  setArmLeftTransform: (patch) =>
    set((s) => ({ armLeft: { ...s.armLeft, ...patch } })),

  setArmRightTransform: (patch) =>
    set((s) => ({ armRight: { ...s.armRight, ...patch } })),

  // update side directly
  setElementSide: (name, side) =>
    set((s) => ({
      [name]: { ...s[name], side }
    })),

  activeText: "team",
  setActiveText: (v) => set({ activeText: v }),


  // ==========================
  // LOGOS
  // ==========================
  logos: [],

  setLogos: (v) => set({ logos: v }),

  activeLogoId: null,
  setActiveLogo: (id) => set({ activeLogoId: id }),

  updateLogoUV: (id, uv) =>
    set((s) => ({
      logos: s.logos.map((l) =>
        l.id === id ? { ...l, uv } : l
      ),
    })),

  updateLogoTransform: (id, patch) =>
    set((s) => ({
      logos: s.logos.map((l) =>
        l.id === id ? { ...l, ...patch } : l
      ),
    })),

  updateLogoSide: (id, side) =>
    set((s) => ({
      logos: s.logos.map((l) =>
        l.id === id ? { ...l, side } : l
      )
    })),


  // ==========================
  // FONTS
  // ==========================
  fontFamily: "Roboto",
  fontSizeBase: 1.0,

  setFontFamily: (v) => set({ fontFamily: v }),
  setFontSizeBase: (v) => set({ fontSizeBase: v }),


  // ==========================
  // PAINT MODE / BRUSH
  // ==========================
  brushColor: "#000000",
  brushSize: 20,
  isPaintingMode: false,

  setBrushColor: (v) => set({ brushColor: v }),
  setBrushSize: (v) => set({ brushSize: v }),
  setIsPaintingMode: (v) => set({ isPaintingMode: v }),

}));

