import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";

export default function Tshirt({ canvasRef, url = "/models/newuv.glb", onPlace }) {
  const group = useRef();
  const gltf = useGLTF(url);

  // create and keep a single texture instance when canvas becomes available
  const textureRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef?.current;
    if (!canvas) return;

    if (!textureRef.current) {
      const tex = new THREE.CanvasTexture(canvas);
      tex.flipY = false;
      tex.encoding = THREE.sRGBEncoding;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = 16;
      textureRef.current = tex;
    }
    textureRef.current.image = canvas;
    textureRef.current.needsUpdate = true;
  }, [canvasRef]);

  // keep needsUpdate toggling each RAF for smooth live updates
  useEffect(() => {
    let raf = null;
    const tick = () => {
      if (textureRef.current) textureRef.current.needsUpdate = true;
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => { if (raf) cancelAnimationFrame(raf); };
  }, []);

  // normalize model size and add to group once
  useEffect(() => {
    if (!gltf || !gltf.scene || !group.current) return;
    const model = gltf.scene;
    model.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxAxis = Math.max(size.x, size.y, size.z) || 1;
    const targetSize = 1;
    const s = targetSize / maxAxis;
    model.scale.setScalar(s);
    model.position.y = -box.min.y * s;

    if (!group.current.children.includes(model)) group.current.add(model);
  }, [gltf]);

  // apply single shared material (map updated later)
  useEffect(() => {
    const tex = textureRef.current || null;
    const baseMat = new THREE.MeshStandardMaterial({
      map: tex || null,
      roughness: 0.6,
      metalness: 0.05,
      side: THREE.DoubleSide,
    });

    if (!gltf || !gltf.scene) return;
    gltf.scene.traverse((child) => {
      if (child.isMesh) {
        child.material = baseMat;
        child.material.map = tex || null;
        child.material.needsUpdate = true;
      }
    });
  }, [gltf]);

  // when texture becomes available update materials
  useEffect(() => {
    const tex = textureRef.current;
    if (!tex || !gltf || !gltf.scene) return;
    gltf.scene.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material.map = tex;
        child.material.needsUpdate = true;
      }
    });
  }, [/* purposely empty: triggered when textureRef set */]);

  return (
    <group
      ref={group}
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
    />
  );
}
