import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";

export default function Tshirt({
  canvasRef,
  url = "/models/newuv.glb",
  garment,
  onPlace,
  onReady,
  textureRevisionRef,
}) {
  const gltf = useGLTF(url);
  const texture = useMemo(() => {
    const canvas = canvasRef?.current;
    if (!canvas) return null;

    const tex = new THREE.CanvasTexture(canvas);
    tex.flipY = false;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = 16;
    return tex;
  }, [canvasRef]);

  const lastTextureRevision = useRef(-1);
  useFrame(() => {
    if (
      texture &&
      textureRevisionRef &&
      lastTextureRevision.current !== textureRevisionRef.current
    ) {
      // Three.js uploads the canvas only after its needsUpdate flag changes.
      // eslint-disable-next-line react-hooks/immutability
      texture.needsUpdate = true;
      lastTextureRevision.current = textureRevisionRef.current;
    }
  });

  useEffect(() => () => texture?.dispose(), [texture]);

  const model = useMemo(() => {
    if (!gltf?.scene || !texture) return null;
    const model = gltf.scene.clone(true);

    model.traverse((child) => {
      if (!child.isMesh) return;

      child.geometry = child.geometry.clone();
      const position = child.geometry.getAttribute("position");
      const uv = child.geometry.getAttribute("uv");
      if (garment?.projectionBounds && position && uv) {
        const { x, y } = garment.projectionBounds;
        const xRange = x[1] - x[0] || 1;
        const yRange = y[1] - y[0] || 1;
        for (let i = 0; i < uv.count; i++) {
          const u = THREE.MathUtils.clamp((position.getX(i) - x[0]) / xRange, 0, 1);
          const v = THREE.MathUtils.clamp((position.getY(i) - y[0]) / yRange, 0, 1);
          const side = position.getZ(i) < 0 ? 1 : 0;
          uv.setXY(i, side * 0.5 + u * 0.5, v);
        }
        uv.needsUpdate = true;
      }

      const originalMaterials = Array.isArray(child.material)
        ? child.material
        : [child.material];
      const materials = originalMaterials.map((original) => {
        const material = original.clone();
        const usesDesignTexture =
          !garment ||
          garment.textureMaterials?.includes(material.name) ||
          garment.textureMeshes?.includes(child.name);
        if (usesDesignTexture) {
          material.map = texture;
          material.color.set("#ffffff");
          material.needsUpdate = true;
        }
        return material;
      });
      child.material = Array.isArray(child.material) ? materials : materials[0];
    });

    model.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxAxis = Math.max(size.x, size.y, size.z) || 1;
    const targetSize = 1;
    const s = targetSize / maxAxis;
    model.scale.setScalar(s);
    model.position.y = -box.min.y * s;

    return model;
  }, [gltf, garment, texture]);

  useEffect(() => {
    if (model) onReady?.();
  }, [model, onReady]);

  useEffect(() => () => {
    model?.traverse((child) => {
      if (!child.isMesh) return;
      child.geometry.dispose();
      const materials = Array.isArray(child.material)
        ? child.material
        : [child.material];
      materials.forEach((material) => material.dispose());
    });
  }, [model]);

  return model && (
    <group
      onPointerDown={(e) => {
        if (!onPlace || !e.uv) return;
        e.stopPropagation();
        onPlace(e.uv);
      }}
      onPointerMove={(e) => {
        if (!onPlace || !e.uv || e.buttons !== 1) return;
        e.stopPropagation();
        onPlace(e.uv);
      }}
    >
      <primitive object={model} />
    </group>
  );
}
