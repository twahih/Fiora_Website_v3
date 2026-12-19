/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { SPATIAL_COLORS } from '../config/theme.ts';
import { makeBrandRingGradientTexture } from './BrandSculptures.tsx';
import { WorldCallout } from './WorldCallout.tsx';

interface FioraCoreProps {
  reducedMotion: boolean;
  isActive: boolean;
  dimmed?: boolean;
  onSelect: () => void;
}

function setPointer(on: boolean): void {
  if (typeof document !== 'undefined') document.body.style.cursor = on ? 'pointer' : 'auto';
}

function createFioraFGeometries(): {
  topWing: THREE.ExtrudeGeometry;
  bottomArm: THREE.ExtrudeGeometry;
} {
  // Normalized UV mapper so the diagonal blue->cyan->teal gradient spans smoothly across both wings
  const applyNormalizedUVs = (geo: THREE.ExtrudeGeometry) => {
    const pos = geo.getAttribute('position');
    const uv = new Float32Array(pos.count * 2);
    const minX = -0.68;
    const maxX = 0.68;
    const minY = -0.74;
    const maxY = 0.74;
    const spanX = maxX - minX;
    const spanY = maxY - minY;

    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      uv[i * 2] = THREE.MathUtils.clamp((x - minX) / spanX, 0, 1);
      uv[i * 2 + 1] = THREE.MathUtils.clamp((y - minY) / spanY, 0, 1);
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  };

  // Upper swept wing of the attached F mark
  const topShape = new THREE.Shape();
  topShape.moveTo(-0.64, 0.14);
  topShape.bezierCurveTo(-0.65, 0.50, -0.45, 0.71, -0.10, 0.71);
  topShape.lineTo(0.66, 0.71);
  topShape.bezierCurveTo(0.67, 0.42, 0.50, 0.25, 0.20, 0.25);
  topShape.lineTo(-0.22, 0.25);
  topShape.bezierCurveTo(-0.42, 0.25, -0.56, 0.20, -0.64, 0.14);

  // Lower swept L-stem & crossbar of the attached F mark
  const bottomShape = new THREE.Shape();
  bottomShape.moveTo(-0.64, -0.72);
  bottomShape.lineTo(-0.64, -0.14);
  bottomShape.bezierCurveTo(-0.64, 0.08, -0.48, 0.16, -0.22, 0.16);
  bottomShape.lineTo(0.46, 0.16);
  bottomShape.bezierCurveTo(0.47, -0.09, 0.31, -0.25, 0.02, -0.25);
  bottomShape.lineTo(-0.22, -0.25);
  bottomShape.lineTo(-0.22, -0.45);
  bottomShape.bezierCurveTo(-0.22, -0.64, -0.37, -0.72, -0.64, -0.72);

  const extrudeSettings: THREE.ExtrudeGeometryOptions = {
    depth: 0.15,
    bevelEnabled: true,
    bevelThickness: 0.036,
    bevelSize: 0.022,
    bevelSegments: 5,
    curveSegments: 32,
  };

  const topWing = new THREE.ExtrudeGeometry(topShape, extrudeSettings);
  topWing.translate(0, 0, -0.075);
  topWing.computeVertexNormals();
  applyNormalizedUVs(topWing);

  const bottomArm = new THREE.ExtrudeGeometry(bottomShape, extrudeSettings);
  bottomArm.translate(0, 0, -0.075);
  bottomArm.computeVertexNormals();
  applyNormalizedUVs(bottomArm);

  return { topWing, bottomArm };
}

function makeFioraFGradientTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Deep cobalt at bottom-left -> bright cyan center -> mint-teal at top-right
    const grad = ctx.createLinearGradient(0, size, size, 0);
    grad.addColorStop(0.0, '#1668E8');
    grad.addColorStop(0.36, '#0D94E0');
    grad.addColorStop(0.68, '#0BBBC8');
    grad.addColorStop(1.0, '#14E0B5');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * FIORA CORE — Sculptural 3D beveled F monogram matching `fiora_F_mark_878f0236.png`,
 * suspended inside a crystal-clear optical sphere and framed by a sleek luminous O-ring.
 */
export function FioraCore({ reducedMotion, isActive, dimmed = false, onSelect }: FioraCoreProps) {
  const groupRef = useRef<THREE.Group>(null);
  const fMarkRef = useRef<THREE.Group>(null);
  const oRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);

  const brandRingTex = useMemo(() => makeBrandRingGradientTexture(), []);
  const fGradientTex = useMemo(() => makeFioraFGradientTexture(), []);
  const fGeometries = useMemo(() => createFioraFGeometries(), []);

  const haloTexture = useMemo(() => {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const half = size / 2;
      const grad = ctx.createRadialGradient(half, half, 6, half, half, half);
      grad.addColorStop(0, 'rgba(13, 211, 188, 0.44)');
      grad.addColorStop(0.34, 'rgba(22, 104, 232, 0.22)');
      grad.addColorStop(0.7, 'rgba(11, 166, 212, 0.06)');
      grad.addColorStop(1, 'rgba(7, 13, 23, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, []);

  useEffect(() => {
    return () => {
      brandRingTex.dispose();
      fGradientTex.dispose();
      haloTexture.dispose();
      fGeometries.topWing.dispose();
      fGeometries.bottomArm.dispose();
    };
  }, [brandRingTex, fGradientTex, haloTexture, fGeometries]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    const breath = (isActive ? 1.05 : 1.0) + Math.sin(t * 1.1) * 0.035;

    if (haloRef.current) haloRef.current.scale.setScalar(breath);
    // Keep the 3D F facing forward with a calm, poised living sway (never backwards)
    if (fMarkRef.current) {
      fMarkRef.current.rotation.y = Math.sin(t * 0.48) * 0.16;
      fMarkRef.current.rotation.x = Math.sin(t * 0.34) * 0.04;
      fMarkRef.current.position.y = Math.sin(t * 0.95) * 0.04;
    }
    if (oRingRef.current) {
      oRingRef.current.rotation.z += delta * 0.14;
      oRingRef.current.rotation.y = Math.sin(t * 0.3) * 0.18;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z += delta * 0.18;
      innerRingRef.current.rotation.x = Math.sin(t * 0.28) * 0.16 + Math.PI / 3;
    }
    if (outerRingRef.current) outerRingRef.current.rotation.y -= delta * 0.1;
  });

  const handleClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    onSelect();
  };

  return (
    <group ref={groupRef} position={[0, 0.35, 0]}>
      {/* Generous invisible hit sphere for reliable core clicking */}
      <mesh
        onClick={handleClick}
        onPointerOver={() => setPointer(true)}
        onPointerOut={() => setPointer(false)}
      >
        <sphereGeometry args={[1.85, 16, 16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Beveled 3D FIORA F monogram matching `fiora_F_mark_878f0236.png` */}
      <group ref={fMarkRef} scale={dimmed ? 0.72 : 0.86} raycast={() => null}>
        <mesh geometry={fGeometries.topWing}>
          <meshPhysicalMaterial
            map={fGradientTex}
            color="#FFFFFF"
            emissive="#0BA8B8"
            emissiveIntensity={isActive ? 0.42 : dimmed ? 0.08 : 0.26}
            transparent={dimmed}
            opacity={dimmed ? 0.36 : 1}
            roughness={0.14}
            metalness={0.22}
            clearcoat={1}
            clearcoatRoughness={0.08}
          />
        </mesh>
        <mesh geometry={fGeometries.bottomArm}>
          <meshPhysicalMaterial
            map={fGradientTex}
            color="#FFFFFF"
            emissive="#0E6EC4"
            emissiveIntensity={isActive ? 0.38 : dimmed ? 0.08 : 0.24}
            transparent={dimmed}
            opacity={dimmed ? 0.36 : 1}
            roughness={0.14}
            metalness={0.22}
            clearcoat={1}
            clearcoatRoughness={0.08}
          />
        </mesh>
      </group>

      {/* Clear optical glass sphere encapsulating the 3D F */}
      <mesh raycast={() => null}>
        <sphereGeometry args={[dimmed ? 0.94 : 1.08, 40, 40]} />
        <meshPhysicalMaterial
          color="#C8E8FF"
          transparent
          opacity={dimmed ? 0.04 : 0.11}
          roughness={0.05}
          metalness={0.05}
          clearcoat={1}
          clearcoatRoughness={0.04}
          depthWrite={false}
        />
      </mesh>

      {/* Sleek thinner FIORA gradient O-ring acting as an aperture frame around the 3D F */}
      <mesh ref={oRingRef} raycast={() => null}>
        <torusGeometry args={[dimmed ? 1.24 : 1.42, dimmed ? 0.09 : 0.115, 28, 96]} />
        <meshPhysicalMaterial
          map={brandRingTex}
          color="#FFFFFF"
          emissive="#0BA6D4"
          emissiveIntensity={isActive ? 0.48 : dimmed ? 0.1 : 0.28}
          transparent={dimmed}
          opacity={dimmed ? 0.32 : 1}
          roughness={0.18}
          metalness={0.32}
          clearcoat={1}
          clearcoatRoughness={0.08}
        />
      </mesh>

      <WorldCallout
        id="universe"
        position={[0, 2.35, 0]}
        isActive={isActive}
        isGiant
        hidden={!isActive}
      />

      <mesh ref={innerRingRef} rotation={[Math.PI / 3, 0.2, 0]} raycast={() => null}>
        <torusGeometry args={[2.55, 0.022, 24, 96]} />
        <meshBasicMaterial color={SPATIAL_COLORS.brandCyan} transparent opacity={isActive ? 0.38 : dimmed ? 0.08 : 0.2} />
      </mesh>

      <mesh ref={outerRingRef} rotation={[Math.PI / 2, 0, 0]} raycast={() => null}>
        <torusGeometry args={[3.45, 0.02, 24, 96]} />
        <meshBasicMaterial color={SPATIAL_COLORS.neutralLight} transparent opacity={isActive ? 0.32 : dimmed ? 0.07 : 0.2} />
      </mesh>

      <mesh
        ref={haloRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.5, 0]}
        raycast={() => null}
      >
        <planeGeometry args={[14, 14]} />
        <meshBasicMaterial
          map={haloTexture}
          transparent
          opacity={isActive ? 0.8 : dimmed ? 0.24 : 0.64}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <pointLight
        color={SPATIAL_COLORS.brandCyan}
        intensity={isActive ? 22 : dimmed ? 6 : 16}
        distance={44}
        decay={1.45}
      />
    </group>
  );
}
