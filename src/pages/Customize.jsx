import { lazy, Suspense } from "react";
import ConfiguratorSteps from "../components/ConfiguratorSteps";
import CustomizerPanel from "../components/CustomizerPanel";
import "../scene/scene.css";

const Mainscene = lazy(() => import("../scene/Mainscene"));

export default function Customize() {
  return (
    <div className="customize-page">
      <ConfiguratorSteps />
      <Suspense fallback={<div className="viewer" role="status">Loading 3D designer...</div>}>
        <Mainscene />
      </Suspense>
      <CustomizerPanel />
    </div>
  );
}
