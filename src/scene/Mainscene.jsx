// src/components/scene/Mainscene.jsx
import React, { Suspense, useRef, useEffect, useCallback, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { useTshirtStore } from "../store/tshirtStore";
import { DEFAULT_GARMENT, GARMENTS } from "../config/garments";
import DesignerToolbar from "../components/DesignerToolbar";
import ModelErrorBoundary from "../components/models/ModelErrorBoundary";
import Tshirt from "../components/models/Tshirt";
import "./scene.css";

// Draw curved text arc
function drawArc(ctx, text, radius) {
  if (!radius) {
    ctx.fillText(text, 0, 0);
    return;
  }

  const letters = text.split("");
  const totalWidth = letters.reduce(
    (sum, ch) => sum + ctx.measureText(ch).width,
    0
  );

  const anglePerPixel = 1 / radius;
  const totalAngle = totalWidth * anglePerPixel;
  let angle = -totalAngle / 2;

  for (let ch of letters) {
    const w = ctx.measureText(ch).width;
    ctx.save();
    ctx.rotate(angle + (w * anglePerPixel) / 2);
    ctx.fillText(ch, 0, -radius);
    ctx.restore();
    angle += w * anglePerPixel;
  }
}

export default function Mainscene() {
  const canvasRef = useRef(null);
  const textureRevisionRef = useRef(0);
  const modelGroupRef = useRef(null);
  const [showInst, setShowInst] = useState(false);
  const [garment, setGarment] = useState(DEFAULT_GARMENT);
  const [modelStatus, setModelStatus] = useState("checking");
  const [modelMessage, setModelMessage] = useState("");
  const [layers, setLayers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [moving, setMoving] = useState(false);
  const [stickerError, setStickerError] = useState("");
  const [isExporting, setIsExporting] = useState(false);
  const [words, setWords] = useState("");
  const [wordColor, setWordColor] = useState("#000000");
  const nextId = useRef(1);
  const active = layers.find((layer) => layer.id === selected);

  const selectGarment = (nextGarment) => {
    setModelStatus("checking");
    setModelMessage("");
    setStickerError("");
    setGarment(nextGarment);
  };

  const markModelReady = useCallback(() => {
    setModelStatus("ready");
    setModelMessage("");
  }, []);

  const reportModelError = useCallback((error) => {
    console.error("Garment model failed to load.", error);
    setModelMessage(`Could not load ${garment.name}: ${error.message || error}`);
    setModelStatus("error");
  }, [garment.name]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(garment.modelPath, { method: "HEAD", signal: controller.signal })
      .then((response) => {
        const contentType = response.headers.get("content-type") || "";
        if (
          response.status === 404 ||
          response.status === 410 ||
          contentType.includes("text/html")
        ) {
          setModelStatus("missing");
          return;
        }
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        setModelStatus("loading");
      })
      .catch((error) => {
        if (error.name === "AbortError") return;
        setModelMessage(`Could not check ${garment.name}: ${error.message || error}`);
        setModelStatus("error");
      });

    return () => controller.abort();
  }, [garment.modelPath, garment.name]);

  // Store
  const color = useTshirtStore((s) => s.color);
  const secondary = useTshirtStore((s) => s.secondary);
  const patternKey = useTshirtStore((s) => s.patternKey);
  const patternColor = useTshirtStore((s) => s.patternColor);
  const customPattern = useTshirtStore((s) => s.customPattern);

  const team = useTshirtStore((s) => s.team);
  const player = useTshirtStore((s) => s.player);
  const number = useTshirtStore((s) => s.number);
  const armLeft = useTshirtStore((s) => s.armLeft);
  const armRight = useTshirtStore((s) => s.armRight);

  const teamName = useTshirtStore((s) => s.teamName);
  const playerName = useTshirtStore((s) => s.playerName);
  const playerNumber = useTshirtStore((s) => s.playerNumber);
  const armLeftText = useTshirtStore((s) => s.armLeftText);
  const armRightText = useTshirtStore((s) => s.armRightText);

  const textColor = useTshirtStore((s) => s.textColor);
  const numberColor = useTshirtStore((s) => s.numberColor);
  const armLeftColor = useTshirtStore((s) => s.armLeftColor);
  const armRightColor = useTshirtStore((s) => s.armRightColor);

  const fontFamily = useTshirtStore((s) => s.fontFamily);
  const fontSizeBase = useTshirtStore((s) => s.fontSizeBase);

  const logos = useTshirtStore((s) => s.logos);

  const CANVAS_SIZE = 2048;
  const { front: FRONT, back: BACK, armLeft: ARM_L, armRight: ARM_R } =
    garment.printAreas;

  const addLayer = (img, label, size) => {
    const id = nextId.current++;
    setLayers((all) => [...all, { id, label: `${id}. ${label}`, img, x: 0.28, y: 0.5, size }]);
    setSelected(id);
    setMoving(true);
    setStickerError("");
  };

  const uploadLogo = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const src = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(src);
      addLayer(img, "Logo", 0.12);
    };
    img.onerror = () => {
      URL.revokeObjectURL(src);
      setStickerError("Unable to load this image.");
    };
    img.src = src;
    e.target.value = "";
  };

  const addText = () => {
    const text = words.trim();
    if (!text) return;

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setStickerError("Unable to create a text layer.");
      return;
    }

    const font = "bold 160px Arial, sans-serif";
    ctx.font = font;
    canvas.width = Math.ceil(ctx.measureText(text).width) + 40;
    canvas.height = 220;
    ctx.font = font;
    ctx.fillStyle = wordColor;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);
    addLayer(canvas, text, 0.2);
    setWords("");
  };

  const updateLayer = (changes) =>
    setLayers((all) =>
      all.map((layer) =>
        layer.id === selected ? { ...layer, ...changes } : layer
      )
    );

  const placeLayer = (uv) => {
    if (uv.x < 0 || uv.x > 1 || uv.y < 0 || uv.y > 1) return;
    updateLayer({ x: uv.x, y: uv.y });
  };

  const SAVE_KEY = "jersey-design";

  const toData = (img) => {
    const scale = Math.min(1, 800 / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Unable to create a canvas for saving this layer.");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/png");
  };

  const saveDesign = () => {
    const design = { ...useTshirtStore.getState() };
    delete design.customPattern;
    delete design.logos;
    try {
      const savedLayers = layers.map(({ img, ...layer }) => ({
        ...layer,
        src: toData(img),
      }));
      localStorage.setItem(SAVE_KEY, JSON.stringify({ design, layers: savedLayers }));
      alert("Design saved in this browser.");
    } catch (error) {
      const reason =
        error?.name === "QuotaExceededError"
          ? "Browser storage is full. Remove or shrink a logo."
          : "An image could not be saved.";
      alert(`Could not save the design. ${reason}`);
    }
  };

  const loadDesign = async () => {
    try {
      const data = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (!data) {
        alert("No saved design yet.");
        return;
      }

      const loadedLayers = await Promise.all(
        data.layers.map(async ({ src, ...layer }) => {
          const img = new Image();
          img.src = src;
          await img.decode();
          return { ...layer, img };
        })
      );
      useTshirtStore.setState(data.design);
      setLayers(loadedLayers);
      setSelected(loadedLayers.at(-1)?.id ?? null);
      setMoving(false);
      nextId.current = Math.max(0, ...loadedLayers.map((layer) => layer.id)) + 1;
      setStickerError("");
    } catch {
      alert("The saved design could not be loaded.");
    }
  };

  const downloadGLB = async () => {
    if (modelStatus !== "ready" || !modelGroupRef.current?.children.length) {
      setStickerError("Wait for the garment model to finish loading before exporting.");
      return;
    }

    setIsExporting(true);
    setStickerError("");
    try {
      const model = modelGroupRef.current.clone(true);
      model.position.set(0, 0, 0);
      model.rotation.set(0, 0, 0);
      model.scale.set(1, 1, 1);
      model.updateMatrixWorld(true);

      const { GLTFExporter } = await import("three/examples/jsm/exporters/GLTFExporter.js");
      const exporter = new GLTFExporter();
      const result = await exporter.parseAsync(model, {
        binary: true,
        onlyVisible: true,
      });
      const blob = new Blob([result], { type: "model/gltf-binary" });
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = `${garment.id}-design.glb`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch (error) {
      console.error("GLB export failed.", error);
      setStickerError(`GLB export failed: ${error.message || error}`);
    } finally {
      setIsExporting(false);
    }
  };

  const removeLayer = () => {
    const remaining = layers.filter((layer) => layer.id !== selected);
    setLayers(remaining);
    setSelected(remaining.at(-1)?.id ?? null);
    if (!remaining.length) setMoving(false);
  };

  // Load fonts dynamically
  useEffect(() => {
    const fam = fontFamily.replace(/ /g, "+");
    const href = `https://fonts.googleapis.com/css2?family=${fam}:wght@400;700;900&display=swap`;

    if (
      ![...document.head.querySelectorAll("link")].some((l) => l.href === href)
    ) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      document.head.appendChild(link);
    }
  }, [fontFamily]);

  // DPI canvas setup
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = window.devicePixelRatio || 1;

    canvas.width = CANVAS_SIZE * dpr;
    canvas.height = CANVAS_SIZE * dpr;

    canvas.style.width = `${CANVAS_SIZE}px`;
    canvas.style.height = `${CANVAS_SIZE}px`;

    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }, []);

  // Map UV according to side
  const mapUV = useCallback((data) => {
    let box = FRONT;

    if (data.side === "back") box = BACK;
    else if (data.side === "armLeft") box = ARM_L;
    else if (data.side === "armRight") box = ARM_R;

    return {
      x: box.u0 + data.uv.u * (box.u1 - box.u0),
      y: box.v1 - data.uv.v * (box.v1 - box.v0),
    };
  }, [FRONT, BACK, ARM_L, ARM_R]);

  // Draw text
  const drawText = useCallback((ctx, txt, data, pxSize, fillStyle) => {
    if (!txt) return;

    const uv = mapUV(data);
    const x = uv.x * CANVAS_SIZE;
    const y = uv.y * CANVAS_SIZE;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((data.rotation * Math.PI) / 180);
    ctx.scale(data.scale, data.scale);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `bold ${Math.floor(pxSize * fontSizeBase)}px ${fontFamily}`;
    ctx.fillStyle = fillStyle;

    const lines = txt.split("\n");
    const lh = pxSize * fontSizeBase * 0.95;

    if (data.arc > 1) {
      drawArc(ctx, lines.join(" "), data.arc * 5);
    } else {
      const totalH = (lines.length - 1) * lh;
      lines.forEach((line, i) => {
        ctx.fillText(line, 0, i * lh - totalH / 2);
      });
    }

    ctx.restore();
  }, [mapUV, fontSizeBase, fontFamily]);

  // Main drawing
  const drawTexture = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");

    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    ctx.fillStyle = color;
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Front secondary
    ctx.fillStyle = secondary;
    ctx.fillRect(
      FRONT.u0 * CANVAS_SIZE + (FRONT.u1 - FRONT.u0) * CANVAS_SIZE * 0.25,
      CANVAS_SIZE * 0.15,
      (FRONT.u1 - FRONT.u0) * CANVAS_SIZE * 0.5,
      CANVAS_SIZE * 0.7
    );

    // Arms
    ctx.fillStyle = armLeftColor;
    ctx.fillRect(
      ARM_L.u0 * CANVAS_SIZE,
      ARM_L.v0 * CANVAS_SIZE,
      (ARM_L.u1 - ARM_L.u0) * CANVAS_SIZE,
      (ARM_L.v1 - ARM_L.v0) * CANVAS_SIZE
    );

    ctx.fillStyle = armRightColor;
    ctx.fillRect(
      ARM_R.u0 * CANVAS_SIZE,
      ARM_R.v0 * CANVAS_SIZE,
      (ARM_R.u1 - ARM_R.u0) * CANVAS_SIZE,
      (ARM_R.v1 - ARM_R.v0) * CANVAS_SIZE
    );

    // Patterns
    if (patternKey === "stripes") {
      ctx.fillStyle = patternColor + "22";
      for (let i = 0; i < 120; i++)
        if (i % 2 === 0)
          ctx.fillRect(0, i * 40, CANVAS_SIZE, 20);
    }

    if (patternKey === "dots") {
      ctx.fillStyle = patternColor + "33";
      for (let x = 40; x < CANVAS_SIZE; x += 80)
        for (let y = 40; y < CANVAS_SIZE; y += 80) {
          ctx.beginPath();
          ctx.arc(x, y, 22, 0, Math.PI * 2);
          ctx.fill();
        }
    }
    if (patternKey === "diagonal") {
  ctx.strokeStyle = patternColor + "55";
  ctx.lineWidth = 20;

  for (let i = -CANVAS_SIZE; i < CANVAS_SIZE; i += 80) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + CANVAS_SIZE, CANVAS_SIZE);
    ctx.stroke();
  }
}
if (patternKey === "grid") {
  ctx.strokeStyle = patternColor + "44";
  ctx.lineWidth = 3;

  for (let i = 0; i < CANVAS_SIZE; i += 60) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, CANVAS_SIZE);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(CANVAS_SIZE, i);
    ctx.stroke();
  }
}
if (patternKey === "checker") {
  for (let y = 0; y < CANVAS_SIZE; y += 80) {
    for (let x = 0; x < CANVAS_SIZE; x += 80) {
      ctx.fillStyle =
        ((x + y) / 80) % 2 === 0
          ? patternColor + "55"
          : patternColor + "22";

      ctx.fillRect(x, y, 80, 80);
    }
  }
}
if (patternKey === "camouflage") {
  for (let i = 0; i < 120; i++) {
    ctx.fillStyle = patternColor + (Math.random() > 0.5 ? "55" : "33");

    const x = Math.random() * CANVAS_SIZE;
    const y = Math.random() * CANVAS_SIZE;
    const w = Math.random() * 120 + 60;
    const h = Math.random() * 80 + 40;

    ctx.beginPath();
    ctx.ellipse(x, y, w, h, Math.random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
}
if (patternKey === "waves") {
  ctx.strokeStyle = patternColor + "55";
  ctx.lineWidth = 12;

  for (let y = 0; y < CANVAS_SIZE; y += 50) {
    ctx.beginPath();
    for (let x = 0; x < CANVAS_SIZE; x++) {
      ctx.lineTo(x, y + Math.sin(x / 35) * 18);
    }
    ctx.stroke();
  }
}
if (patternKey === "honeycomb") {
  const size = 40;

  for (let y = 0; y < CANVAS_SIZE + size; y += size * 0.86) {
    for (let x = 0; x < CANVAS_SIZE + size; x += size * 1.5) {
      const offset = (Math.floor(y / (size * 0.86)) % 2) * (size * 0.75);

      ctx.strokeStyle = patternColor + "55";
      ctx.beginPath();

      for (let i = 0; i < 6; i++) {
        const ang = (Math.PI / 3) * i;
        ctx.lineTo(
          x + offset + size * Math.cos(ang),
          y + size * Math.sin(ang)
        );
      }

      ctx.closePath();
      ctx.stroke();
    }
  }
}
if (patternKey === "sunburst") {
  ctx.fillStyle = patternColor + "33";

  for (let i = 0; i < 360; i += 8) {
    ctx.beginPath();
    ctx.moveTo(CANVAS_SIZE / 2, CANVAS_SIZE / 2);
    ctx.arc(
      CANVAS_SIZE / 2,
      CANVAS_SIZE / 2,
      CANVAS_SIZE,
      (i * Math.PI) / 180,
      ((i + 4) * Math.PI) / 180
    );
    ctx.fill();
  }
}
if (patternKey === "sunburst") {
  ctx.fillStyle = patternColor + "33";

  for (let i = 0; i < 360; i += 8) {
    ctx.beginPath();
    ctx.moveTo(CANVAS_SIZE / 2, CANVAS_SIZE / 2);
    ctx.arc(
      CANVAS_SIZE / 2,
      CANVAS_SIZE / 2,
      CANVAS_SIZE,
      (i * Math.PI) / 180,
      ((i + 4) * Math.PI) / 180
    );
    ctx.fill();
  }
}
if (patternKey === "gradient") {
  const g = ctx.createLinearGradient(0, 0, CANVAS_SIZE, CANVAS_SIZE);
  g.addColorStop(0, patternColor + "66");
  g.addColorStop(1, patternColor + "11");

  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
}
if (patternKey === "tiedye") {
  for (let i = 0; i < 5; i++) {
    const radius = 150 + i * 60;
    const grad = ctx.createRadialGradient(
      CANVAS_SIZE / 2,
      CANVAS_SIZE / 2,
      radius * 0.1,
      CANVAS_SIZE / 2,
      CANVAS_SIZE / 2,
      radius
    );

    grad.addColorStop(0, patternColor + "44");
    grad.addColorStop(1, patternColor + "11");

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(CANVAS_SIZE / 2, CANVAS_SIZE / 2, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}
if (patternKey === "brush") {
  for (let i = 0; i < 300; i++) {
    ctx.fillStyle = patternColor + (Math.random() > 0.5 ? "55" : "22");
    ctx.beginPath();
    ctx.arc(
      Math.random() * CANVAS_SIZE,
      Math.random() * CANVAS_SIZE,
      Math.random() * 30,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
}
if (patternKey === "splatter") {
  for (let i = 0; i < 150; i++) {
    const r = Math.random() * 45;

    ctx.fillStyle = patternColor + "66";
    ctx.beginPath();
    ctx.arc(
      Math.random() * CANVAS_SIZE,
      Math.random() * CANVAS_SIZE,
      r,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
}
if (patternKey === "leopard") {
  ctx.lineWidth = 5;

  for (let i = 0; i < 250; i++) {
    ctx.strokeStyle = patternColor + "CC";

    const x = Math.random() * CANVAS_SIZE;
    const y = Math.random() * CANVAS_SIZE;

    ctx.beginPath();
    ctx.ellipse(
      x,
      y,
      18,
      12,
      Math.random() * Math.PI,
      0,
      Math.PI * 2
    );
    ctx.stroke();
  }
}
if (patternKey === "anime") {
  ctx.font = "48px serif";

  for (let i = 0; i < 120; i++) {
    ctx.fillStyle = patternColor + "55";
    ctx.fillText(
      "★",
      Math.random() * CANVAS_SIZE,
      Math.random() * CANVAS_SIZE
    );
  }
}
if (patternKey === "fabric") {
  ctx.strokeStyle = patternColor + "33";

  for (let i = 0; i < CANVAS_SIZE; i += 4) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, CANVAS_SIZE);
    ctx.stroke();
  }

  for (let i = 0; i < CANVAS_SIZE; i += 4) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(CANVAS_SIZE, i);
    ctx.stroke();
  }
}
if (patternKey === "triMesh") {
  ctx.strokeStyle = patternColor + "55";
  for (let y = 0; y < CANVAS_SIZE; y += 60) {
    for (let x = 0; x < CANVAS_SIZE; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 60, y + 60);
      ctx.lineTo(x - 60, y + 60);
      ctx.closePath();
      ctx.stroke();
    }
  }
}
if (patternKey === "digitalBits") {
  for (let i = 0; i < 2200; i++) {
    ctx.fillStyle = patternColor + (Math.random() > 0.5 ? "55" : "22");
    const s = (Math.random() * 14) | 0;
    ctx.fillRect(
      Math.random() * CANVAS_SIZE,
      Math.random() * CANVAS_SIZE,
      s, s
    );
  }
}
if (patternKey === "carbonFiber") {
  for (let y = 0; y < CANVAS_SIZE; y += 8) {
    for (let x = 0; x < CANVAS_SIZE; x += 8) {
      ctx.fillStyle = (x + y) % 16 === 0
        ? patternColor + "66"
        : "#00000055";
      ctx.fillRect(x, y, 8, 8);
    }
  }
}
if (patternKey === "holoWave") {
  ctx.lineWidth = 10;
  for (let y = 0; y < CANVAS_SIZE; y += 40) {
    ctx.strokeStyle = `hsla(${(y/4)%360},90%,60%,0.3)`;
    ctx.beginPath();
    for (let x = 0; x < CANVAS_SIZE; x++) {
      ctx.lineTo(x, y + Math.sin((x + y) / 40) * 15);
    }
    ctx.stroke();
  }
}
if (patternKey === "retroStripes") {
  const colors = [
    patternColor + "DD",
    patternColor + "AA",
    patternColor + "77",
    patternColor + "44"
  ];

  let cIndex = 0;
  for (let y = 0; y < CANVAS_SIZE; y += 60) {
    ctx.fillStyle = colors[cIndex++ % colors.length];
    ctx.fillRect(0, y, CANVAS_SIZE, 60);
  }
}
if (patternKey === "zigzag") {
  ctx.strokeStyle = patternColor + "CC";
  ctx.lineWidth = 8;

  for (let y = 0; y < CANVAS_SIZE; y += 60) {
    ctx.beginPath();
    for (let x = 0; x < CANVAS_SIZE; x += 40) {
      ctx.lineTo(x, y + (x % 80 === 0 ? -20 : 20));
    }
    ctx.stroke();
  }
}
if (patternKey === "softNoise") {
  const img = ctx.createImageData(CANVAS_SIZE, CANVAS_SIZE);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = (Math.random() * 130) | 0;
    img.data[i] = v;
    img.data[i+1] = v;
    img.data[i+2] = v;
    img.data[i+3] = 40;
  }
  ctx.putImageData(img, 0, 0);
}
if (patternKey === "lightning") {
  ctx.strokeStyle = patternColor + "AA";
  ctx.lineWidth = 5;

  for (let i = 0; i < 10; i++) {
    let x = Math.random() * CANVAS_SIZE;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    for (let y = 0; y < CANVAS_SIZE; y += 20) {
      x += (Math.random() - 0.5) * 40;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}
if (patternKey === "chainLink") {
  for (let y = 0; y < CANVAS_SIZE; y += 60) {
    for (let x = 0; x < CANVAS_SIZE; x += 60) {
      ctx.strokeStyle = patternColor + "66";
      ctx.lineWidth = 6;

      ctx.beginPath();
      ctx.rect(x, y, 50, 30);
      ctx.stroke();
    }
  }
}
if (patternKey === "hexLines") {
  const size = 35;
  ctx.strokeStyle = patternColor + "66";

  for (let y = 0; y < CANVAS_SIZE + size; y += size * 0.9) {
    for (let x = 0; x < CANVAS_SIZE + size; x += size * 1.6) {
      const offset = (Math.floor(y / (size * 0.9)) % 2) * (size * 0.8);
      ctx.beginPath();

      for (let i = 0; i < 6; i++) {
        const ang = (Math.PI / 3) * i;
        ctx.lineTo(
          x + offset + size * Math.cos(ang),
          y + size * Math.sin(ang)
        );
      }

      ctx.closePath();
      ctx.stroke();
    }
  }
}
if (patternKey === "waveMesh") {
  ctx.strokeStyle = patternColor + "55";
  ctx.lineWidth = 4;

  for (let y = 0; y < CANVAS_SIZE; y += 40) {
    ctx.beginPath();
    for (let x = 0; x < CANVAS_SIZE; x++) {
      ctx.lineTo(x, y + Math.sin((x + y) / 25) * 10);
    }
    ctx.stroke();
  }
}
if (patternKey === "chromeDots") {
  for (let x = 30; x < CANVAS_SIZE; x += 70) {
    for (let y = 30; y < CANVAS_SIZE; y += 70) {
      const grad = ctx.createRadialGradient(x, y, 5, x, y, 25);
      grad.addColorStop(0, patternColor + "FF");
      grad.addColorStop(1, patternColor + "11");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
if (patternKey === "dotLine") {
  ctx.strokeStyle = patternColor + "55";
  ctx.lineWidth = 3;

  for (let y = 0; y < CANVAS_SIZE; y += 80) {
    for (let x = 0; x < CANVAS_SIZE; x += 80) {
      ctx.beginPath();
      ctx.arc(x, y, 15, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 60, y);
      ctx.stroke();
    }
  }
}
if (patternKey === "diagonalBoxes") {
  for (let y = 0; y < CANVAS_SIZE; y += 60) {
    for (let x = 0; x < CANVAS_SIZE; x += 60) {
      ctx.strokeStyle = patternColor + "77";
      ctx.lineWidth = 4;

      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 60, y + 60);
      ctx.stroke();
    }
  }
}
if (patternKey === "stars2") {
  ctx.fillStyle = patternColor + "AA";
  for (let i = 0; i < 180; i++) {
    ctx.beginPath();
    ctx.arc(
      Math.random() * CANVAS_SIZE,
      Math.random() * CANVAS_SIZE,
      Math.random() * 3 + 1,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
}
if (patternKey === "rings") {
  ctx.strokeStyle = patternColor + "55";
  ctx.lineWidth = 6;

  for (let y = 0; y < CANVAS_SIZE; y += 120) {
    for (let x = 0; x < CANVAS_SIZE; x += 120) {
      ctx.beginPath();
      ctx.arc(x + 60, y + 60, 50, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}
if (patternKey === "retroCircles") {
  for (let i = 0; i < 5; i++) {
    const r = 80 + i * 40;
    ctx.strokeStyle = patternColor + (50 - i * 10).toString(16);
    ctx.lineWidth = 10;

    ctx.beginPath();
    ctx.arc(CANVAS_SIZE / 2, CANVAS_SIZE / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  }
}
if (patternKey === "crossHatch") {
  ctx.strokeStyle = patternColor + "55";
  ctx.lineWidth = 3;

  for (let i = 0; i < CANVAS_SIZE; i += 40) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, CANVAS_SIZE);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(CANVAS_SIZE, i);
    ctx.stroke();
  }
}
if (patternKey === "fog") {
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = patternColor + "11";
    ctx.beginPath();
    ctx.ellipse(
      Math.random() * CANVAS_SIZE,
      Math.random() * CANVAS_SIZE,
      Math.random() * 200 + 50,
      Math.random() * 120 + 40,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
}
if (patternKey === "scratches") {
  ctx.strokeStyle = patternColor + "44";
  ctx.lineWidth = 2;

  for (let i = 0; i < 300; i++) {
    ctx.beginPath();
    const x = Math.random() * CANVAS_SIZE;
    const y = Math.random() * CANVAS_SIZE;
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() * 80 - 40), y + (Math.random() * 40 - 20));
    ctx.stroke();
  }
}


    // Custom paint
    if (customPattern) {
      try {
        ctx.drawImage(customPattern, 0, 0, CANVAS_SIZE, CANVAS_SIZE);
      } catch (error) {
        console.error("Could not draw the custom pattern.", error);
      }
    }

    // Logos
    logos.forEach((l) => {
      if (!l.img) return;

      const uv = mapUV(l);
      const x = uv.x * CANVAS_SIZE;
      const y = uv.y * CANVAS_SIZE;

      // heuristics for scaling logos on texture
      const baseScale = (CANVAS_SIZE / 1024) * 1.0;
      const w = (l.img.width || 256) * l.scale * baseScale;
      const h = (l.img.height || 256) * l.scale * baseScale;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((l.rotation * Math.PI) / 180);

      try {
        ctx.drawImage(l.img, -w / 2, -h / 2, w, h);
      } catch (error) {
        console.error("Could not draw an uploaded logo.", error);
      }

      ctx.restore();
    });

    // Text elements
    drawText(ctx, teamName, team, 100, textColor);
    drawText(ctx, playerName, player, 70, textColor);
    drawText(ctx, playerNumber, number, 260, numberColor);

    drawText(ctx, armLeftText, armLeft, 60, textColor);
    drawText(ctx, armRightText, armRight, 60, textColor);

    layers.forEach((layer) => {
      const width = layer.size * CANVAS_SIZE;
      const height = (width * layer.img.height) / layer.img.width;
      ctx.drawImage(
        layer.img,
        layer.x * CANVAS_SIZE - width / 2,
        layer.y * CANVAS_SIZE - height / 2,
        width,
        height
      );
    });
    textureRevisionRef.current += 1;
  }, [
    FRONT.u0,
    FRONT.u1,
    ARM_L.u0,
    ARM_L.u1,
    ARM_L.v0,
    ARM_L.v1,
    ARM_R.u0,
    ARM_R.u1,
    ARM_R.v0,
    ARM_R.v1,
    drawText,
    mapUV,
    layers,
    color,
    secondary,
    patternKey,
    patternColor,
    customPattern,
    team,
    player,
    number,
    armLeft,
    armRight,
    teamName,
    playerName,
    playerNumber,
    armLeftText,
    armRightText,
    textColor,
    numberColor,
    armLeftColor,
    armRightColor,
    logos,
  ]);

  // Update loop and expose getJerseyTexture
  useEffect(() => {
    drawTexture();
    window.getJerseyTexture = () => {
      drawTexture();
      return canvasRef.current.toDataURL("image/png");
    };

    return () => {
      window.getJerseyTexture = undefined;
    };
  }, [drawTexture]);

  // -----------------------
  // Screenshot helpers (front/back)
  // -----------------------
  useEffect(() => {
    // Helper to wait for one render frame (approx)
    const waitRender = () => new Promise((r) => requestAnimationFrame(() => r()));

    window.captureFront = async (opts = {}) => {
      if (!modelGroupRef.current) return null;
      // set model to front-facing rotation
      modelGroupRef.current.rotation.y = opts.y ?? 0;
      // small delay for render
      await waitRender();
      await waitRender();
      const canvas = document.querySelector("canvas");
      if (!canvas) return null;
      return canvas.toDataURL("image/jpeg", 0.9);
    };

    window.captureBack = async (opts = {}) => {
      if (!modelGroupRef.current) return null;
      modelGroupRef.current.rotation.y = opts.y ?? Math.PI;
      await waitRender();
      await waitRender();
      const canvas = document.querySelector("canvas");
      if (!canvas) return null;
      return canvas.toDataURL("image/jpeg", 0.9);
    };

    // store reference for debugging if needed
    window._modelGroupRef = modelGroupRef;

    return () => {
      window.captureFront = undefined;
      window.captureBack = undefined;
      window._modelGroupRef = undefined;
    };
  }, []);

  // ===================================================
  // FINAL VIEWPORT + CAMERA (centered model)
  // ===================================================
  return (
    <div className="viewer">
      <DesignerToolbar
        garments={GARMENTS}
        garment={garment}
        onSelectGarment={selectGarment}
        onUploadLogo={uploadLogo}
        words={words}
        onWordsChange={setWords}
        wordColor={wordColor}
        onWordColorChange={setWordColor}
        onAddText={addText}
        layers={layers}
        selected={selected}
        onSelectLayer={setSelected}
        activeLayer={active}
        moving={moving}
        onToggleMoving={() => setMoving((value) => !value)}
        onSizeChange={(size) => updateLayer({ size })}
        onRemoveLayer={removeLayer}
        onSave={saveDesign}
        onLoad={loadDesign}
        onDownload={downloadGLB}
        downloadDisabled={modelStatus !== "ready" || isExporting}
        isDownloading={isExporting}
        error={stickerError}
      />

      <div className="instructions-toggle" onClick={() => setShowInst(!showInst)}>?</div>

      {showInst && (
        <div className="instructions-overlay">
          <h4>How to Move the Model</h4>
          <div className="device-section">
            <strong>📱 Mobile:</strong>
            <ul>
              <li>Rotate: <code>Drag with one finger</code></li>
              <li>Zoom: <code>Pinch</code></li>
              <li>Pan: <code>Two-finger drag</code></li>
            </ul>
          </div>

          <div className="device-section">
            <strong>💻 Laptop / PC:</strong>
            <ul>
              <li>Rotate: <code>Left Mouse Drag</code></li>
              <li>Zoom: <code>Mouse Wheel</code></li>
              <li>Pan: <code>Right Mouse Drag</code></li>
            </ul>
          </div>
        </div>
      )}

      <div className="canvas-wrapper">
        <Canvas
          camera={{ position: [0, 1.4, 4], fov: 35 }}
          gl={{ preserveDrawingBuffer: true }}
        >
          <ambientLight intensity={0.6} />
          <directionalLight position={[2, 5, 3]} intensity={1} />

          {/* model group receives ref so we can rotate for screenshots */}
          <group ref={modelGroupRef} position={[0.8, -0.5, 0]}>
            {(modelStatus === "loading" || modelStatus === "ready") && (
              <ModelErrorBoundary key={garment.id} onError={reportModelError}>
                <Suspense fallback={null}>
                  <Tshirt
                    url={garment.modelPath}
                    garment={garment}
                    onPlace={moving ? placeLayer : undefined}
                    onReady={markModelReady}
                    canvasRef={canvasRef}
                    textureRevisionRef={textureRevisionRef}
                  />
                </Suspense>
              </ModelErrorBoundary>
            )}
          </group>

          <OrbitControls
            enableRotate={!moving}
            enableZoom={true}
            enablePan={!moving}
            panSpeed={0.3}
            zoomSpeed={0.7}
            rotateSpeed={0.8}
            enableDamping={true}
            dampingFactor={0.07}
            target={[0.8, -0.5, 0]}
          />
        </Canvas>
        {modelStatus !== "ready" && (
          <div
            className="model-status"
            role={modelStatus === "error" ? "alert" : "status"}
            aria-live="polite"
          >
            {modelStatus === "missing"
              ? `${garment.name} is coming soon.`
              : modelStatus === "error"
                ? modelMessage
                : modelStatus === "checking"
                  ? `Checking ${garment.name} model...`
                  : `Loading ${garment.name}...`}
          </div>
        )}
      </div>

      {/* hidden 2D texture canvas */}
      <canvas
        ref={canvasRef}
        width={CANVAS_SIZE}
        height={CANVAS_SIZE}
        style={{ display: "none" }}
      />
    </div>
  );
}
