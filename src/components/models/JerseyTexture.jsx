// /src/components/models/JerseyTexture.jsx
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useRef, useMemo } from "react";
import { useTshirtStore } from "../../store/tshirtStore";

export default function JerseyTexture() {
  const canvasRef = useRef(document.createElement("canvas"));
  const texture = useMemo(() => new THREE.CanvasTexture(canvasRef.current), []);

  const {
    color,
    secondary,
    patternKey,
    teamName,
    playerName,
    playerNumber,
    textColor,
    numberColor,
    logos,
    customPattern,
  } = useTshirtStore();

  // ---------- DRAW TEXT ----------
  function drawPlayerText(ctx) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // TEAM NAME
    if (teamName) {
      ctx.fillStyle = textColor || "#ffffff";
      ctx.font = "bold 42px Arial";
      ctx.fillText(teamName.toUpperCase(), 256, 100);
    }

    // PLAYER NAME
    if (playerName) {
      ctx.fillStyle = textColor || "#ffffff";
      ctx.font = "bold 38px Arial";
      ctx.fillText(playerName.toUpperCase(), 256, 170);
    }

    // PLAYER NUMBER
    if (playerNumber) {
      ctx.fillStyle = numberColor || "#ffffff";
      ctx.font = "bold 180px Arial";
      ctx.fillText(playerNumber, 256, 360);
    }

    ctx.restore();
  }

  // ---------- DRAW LOGOS ----------
  function drawLogos(ctx) {
    logos.forEach((logo) => {
      if (!logo.visible || !logo.img) return;

      const size = logo.scale * 256;
      const x = logo.uv.u * 512;
      const y = logo.uv.v * 512;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((logo.rotation * Math.PI) / 180);
      ctx.drawImage(logo.img, -size / 2, -size / 2, size, size);
      ctx.restore();
    });
  }

  // ---------- DRAW PATTERN ----------
  function drawPattern(ctx) {
    if (!patternKey || patternKey === "none") return;

    ctx.fillStyle = secondary || "#ff0000";
    ctx.globalAlpha = 0.3;

    if (patternKey === "stripes") {
      for (let i = 0; i < 512; i += 40) {
        ctx.fillRect(i, 0, 20, 512);
      }
    }

    ctx.globalAlpha = 1.0;
  }

  // ---------- MAIN LOOP ----------
  useFrame(() => {
    const canvas = canvasRef.current;
    canvas.width = 512;
    canvas.height = 512;

    const ctx = canvas.getContext("2d");

    // BASE COLOR
    ctx.fillStyle = color || "#ffffff";
    ctx.fillRect(0, 0, 512, 512);

    // PATTERN
    drawPattern(ctx);

    // CUSTOM DRAW
    if (customPattern) {
      ctx.drawImage(customPattern, 0, 0, 512, 512);
    }

    // LOGOS
    drawLogos(ctx);

    // TEXT
    drawPlayerText(ctx);

    // UPDATE TEXTURE
    texture.image = canvas;
    texture.needsUpdate = true;
  });

  // Export button uses this
  window.getJerseyTexture = async () => canvasRef.current.toDataURL("image/png");

  return <primitive object={texture} attach="map" />;
}
