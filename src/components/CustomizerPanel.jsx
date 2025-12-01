// src/components/CustomizerPanel.jsx
import React, { useRef, useState, useEffect } from "react";
import { useTshirtStore } from "../store/tshirtStore";
import { v4 as uuidv4 } from "uuid";
import "./../styles/customizer.css";

const PATTERNS = [
  "none","stripes","dots","diagonal","grid","checker","camouflage","waves",
  "honeycomb","sunburst","gradient","tiedye","brush","splatter","leopard",
  "anime","fabric","triMesh","digitalBits","carbonFiber","holoWave","retroStripes","zigzag","softNoise","lightning","chainLink","hexLines","waveMesh","chromeDots","dotLine","diagonalBoxes","stars2","rings","retroCircles","crossHatch","fog","scratches"
];

const FONT_OPTIONS = [
  "Roboto","Poppins","Montserrat","Oswald","Lato","Inter",
  "Roboto Slab","Merriweather"
];

export default function CustomizerPanel() {
  // store hooks
  const color = useTshirtStore((s) => s.color);
  const secondary = useTshirtStore((s) => s.secondary);
  const patternKey = useTshirtStore((s) => s.patternKey);
  const patternColor = useTshirtStore((s) => s.patternColor);
  const customPattern = useTshirtStore((s) => s.customPattern);

  const setColor = useTshirtStore((s) => s.setColor);
  const setSecondary = useTshirtStore((s) => s.setSecondary);
  const setPatternKey = useTshirtStore((s) => s.setPatternKey);
  const setPatternColor = useTshirtStore((s) => s.setPatternColor);
  const setCustomPattern = useTshirtStore((s) => s.setCustomPattern);

  const teamName = useTshirtStore((s) => s.teamName);
  const playerName = useTshirtStore((s) => s.playerName);
  const playerNumber = useTshirtStore((s) => s.playerNumber);
  const armLeftText = useTshirtStore((s) => s.armLeftText);
  const armRightText = useTshirtStore((s) => s.armRightText);

  const setTeamName = useTshirtStore((s) => s.setTeamName);
  const setPlayerName = useTshirtStore((s) => s.setPlayerName);
  const setPlayerNumber = useTshirtStore((s) => s.setPlayerNumber);
  const setArmLeftText = useTshirtStore((s) => s.setArmLeftText);
  const setArmRightText = useTshirtStore((s) => s.setArmRightText);

  const textColor = useTshirtStore((s) => s.textColor);
  const numberColor = useTshirtStore((s) => s.numberColor);
  const armLeftColor = useTshirtStore((s) => s.armLeftColor);
  const armRightColor = useTshirtStore((s) => s.armRightColor);

  const setTextColor = useTshirtStore((s) => s.setTextColor);
  const setNumberColor = useTshirtStore((s) => s.setNumberColor);
  const setArmLeftColor = useTshirtStore((s) => s.setArmLeftColor);
  const setArmRightColor = useTshirtStore((s) => s.setArmRightColor);

  const activeText = useTshirtStore((s) => s.activeText);
  const setActiveText = useTshirtStore((s) => s.setActiveText);

  const team = useTshirtStore((s) => s.team);
  const player = useTshirtStore((s) => s.player);
  const number = useTshirtStore((s) => s.number);
  const armLeft = useTshirtStore((s) => s.armLeft);
  const armRight = useTshirtStore((s) => s.armRight);

  const setTeamUV = useTshirtStore((s) => s.setTeamUV);
  const setPlayerUV = useTshirtStore((s) => s.setPlayerUV);
  const setNumberUV = useTshirtStore((s) => s.setNumberUV);
  const setArmLeftUV = useTshirtStore((s) => s.setArmLeftUV);
  const setArmRightUV = useTshirtStore((s) => s.setArmRightUV);

  const setTeamTransform = useTshirtStore((s) => s.setTeamTransform);
  const setPlayerTransform = useTshirtStore((s) => s.setPlayerTransform);
  const setNumberTransform = useTshirtStore((s) => s.setNumberTransform);
  const setArmLeftTransform = useTshirtStore((s) => s.setArmLeftTransform);
  const setArmRightTransform = useTshirtStore((s) => s.setArmRightTransform);

  const logos = useTshirtStore((s) => s.logos);
  const setLogos = useTshirtStore((s) => s.setLogos);

  const activeLogoId = useTshirtStore((s) => s.activeLogoId);
  const setActiveLogo = useTshirtStore((s) => s.setActiveLogo);

  const updateLogoUV = useTshirtStore((s) => s.updateLogoUV);
  const updateLogoTransform = useTshirtStore((s) => s.updateLogoTransform);
  const updateLogoSide = useTshirtStore((s) => s.updateLogoSide);

  const fontFamily = useTshirtStore((s) => s.fontFamily);
  const fontSizeBase = useTshirtStore((s) => s.fontSizeBase);
  const setFontFamily = useTshirtStore((s) => s.setFontFamily);
  const setFontSizeBase = useTshirtStore((s) => s.setFontSizeBase);

  const brushColor = useTshirtStore((s) => s.brushColor);
  const brushSize = useTshirtStore((s) => s.brushSize);
  const isPaintingMode = useTshirtStore((s) => s.isPaintingMode);

  const setBrushColor = useTshirtStore((s) => s.setBrushColor);
  const setBrushSize = useTshirtStore((s) => s.setBrushSize);
  const setIsPaintingMode = useTshirtStore((s) => s.setIsPaintingMode);

  // refs
  const dragAreaRef = useRef(null);
  const logoRef = useRef(null);
  const drawRef = useRef(null);

  // drag state
  const [isDragging, setIsDragging] = useState(false);
  const [pointerPos, setPointerPos] = useState({ x: 50, y: 50 });
  const drawingRef = useRef(false);
  const [showDraw, setShowDraw] = useState(false);

  // pointer handlers
  const handlePointerDown = (e) => { e.preventDefault(); setIsDragging(true); };
  const handlePointerUp = (e) => { e.preventDefault(); setIsDragging(false); };

  const handleSmoothDrag = (e) => {
    if (!dragAreaRef.current) return;
    const rect = dragAreaRef.current.getBoundingClientRect();
    let u = (e.clientX - rect.left) / rect.width;
    let v = 1 - (e.clientY - rect.top) / rect.height;

    u = Math.max(0, Math.min(1, u));
    v = Math.max(0, Math.min(1, v));

    setPointerPos({ x: u * 100, y: (1 - v) * 100 });

    if (!isDragging) return;

    // decide based on activeText
    if (activeText === "team") setTeamUV({ u, v });
    else if (activeText === "player") setPlayerUV({ u, v });
    else if (activeText === "number") setNumberUV({ u, v });
    else if (activeText === "armLeft") setArmLeftUV({ u, v });
    else if (activeText === "armRight") setArmRightUV({ u, v });

    // logo drag
    if (activeText === "logo" && activeLogoId) updateLogoUV(activeLogoId, { u, v });
  };

  // upload logo
  const onUploadLogo = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const img = new Image();
    img.src = URL.createObjectURL(f);
    img.onload = () => {
      const newLogo = {
        id: uuidv4(),
        img,
        uv: { u: 0.5, v: 0.5 },
        scale: 0.25,
        rotation: 0,
        visible: true,
        side: "front",
      };
      setLogos([...(logos || []), newLogo]);
      setActiveLogo(newLogo.id);
      setActiveText("logo");
    };
  };

  const setActiveTransform = (patch) => {
    if (patch.side) {
      if (activeText === "logo" && activeLogoId) {
        updateLogoSide(activeLogoId, patch.side);
        return;
      }
      // for text elements, set side
      if (activeText === "team") setTeamTransform({ ...team, side: patch.side });
      if (activeText === "player") setPlayerTransform({ ...player, side: patch.side });
      if (activeText === "number") setNumberTransform({ ...number, side: patch.side });
      if (activeText === "armLeft") setArmLeftTransform({ ...armLeft, side: patch.side });
      if (activeText === "armRight") setArmRightTransform({ ...armRight, side: patch.side });
      return;
    }

    if (activeText === "logo" && activeLogoId) return updateLogoTransform(activeLogoId, patch);
    if (activeText === "team") setTeamTransform(patch);
    else if (activeText === "player") setPlayerTransform(patch);
    else if (activeText === "number") setNumberTransform(patch);
    else if (activeText === "armLeft") setArmLeftTransform(patch);
    else if (activeText === "armRight") setArmRightTransform(patch);
  };

  // drawing helpers (DPI-aware)
  const startDraw = (e) => { drawingRef.current = true; drawDot(e); };
  const endDraw = () => { drawingRef.current = false; };
  const drawDot = (e) => {
    if (!drawingRef.current) return;
    const canvas = drawRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const r = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const x = (e.clientX - r.left) * dpr;
    const y = (e.clientY - r.top) * dpr;
    ctx.fillStyle = brushColor;
    ctx.beginPath();
    ctx.arc(x, y, (brushSize * dpr) / 2, 0, Math.PI * 2);
    ctx.fill();
  };

  const prepareDrawCanvas = () => {
    if (!drawRef.current) return;
    const dpr = window.devicePixelRatio || 1;
    const size = 512;
    drawRef.current.width = size * dpr;
    drawRef.current.height = size * dpr;
    drawRef.current.style.width = `${size}px`;
    drawRef.current.style.height = `${size}px`;
    const ctx = drawRef.current.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = "round";
  };

  useEffect(() => { if (showDraw) prepareDrawCanvas(); }, [showDraw]);

  const saveDraw = () => {
    if (!drawRef.current) return;
    const img = new Image();
    img.onload = () => { setCustomPattern(img); setShowDraw(false); };
    img.src = drawRef.current.toDataURL();
  };

  const clearDraw = () => {
    if (!drawRef.current) return;
    const ctx = drawRef.current.getContext("2d");
    ctx.clearRect(0, 0, drawRef.current.width, drawRef.current.height);
  };

  const exportPNG = async () => {
    if (typeof window.getJerseyTexture !== "function") {
      console.warn("getJerseyTexture not available");
      alert("Texture export not available");
      return;
    }
    const data = await window.getJerseyTexture();
    const a = document.createElement("a");
    a.href = data;
    a.download = "jersey_texture.png";
    a.click();
  };

  // ----------------------------
  // Save Design (front + back screenshots + metadata)
  // ----------------------------
  const saveDesign = async () => {
    // prefer capture functions (they return jpg data urls)
    const canCaptureFront = typeof window.captureFront === "function";
    const canCaptureBack = typeof window.captureBack === "function";

    let frontJpg = null;
    let backJpg = null;

    try {
      if (canCaptureFront && canCaptureBack) {
        frontJpg = await window.captureFront();
        backJpg = await window.captureBack();
      } else if (typeof window.getJerseyTexture === "function") {
        // fallback: use single texture for both
        const png = await window.getJerseyTexture();
        frontJpg = png;
        backJpg = png;
      } else {
        alert("No screenshot or texture export functions available.");
        return;
      }
    } catch (err) {
      console.error("Screenshot failed", err);
      alert("Screenshot failed. See console.");
      return;
    }

    const designData = {
      id: uuidv4(),
      timestamp: Date.now(),
      colors: { color, secondary },
      pattern: { patternKey, patternColor },
      text: {
        teamName, playerName, playerNumber,
        armLeftText, armRightText,
        textColor, numberColor, armLeftColor, armRightColor,
        fontFamily, fontSizeBase
      },
      transforms: { team, player, number, armLeft, armRight },
      logos: logos.map((l) => ({
        id: l.id,
        uv: l.uv,
        rotation: l.rotation,
        scale: l.scale,
        side: l.side
      })),
      screenshots: { front: frontJpg, back: backJpg }
    };

    const saved = JSON.parse(localStorage.getItem("savedDesigns") || "[]");
    saved.push(designData);
    localStorage.setItem("savedDesigns", JSON.stringify(saved));

    alert("Design saved! Admin can view it in savedDesigns (localStorage).");
  };

  // ----------------------------
  // Add to cart
  // ----------------------------
  const addToCart = async () => {
    const canCaptureFront = typeof window.captureFront === "function";
    const canCaptureBack = typeof window.captureBack === "function";

    let frontJpg = null;
    let backJpg = null;

    try {
      if (canCaptureFront && canCaptureBack) {
        frontJpg = await window.captureFront();
        backJpg = await window.captureBack();
      } else if (typeof window.getJerseyTexture === "function") {
        const png = await window.getJerseyTexture();
        frontJpg = png;
        backJpg = png;
      } else {
        alert("No screenshot or texture export functions available.");
        return;
      }
    } catch (err) {
      console.error("Screenshot failed", err);
      alert("Screenshot failed. See console.");
      return;
    }

    const cartItem = {
      id: uuidv4(),
      title: "Customized Jersey",
      qty: 1,
      price: 799,
      screenshots: { front: frontJpg, back: backJpg },
      colors: { color, secondary },
      pattern: { patternKey, patternColor },
      texts: { teamName, playerName, playerNumber },
      createdAt: Date.now(),
      meta: { team, player, number, armLeft, armRight, logos }
    };

    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    cart.push(cartItem);
    localStorage.setItem("cart", JSON.stringify(cart));

    // dispatch a custom event so shop.jsx could listen/refresh
    window.dispatchEvent(new CustomEvent("cart-updated", { detail: cartItem }));

    alert("Added to cart!");
  };

  // small helper to display currently activeText for debug pointer
  useEffect(() => {
    if (!dragAreaRef.current) return;
    // keep pointerPos consistent when active text changes
    // find uv for current active element (optional)
  }, [activeText]);

  return (
    <aside className="modern-panel">
      <video className="panel-bg-video" autoPlay loop muted playsInline>
        <source src="/videos/loop.mp4" type="video/mp4" />
      </video>

      <div className="panel-content">
        <h2>Customize Jersey</h2>

        {/* Colors */}
        <div className="section">
          <h3>Colors</h3>
          <label>Primary</label>
          <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
          <label>Secondary</label>
          <input type="color" value={secondary} onChange={(e) => setSecondary(e.target.value)} />
          <label>Pattern</label>
          <select value={patternKey} onChange={(e) => setPatternKey(e.target.value)}>
            {PATTERNS.map((p) => <option key={p}>{p}</option>)}
          </select>
          <label>Pattern Color</label>
          <input type="color" value={patternColor} onChange={(e) => setPatternColor(e.target.value)} />
        </div>

        {/* Text inputs */}
        <div className="section">
          <h3>Text</h3>
          <label>Team Name</label>
          <textarea value={teamName} onChange={(e) => setTeamName(e.target.value)} />
          <label>Player Name</label>
          <textarea value={playerName} onChange={(e) => setPlayerName(e.target.value)} />
          <label>Player Number</label>
          <input value={playerNumber} onChange={(e) => setPlayerNumber(e.target.value)} />
          <label>Front Arm Text</label>
          <input value={armLeftText} onChange={(e) => setArmLeftText(e.target.value)} />
          <label>Back Arm Text</label>
          <input value={armRightText} onChange={(e) => setArmRightText(e.target.value)} />
          <label>Text Color</label>
          <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} />
          <label>Number Color</label>
          <input type="color" value={numberColor} onChange={(e) => setNumberColor(e.target.value)} />
          <label>front Arm Color</label>
          <input type="color" value={armLeftColor} onChange={(e) => setArmLeftColor(e.target.value)} />
          <label>Back Arm Color</label>
          <input type="color" value={armRightColor} onChange={(e) => setArmRightColor(e.target.value)} />
        </div>

        {/* Select target */}
        <div className="section">
          <h3>Move Element</h3>
          <select
            value={activeText === "logo" ? `logo_${activeLogoId}` : activeText}
            onChange={(e) => {
              if (e.target.value.startsWith("logo_")) {
                setActiveText("logo");
                setActiveLogo(e.target.value.replace("logo_", ""));
              } else {
                setActiveText(e.target.value);
              }
            }}
          >
            <option value="team">Team Name</option>
            <option value="player">Player Name</option>
            <option value="number">Number</option>
            <option value="armLeft">Front Arm</option>
            <option value="armRight">Back Arm</option>
            {logos.map((l) => <option key={l.id} value={`logo_${l.id}`}>Logo {l.id.slice(0,4)}</option>)}
          </select>

          <div
            ref={dragAreaRef}
            className="drag-map"
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            onPointerMove={handleSmoothDrag}
          ><h4>Drag</h4>
            <div className="drag-pointer" style={{ left: `${pointerPos.x}%`, top: `${pointerPos.y}%` }} />
            <div className="drag-handle">
               {activeText === "logo" ? "LOGO" : (activeText || "").toUpperCase()}
            </div>
          </div>
        </div>

        {/* Transform */}
        <div className="section">
          <h3>Transform</h3>
          <label>Rotation</label>
          <input type="range" min="-180" max="180" value={
            activeText === "logo" && activeLogoId ? logos.find(l => l.id === activeLogoId)?.rotation || 0 :
            activeText === "team" ? team.rotation :
            activeText === "player" ? player.rotation :
            activeText === "number" ? number.rotation :
            activeText === "armLeft" ? armLeft.rotation : armRight.rotation
          } onChange={(e) => setActiveTransform({ rotation: Number(e.target.value) })} />
          <label>Scale</label>
          <input type="range" min="0.2" max="4" step="0.01" value={
            activeText === "logo" && activeLogoId ? logos.find(l => l.id === activeLogoId)?.scale || 1 :
            activeText === "team" ? team.scale :
            activeText === "player" ? player.scale :
            activeText === "number" ? number.scale :
            activeText === "armLeft" ? armLeft.scale : armRight.scale
          } onChange={(e) => setActiveTransform({ scale: Number(e.target.value) })} />

          {activeText !== "logo" && (
            <>
              <label>Arc</label>
              <input type="range" min="0" max="200" value={
                activeText === "team" ? team.arc :
                activeText === "player" ? player.arc :
                activeText === "number" ? number.arc :
                activeText === "armLeft" ? armLeft.arc : armRight.arc
              } onChange={(e) => setActiveTransform({ arc: Number(e.target.value) })} />

              <label>Side</label>
              <select value={
                activeText === "team" ? team.side :
                activeText === "player" ? player.side :
                activeText === "number" ? number.side :
                activeText === "armLeft" ? armLeft.side : armRight.side
              } onChange={(e) => setActiveTransform({ side: e.target.value })}>
                <option value="front">Front</option>
                <option value="back">Back</option>
                <option value="armLeft">Front Arm</option>
                <option value="armRight">Back Arm</option>
              </select>

              <label>Font</label>
              <select value={fontFamily} onChange={(e) => setFontFamily(e.target.value)}>
                {FONT_OPTIONS.map((f) => <option key={f}>{f}</option>)}
              </select>

              <label>Font Size</label>
              <input type="range" min="0.4" max="2.4" step="0.01" value={fontSizeBase} onChange={(e) => setFontSizeBase(Number(e.target.value))} />
            </>
          )}

          {activeText === "logo" && activeLogoId && (
            <button className="btn small" style={{ marginTop: 10, background: "#ff5555" }} onClick={() => {
              setLogos(logos.filter(l => l.id !== activeLogoId));
              setActiveLogo(null);
              setActiveText("team");
            }}>Delete Logo</button>
          )}
        </div>

        {/* Logos */}
        <div className="section">
          <h3>Logos</h3>
          <button onClick={() => logoRef.current.click()} className="upload">Upload Logo</button>
          <input ref={logoRef} type="file" accept="image/*" style={{ display: "none" }} onChange={onUploadLogo} />
        </div>

        <button className="export-btn" onClick={exportPNG}>Export Texture PNG</button>

        {/* SAVE + CART */}
        <button className="save-btn" onClick={saveDesign}>Save Design</button>
        <button className="cart-btn" onClick={addToCart}>Add to Cart</button>
      </div>

      {/* Draw modal */}
      {showDraw && (
        <div className="draw-modal">
          <canvas ref={drawRef} width={512} height={512} className="draw-canvas"
            onPointerDown={startDraw} onPointerMove={drawDot} onPointerUp={endDraw} onPointerLeave={endDraw} />
          <div className="row">
            <button onClick={saveDraw}>Save</button>
            <button onClick={clearDraw}>Clear</button>
            <button onClick={() => setShowDraw(false)}>Cancel</button>
          </div>
        </div>
      )}
    </aside>
  );
}
