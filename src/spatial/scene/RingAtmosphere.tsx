/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { SPATIAL_COLORS } from '../config/theme.ts';

interface RingAtmosphereProps {
  reducedMotion: boolean;
}

function makeWellTexture(rgb: string, alpha: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 4, half, half, half);
    grad.addColorStop(0, `rgba(${rgb}, ${alpha})`);
    grad.addColorStop(0.45, `rgba(${rgb}, ${alpha * 0.35})`);
    grad.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function RingAtmosphere({ reducedMotion }: RingAtmosphereProps) {
  const starGroupRef = useRef<THREE.Group>(null);

  const {
    coolGeo,
    coolMat,
    accentGeo,
    accentMat,
    azimuthGeo,
    irisWellTex,
    strataWellTex,
  } = useMemo(() => {
    const coolCount = 340;
    const coolPos = new Float32Array(coolCount * 3);
    for (let i = 0; i < coolCount; i += 1) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / coolCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const radius = 25 + (i % 13) * 3.6;
      coolPos[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      coolPos[i * 3 + 1] = radius * Math.cos(phi) * 0.85;
      coolPos[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
    }
    const cGeo = new THREE.BufferGeometry();
    cGeo.setAttribute('position', new THREE.BufferAttribute(coolPos, 3));
    const cMat = new THREE.PointsMaterial({
      color: SPATIAL_COLORS.neutralLight,
      size: 0.15,
      transparent: true,
      opacity: 0.52,
      sizeAttenuation: true,
      depthWrite: false,
    });

    const accentCount = 96;
    const accPos = new Float32Array(accentCount * 3);
    const accCols = new Float32Array(accentCount * 3);
    const cIris = new THREE.Color(SPATIAL_COLORS.brandTeal);
    const cStrata = new THREE.Color(SPATIAL_COLORS.brandBlue);

    for (let i = 0; i < accentCount; i += 1) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / accentCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * (i + 17);
      const radius = 20 + (i % 9) * 2.8;
      const x = radius * Math.sin(phi) * Math.cos(theta);
      accPos[i * 3] = x;
      accPos[i * 3 + 1] = radius * Math.cos(phi) * 0.78;
      accPos[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

      const col = x >= 0 ? cStrata : cIris;
      accCols[i * 3] = col.r;
      accCols[i * 3 + 1] = col.g;
      accCols[i * 3 + 2] = col.b;
    }
    const aGeo = new THREE.BufferGeometry();
    aGeo.setAttribute('position', new THREE.BufferAttribute(accPos, 3));
    aGeo.setAttribute('color', new THREE.BufferAttribute(accCols, 3));
    const aMat = new THREE.PointsMaterial({
      size: 0.24,
      vertexColors: true,
      transparent: true,
      opacity: 0.68,
      sizeAttenuation: true,
      depthWrite: false,
    });

    const spokes = 12;
    const lineVerts = new Float32Array(spokes * 6);
    for (let i = 0; i < spokes; i += 1) {
      const a = (i / spokes) * Math.PI * 2;
      const base = i * 6;
      lineVerts[base] = Math.cos(a) * 5;
      lineVerts[base + 1] = -3.8;
      lineVerts[base + 2] = Math.sin(a) * 5;
      lineVerts[base + 3] = Math.cos(a) * 34;
      lineVerts[base + 4] = -3.8;
      lineVerts[base + 5] = Math.sin(a) * 34;
    }
    const azGeo = new THREE.BufferGeometry();
    azGeo.setAttribute('position', new THREE.BufferAttribute(lineVerts, 3));

    return {
      coolGeo: cGeo,
      coolMat: cMat,
      accentGeo: aGeo,
      accentMat: aMat,
      azimuthGeo: azGeo,
      irisWellTex: makeWellTexture('13, 211, 188', 0.28),
      strataWellTex: makeWellTexture('18, 128, 224', 0.26),
    };
  }, []);

  useEffect(() => {
    return () => {
      coolGeo.dispose();
      coolMat.dispose();
      accentGeo.dispose();
      accentMat.dispose();
      azimuthGeo.dispose();
      irisWellTex.dispose();
      strataWellTex.dispose();
    };
  }, [coolGeo, coolMat, accentGeo, accentMat, azimuthGeo, irisWellTex, strataWellTex]);

  useFrame((_, rawDelta) => {
    if (reducedMotion || !starGroupRef.current) return;
    starGroupRef.current.rotation.y += Math.min(rawDelta, 0.05) * 0.012;
  });

  return (
    <group>
      <group ref={starGroupRef}>
        <points geometry={coolGeo} material={coolMat} />
        <points geometry={accentGeo} material={accentMat} />
      </group>

      {/* Dual-pole Iris teal & Strata amber observatory horizon light wells */}
      <mesh position={[-12, -3.75, 4]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <planeGeometry args={[28, 28]} />
        <meshBasicMaterial map={irisWellTex} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh position={[12, -3.75, 4]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <planeGeometry args={[28, 28]} />
        <meshBasicMaterial map={strataWellTex} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>

      {/* Polar horizon telemetry rings & nadir arc */}
      {[9, 15, 22, 30].map((r, i) => (
        <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.8, 0]} raycast={() => null}>
          <ringGeometry args={[r, r + 0.055, 96]} />
          <meshBasicMaterial color={SPATIAL_COLORS.neutral} transparent opacity={0.14 - i * 0.02} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <lineSegments geometry={azimuthGeo}>
        <lineBasicMaterial color={SPATIAL_COLORS.neutral} transparent opacity={0.1} />
      </lineSegments>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -7.2, 0]} raycast={() => null}>
        <ringGeometry args={[17.5, 17.64, 96]} />
        <meshBasicMaterial color={SPATIAL_COLORS.iris} transparent opacity={0.16} side={THREE.DoubleSide} />
      </mesh>

      {!reducedMotion && (
        <group>
          <mesh rotation={[0, 0, 0]} raycast={() => null}>
            <torusGeometry args={[29, 0.022, 8, 128]} />
            <meshBasicMaterial color={SPATIAL_COLORS.neutral} transparent opacity={0.09} />
          </mesh>
          <mesh rotation={[0, Math.PI / 2, 0]} raycast={() => null}>
            <torusGeometry args={[29, 0.022, 8, 128]} />
            <meshBasicMaterial color={SPATIAL_COLORS.neutral} transparent opacity={0.09} />
          </mesh>
        </group>
      )}
    </group>
  );
}
