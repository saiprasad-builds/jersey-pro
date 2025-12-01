import React from "react";
import CustomizerPanel from "../components/CustomizerPanel";
import Mainscene from "../scene/Mainscene";
import "../scene/scene.css";     // ✅ THIS IS CORRECT

export default function Customize() {
  return (
    <div className="customize-page">
      <CustomizerPanel />

      <div className="viewer">
        <div className="canvas-wrapper">
          <Mainscene />
        </div>
      </div>
    </div>
  );
}
