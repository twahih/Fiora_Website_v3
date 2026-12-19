/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { SPATIAL_COLORS } from '../config/theme.ts';
import {
  computeIrisMetrics,
  DEFAULT_IRIS_DEMO,
  DEFAULT_STRATA_DEMO,
  type IrisDemoState,
  type StrataDemoState,
} from '../state/demoState.ts';

interface BrandSculptureProps {
  isActive: boolean;
  reducedMotion: boolean;
}

interface StrataSculptureProps extends BrandSculptureProps {
  demo?: StrataDemoState;
}

interface IrisSculptureProps extends BrandSculptureProps {
  demo?: IrisDemoState;
}

/**
 * Helper to create a rounded rectangle Shape with independent corner radii.
 * Order: bottom-left (bl), bottom-right (br), top-right (tr), top-left (tl).
 */
function createRoundedTileShape(
  width: number,
  height: number,
  rBL: number,
  rBR: number,
  rTR: number,
  rTL: number,
): THREE.Shape {
  const x = -width / 2;
  const y = -height / 2;
  const shape = new THREE.Shape();

  shape.moveTo(x + rBL, y);
  shape.lineTo(x + width - rBR, y);
  if (rBR > 0) shape.quadraticCurveTo(x + width, y, x + width, y + rBR);
  shape.lineTo(x + width, y + height - rTR);
  if (rTR > 0) shape.quadraticCurveTo(x + width, y + height, x + width - rTR, y + height);
  shape.lineTo(x + rTL, y + height);
  if (rTL > 0) shape.quadraticCurveTo(x, y + height, x, y + height - rTL);
  shape.lineTo(x, y + rBL);
  if (rBL > 0) shape.quadraticCurveTo(x, y, x + rBL, y);

  return shape;
}

function makeLinearGradientTexture(
  colorA: string,
  colorB: string,
  vertical = true,
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = vertical
      ? ctx.createLinearGradient(0, 0, 0, size)
      : ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, colorA);
    grad.addColorStop(1, colorB);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function makeBrandRingGradientTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 64;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0.0, '#1668E8');
    grad.addColorStop(0.24, '#0B99E3');
    grad.addColorStop(0.48, '#0DD3BC');
    grad.addColorStop(0.72, '#0A8FB5');
    grad.addColorStop(1.0, '#1668E8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

// Reusable module-scope math helpers (zero GC allocations per frame)
const _upVec = new THREE.Vector3(0, 1, 0);
const _ptA = new THREE.Vector3();
const _ptB = new THREE.Vector3();
const _segDir = new THREE.Vector3();
const _segMid = new THREE.Vector3();
const _colorCool = new THREE.Color('#4CD6F0');
const _colorStress = new THREE.Color('#F6B042');
const _colorMix = new THREE.Color();
const _colorTeal = new THREE.Color('#0DD3BC');

const BASE_GRAPH_PTS: Array<[number, number, number]> = [
  [-1.26, -0.58, 0.34],
  [-0.78, -0.58, 0.37],
  [-0.44, -0.14, 0.42],
  [0.0, -0.14, 0.45],
  [0.32, 0.04, 0.44],
  [0.68, 0.56, 0.4],
  [1.24, 0.56, 0.34],
];

// Sensitivity profile across the 7 connected nodes under hypothetical liquidity shock
const NODE_SHOCK_DELTA_Y = [0.06, -0.22, -0.36, -0.44, -0.52, -0.68, -0.78];

/**
 * STRATA 3D SCULPTURE — Deconstructed from `fiora_grid_mark_2ad3a548.png`:
 * - 2×2 chamfered architectural slabs that smoothly explode apart in 3D to reveal
 *   connected institutional data layers (Customers, Balance Sheet, Liquidity, Risk)
 * - Real-time stress-reactive 3D white node-graph whose dynamic nodes and connectors
 *   bend under hypothetical liquidity shock with zero per-frame allocations.
 */
export function StrataSculpture({
  isActive,
  reducedMotion,
  demo = DEFAULT_STRATA_DEMO,
}: StrataSculptureProps) {
  const pulseRef = useRef<THREE.Mesh>(null);
  const pulseMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const graphGroupRef = useRef<THREE.Group>(null);
  const tlRef = useRef<THREE.Group>(null);
  const blRef = useRef<THREE.Group>(null);
  const trRef = useRef<THREE.Group>(null);
  const brRef = useRef<THREE.Group>(null);
  const innerLatticeRef = useRef<THREE.Group>(null);
  const nodeRefs = useRef<Array<THREE.Group | null>>([]);
  const segRefs = useRef<Array<THREE.Mesh | null>>([]);
  const edgeMatRefs = useRef<Array<THREE.LineBasicMaterial | null>>([]);

  // Smoothed animation state refs (damped inside useFrame)
  const smoothShock = useRef(0);
  const smoothExplode = useRef(0);
  const pulsePhase = useRef(0);
  const curPts = useRef(
    BASE_GRAPH_PTS.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
  );

  const {
    tileTLGeo,
    tileBLGeo,
    tileTRGeo,
    tileBRGeo,
    edgeGeos,
    trTex,
    brTex,
    tlTex,
    blTex,
    backGraphTubeGeo,
  } = useMemo(() => {
    const tileSize = 1.02;
    const extrudeOpts: THREE.ExtrudeGeometryOptions = {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.045,
      bevelSegments: 4,
      curveSegments: 16,
    };

    const gTL = new THREE.ExtrudeGeometry(
      createRoundedTileShape(tileSize, tileSize, 0.04, 0.04, 0.04, 0.34),
      extrudeOpts,
    );
    const gBL = new THREE.ExtrudeGeometry(
      createRoundedTileShape(tileSize, tileSize, 0.04, 0.04, 0.04, 0.04),
      extrudeOpts,
    );
    const gTR = new THREE.ExtrudeGeometry(
      createRoundedTileShape(tileSize, tileSize, 0.04, 0.04, 0.04, 0.04),
      extrudeOpts,
    );
    const gBR = new THREE.ExtrudeGeometry(
      createRoundedTileShape(tileSize, tileSize, 0.04, 0.34, 0.04, 0.04),
      extrudeOpts,
    );

    gTL.center();
    gBL.center();
    gTR.center();
    gBR.center();

    const edges = [
      new THREE.EdgesGeometry(gTL, 24),
      new THREE.EdgesGeometry(gBL, 24),
      new THREE.EdgesGeometry(gTR, 24),
      new THREE.EdgesGeometry(gBR, 24),
    ];

    const tTL = makeLinearGradientTexture('#123963', '#0B223C', true);
    const tBL = makeLinearGradientTexture('#0E2C50', '#091A2E', true);
    const tTR = makeLinearGradientTexture('#10C9B2', '#078E96', true);
    const tBR = makeLinearGradientTexture('#0C98AE', '#0B5A9E', true);

    const backPath = new THREE.CurvePath<THREE.Vector3>();
    for (let i = 0; i < BASE_GRAPH_PTS.length - 1; i += 1) {
      const a = BASE_GRAPH_PTS[i];
      const b = BASE_GRAPH_PTS[i + 1];
      backPath.add(
        new THREE.LineCurve3(
          new THREE.Vector3(a[0], a[1], -a[2] + 0.04),
          new THREE.Vector3(b[0], b[1], -b[2] + 0.04),
        ),
      );
    }
    const backTube = new THREE.TubeGeometry(backPath, 48, 0.032, 10, false);

    return {
      tileTLGeo: gTL,
      tileBLGeo: gBL,
      tileTRGeo: gTR,
      tileBRGeo: gBR,
      edgeGeos: edges,
      trTex: tTR,
      brTex: tBR,
      tlTex: tTL,
      blTex: tBL,
      backGraphTubeGeo: backTube,
    };
  }, []);

  useEffect(() => {
    return () => {
      tileTLGeo.dispose();
      tileBLGeo.dispose();
      tileTRGeo.dispose();
      tileBRGeo.dispose();
      edgeGeos.forEach((e) => e.dispose());
      trTex.dispose();
      brTex.dispose();
      tlTex.dispose();
      blTex.dispose();
      backGraphTubeGeo.dispose();
    };
  }, [
    tileTLGeo,
    tileBLGeo,
    tileTRGeo,
    tileBRGeo,
    edgeGeos,
    trTex,
    brTex,
    tlTex,
    blTex,
    backGraphTubeGeo,
  ]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const dampLambda = reducedMotion ? 20 : 5.5;

    smoothShock.current = THREE.MathUtils.damp(smoothShock.current, demo.shock, dampLambda, dt);
    smoothExplode.current = THREE.MathUtils.damp(
      smoothExplode.current,
      demo.exploded ? 1 : 0,
      dampLambda,
      dt,
    );

    const s = smoothShock.current;
    const e = smoothExplode.current;
    const gap = 0.67 + e * 0.28;

    // 4 architectural slabs hold subtle 3D parallax even at rest, expanding cleanly when exploded
    if (tlRef.current) {
      tlRef.current.position.set(-gap, gap, -0.22 - e * 0.42 - s * 0.1);
    }
    if (blRef.current) {
      blRef.current.position.set(-gap, -gap - s * 0.08, -0.08 - e * 0.18 - s * 0.22);
    }
    if (trRef.current) {
      trRef.current.position.set(gap, gap - s * 0.05, 0.18 + e * 0.42 + s * 0.18);
    }
    if (brRef.current) {
      brRef.current.position.set(gap, -gap - s * 0.06, 0.04 + e * 0.16 + s * 0.08);
    }
    if (innerLatticeRef.current) {
      innerLatticeRef.current.scale.setScalar(0.94 + e * 0.2);
      innerLatticeRef.current.visible = true;
    }

    // Update dynamic edge tint toward warm amber when stress builds
    _colorMix.copy(_colorCool).lerp(_colorStress, Math.max(0, (s - 0.18) / 0.82));
    for (let i = 0; i < edgeMatRefs.current.length; i += 1) {
      const mat = edgeMatRefs.current[i];
      if (!mat) continue;
      if (i >= 2 || s > 0.35) {
        mat.color.copy(_colorMix);
      }
    }

    // Update 7 connected graph nodes + cylinder segment connectors in real time (zero GC)
    for (let i = 0; i < BASE_GRAPH_PTS.length; i += 1) {
      const base = BASE_GRAPH_PTS[i];
      const pt = curPts.current[i];
      const wave = reducedMotion ? 0 : Math.sin(t * (1.2 + s * 2.5) + i * 0.65) * 0.018 * (0.4 + s);
      pt.set(
        base[0] * (1 + e * 0.16),
        base[1] + NODE_SHOCK_DELTA_Y[i] * s + wave,
        base[2] + e * 0.44 + s * 0.06,
      );
      const nodeEl = nodeRefs.current[i];
      if (nodeEl) nodeEl.position.copy(pt);
    }

    for (let i = 0; i < BASE_GRAPH_PTS.length - 1; i += 1) {
      const seg = segRefs.current[i];
      if (!seg) continue;
      _ptA.copy(curPts.current[i]);
      _ptB.copy(curPts.current[i + 1]);
      _segDir.subVectors(_ptB, _ptA);
      const len = _segDir.length();
      _segMid.addVectors(_ptA, _ptB).multiplyScalar(0.5);
      seg.position.copy(_segMid);
      seg.scale.set(1, len, 1);
      if (len > 0.0001) {
        _segDir.normalize();
        seg.quaternion.setFromUnitVectors(_upVec, _segDir);
      }
    }

    // Traveling signal pulse accelerates under higher stress
    if (pulseRef.current && !reducedMotion) {
      pulsePhase.current = (pulsePhase.current + dt * (0.28 + s * 0.48)) % 1;
      const segFloat = pulsePhase.current * (BASE_GRAPH_PTS.length - 1);
      const idx = Math.min(BASE_GRAPH_PTS.length - 2, Math.floor(segFloat));
      const frac = segFloat - idx;
      pulseRef.current.position.lerpVectors(curPts.current[idx], curPts.current[idx + 1], frac);
      pulseRef.current.scale.setScalar(0.85 + Math.sin(pulsePhase.current * Math.PI) * (0.55 + s * 0.4));
    }
    if (pulseMatRef.current) {
      pulseMatRef.current.color.copy(_colorTeal).lerp(_colorStress, Math.max(0, (s - 0.25) / 0.75));
    }

    if (graphGroupRef.current && !reducedMotion) {
      graphGroupRef.current.position.z = Math.sin(t * 1.05) * 0.025;
    }
  });

  const edgeOpacity = isActive ? 0.62 : 0.36;
  const glowBoost = isActive ? 0.36 : 0.16;

  return (
    <group scale={1.18}>
      {/* Central machined datum frame holding the 4 slabs together */}
      <mesh position={[0, 0, -0.02]}>
        <boxGeometry args={[0.14, 1.88, 0.22]} />
        <meshStandardMaterial color="#0D223B" metalness={0.85} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0, -0.02]}>
        <boxGeometry args={[1.88, 0.14, 0.22]} />
        <meshStandardMaterial color="#0D223B" metalness={0.85} roughness={0.32} />
      </mesh>

      {/* Internal translucent data lattice revealed when layers are exploded */}
      <group ref={innerLatticeRef} visible={false} position={[0, 0, 0.04]}>
        <mesh>
          <planeGeometry args={[2.35, 2.35]} />
          <meshBasicMaterial
            color={SPATIAL_COLORS.brandCyan}
            transparent
            opacity={0.08}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 4]}>
          <ringGeometry args={[0.72, 0.74, 48]} />
          <meshBasicMaterial color={SPATIAL_COLORS.brandTeal} transparent opacity={0.42} side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[0, 0, 0]}>
          <ringGeometry args={[1.18, 1.195, 64]} />
          <meshBasicMaterial color={SPATIAL_COLORS.brandCyan} transparent opacity={0.28} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Top-Left Slab — Core Model (Luminous Deep Navy, rounded outer TL corner) */}
      <group ref={tlRef} position={[-0.62, 0.62, -0.1]}>
        <mesh geometry={tileTLGeo}>
          <meshPhysicalMaterial
            map={tlTex}
            color="#3572B8"
            emissive="#14457A"
            emissiveIntensity={isActive ? 0.62 : 0.42}
            metalness={0.38}
            roughness={0.24}
            clearcoat={0.92}
            clearcoatRoughness={0.14}
          />
        </mesh>
        <lineSegments geometry={edgeGeos[0]}>
          <lineBasicMaterial
            ref={(el) => {
              edgeMatRefs.current[0] = el;
            }}
            color="#62B2F5"
            transparent
            opacity={Math.max(edgeOpacity, 0.72)}
          />
        </lineSegments>
      </group>

      {/* Bottom-Left Slab — Balance Sheet (Luminous Deep Navy) */}
      <group ref={blRef} position={[-0.62, -0.62, -0.04]}>
        <mesh geometry={tileBLGeo}>
          <meshPhysicalMaterial
            map={blTex}
            color="#2C629E"
            emissive="#103866"
            emissiveIntensity={isActive ? 0.54 : 0.36}
            metalness={0.42}
            roughness={0.26}
            clearcoat={0.9}
            clearcoatRoughness={0.16}
          />
        </mesh>
        <lineSegments geometry={edgeGeos[1]}>
          <lineBasicMaterial
            ref={(el) => {
              edgeMatRefs.current[1] = el;
            }}
            color="#4FA1EC"
            transparent
            opacity={Math.max(edgeOpacity, 0.68)}
          />
        </lineSegments>
      </group>

      {/* Top-Right Slab — Liquidity (Luminous Teal) */}
      <group ref={trRef} position={[0.62, 0.62, 0.1]}>
        <mesh geometry={tileTRGeo}>
          <meshPhysicalMaterial
            map={trTex}
            color="#FFFFFF"
            emissive={SPATIAL_COLORS.brandTeal}
            emissiveIntensity={glowBoost}
            metalness={0.22}
            roughness={0.18}
            clearcoat={1}
            clearcoatRoughness={0.12}
          />
        </mesh>
        <lineSegments geometry={edgeGeos[2]}>
          <lineBasicMaterial
            ref={(el) => {
              edgeMatRefs.current[2] = el;
            }}
            color="#73F7E7"
            transparent
            opacity={isActive ? 0.8 : 0.5}
          />
        </lineSegments>
      </group>

      {/* Bottom-Right Slab — Risk & Scenario (Cerulean-to-Teal, rounded outer BR corner) */}
      <group ref={brRef} position={[0.62, -0.62, 0.02]}>
        <mesh geometry={tileBRGeo}>
          <meshPhysicalMaterial
            map={brTex}
            color="#FFFFFF"
            emissive={SPATIAL_COLORS.brandCyan}
            emissiveIntensity={glowBoost * 0.72}
            metalness={0.28}
            roughness={0.22}
            clearcoat={0.95}
            clearcoatRoughness={0.15}
          />
        </mesh>
        <lineSegments geometry={edgeGeos[3]}>
          <lineBasicMaterial
            ref={(el) => {
              edgeMatRefs.current[3] = el;
            }}
            color="#4CD6F0"
            transparent
            opacity={isActive ? 0.72 : 0.44}
          />
        </lineSegments>
      </group>

      {/* Dynamic Rising 3D White Connected Node-Graph Trajectory */}
      <group ref={graphGroupRef}>
        {BASE_GRAPH_PTS.slice(0, -1).map((_, i) => (
          <mesh
            key={`seg-${i}`}
            ref={(el) => {
              segRefs.current[i] = el;
            }}
          >
            <cylinderGeometry args={[0.048, 0.048, 1, 10]} />
            <meshPhysicalMaterial
              color={SPATIAL_COLORS.strataGraphWhite}
              emissive="#D6F4FF"
              emissiveIntensity={isActive ? 0.92 : 0.6}
              roughness={0.12}
              clearcoat={1}
            />
          </mesh>
        ))}

        {BASE_GRAPH_PTS.map((pt, i) => (
          <group
            key={`node-${i}`}
            position={pt}
            ref={(el) => {
              nodeRefs.current[i] = el;
            }}
          >
            {/* Dark navy collar ring matching the crisp outline on the Strata icon */}
            <mesh>
              <sphereGeometry args={[0.142, 20, 20]} />
              <meshStandardMaterial color="#0A223D" metalness={0.7} roughness={0.28} />
            </mesh>
            {/* Glowing white data node core */}
            <mesh position={[0, 0, 0.015]}>
              <sphereGeometry args={[0.102, 20, 20]} />
              <meshPhysicalMaterial
                color={SPATIAL_COLORS.strataGraphWhite}
                emissive={i >= 5 ? '#B6FFF5' : '#EEF6FF'}
                emissiveIntensity={isActive ? 1.05 : 0.72}
                roughness={0.08}
                clearcoat={1}
              />
            </mesh>
          </group>
        ))}

        {/* Live traveling signal pulse climbing bottom-left -> top-right */}
        <mesh ref={pulseRef} position={BASE_GRAPH_PTS[0]}>
          <sphereGeometry args={[0.13, 16, 16]} />
          <meshBasicMaterial
            ref={pulseMatRef}
            color={SPATIAL_COLORS.brandTeal}
            transparent
            opacity={isActive ? 0.92 : 0.68}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Rear subtle echo of the trajectory for 360° orbit depth */}
      <mesh geometry={backGraphTubeGeo}>
        <meshBasicMaterial color={SPATIAL_COLORS.brandCyan} transparent opacity={0.34} />
      </mesh>
    </group>
  );
}

function ArcSegment({
  radius,
  tube,
  startAngle,
  arcLength,
  color,
  emissive,
  emissiveIntensity,
  z = 0,
}: {
  radius: number;
  tube: number;
  startAngle: number;
  arcLength: number;
  color: string;
  emissive: string;
  emissiveIntensity: number;
  z?: number;
}) {
  const startCap: [number, number, number] = [
    Math.cos(startAngle) * radius,
    Math.sin(startAngle) * radius,
    0,
  ];
  const endAngle = startAngle + arcLength;
  const endCap: [number, number, number] = [
    Math.cos(endAngle) * radius,
    Math.sin(endAngle) * radius,
    0,
  ];

  return (
    <group position={[0, 0, z]}>
      <mesh rotation={[0, 0, startAngle]}>
        <torusGeometry args={[radius, tube, 20, 48, arcLength]} />
        <meshPhysicalMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
          metalness={0.28}
          roughness={0.18}
          clearcoat={0.95}
          clearcoatRoughness={0.1}
        />
      </mesh>
      <mesh position={startCap}>
        <sphereGeometry args={[tube, 14, 14]} />
        <meshPhysicalMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
          metalness={0.28}
          roughness={0.18}
          clearcoat={0.95}
        />
      </mesh>
      <mesh position={endCap}>
        <sphereGeometry args={[tube, 14, 14]} />
        <meshPhysicalMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
          metalness={0.28}
          roughness={0.18}
          clearcoat={0.95}
        />
      </mesh>
    </group>
  );
}

const MAX_IRIS_AGENTS = 26;

/**
 * IRIS 3D SCULPTURE — Deconstructed from `app-tile-512_2761330f.png`:
 * - Floating blue-to-teal optical reticle gimbal around warm amber focal cube
 * - Meaningful embedded spatial-intelligence demonstration (zero raw footage!):
 *   - 4 translucent operational zone quadrants (Zone B glows amber under peak dwell)
 *   - Up to 26 anonymous geometric agent flow dots moving along smooth zone curves
 *   - Layer toggle filters Zones vs. Flow Trails vs. All
 */
export function IrisSculpture({
  isActive,
  reducedMotion,
  demo = DEFAULT_IRIS_DEMO,
}: IrisSculptureProps) {
  const innerArcsRef = useRef<THREE.Group>(null);
  const outerArcsRef = useRef<THREE.Group>(null);
  const coreCubeRef = useRef<THREE.Mesh>(null);
  const tickRingRef = useRef<THREE.Group>(null);
  const agentRefs = useRef<Array<THREE.Mesh | null>>([]);
  const zoneBMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const metrics = computeIrisMetrics(demo.density);
  const showZones = demo.layer === 'all' || demo.layer === 'zones';
  const showFlow = demo.layer === 'all' || demo.layer === 'flow';

  const coreGeo = useMemo(() => {
    const s = 0.54;
    const g = new THREE.ExtrudeGeometry(
      createRoundedTileShape(s, s, 0.06, 0.06, 0.06, 0.06),
      {
        depth: 0.34,
        bevelEnabled: true,
        bevelThickness: 0.06,
        bevelSize: 0.055,
        bevelSegments: 4,
      },
    );
    g.center();
    return g;
  }, []);

  // Deterministic orbital flow definitions for anonymous agent dots
  const agentSeeds = useMemo(() => {
    return Array.from({ length: MAX_IRIS_AGENTS }, (_, i) => ({
      radius: 0.62 + (i % 5) * 0.14,
      speed: 0.38 + (i % 4) * 0.16,
      phase: (i / MAX_IRIS_AGENTS) * Math.PI * 2,
      zAmp: 0.14 + (i % 3) * 0.08,
      dir: i % 3 === 0 ? -1 : 1,
      isAmberZone: i % 4 === 1,
    }));
  }, []);

  useEffect(() => () => coreGeo.dispose(), [coreGeo]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;

    if (!reducedMotion) {
      if (innerArcsRef.current) {
        innerArcsRef.current.rotation.z += dt * (isActive ? 0.36 : 0.18);
        innerArcsRef.current.rotation.x = Math.sin(t * 0.55) * 0.08;
      }
      if (outerArcsRef.current) {
        outerArcsRef.current.rotation.z -= dt * (isActive ? 0.2 : 0.1);
        outerArcsRef.current.rotation.y = Math.cos(t * 0.45) * 0.07;
      }
      if (coreCubeRef.current) {
        const pulseAmt = metrics.alertActive ? 0.08 : 0.04;
        coreCubeRef.current.scale.setScalar(1 + Math.sin(t * (metrics.alertActive ? 3.2 : 2.1)) * pulseAmt);
      }
      if (tickRingRef.current) {
        tickRingRef.current.rotation.y = Math.sin(t * 0.35) * 0.06;
      }

      // Move anonymous structured flow observations through the aperture quadrants
      for (let i = 0; i < MAX_IRIS_AGENTS; i += 1) {
        const dot = agentRefs.current[i];
        if (!dot) continue;
        const active = showFlow && i < metrics.activeAgents;
        dot.visible = active;
        if (!active) continue;
        const seed = agentSeeds[i];
        const a = seed.phase + t * seed.speed * metrics.speedMultiplier * seed.dir;
        const r = seed.radius + Math.sin(t * 1.1 + seed.phase) * 0.07;
        dot.position.set(
          Math.cos(a) * r,
          Math.sin(a) * r,
          Math.sin(a * 2 + seed.phase) * seed.zAmp + 0.12,
        );
      }
    }

    if (zoneBMatRef.current) {
      const targetOpacity = metrics.alertActive
        ? 0.26 + Math.sin(t * 3.0) * 0.08
        : isActive
          ? 0.14
          : 0.07;
      zoneBMatRef.current.opacity = targetOpacity;
    }
  });

  const em = isActive ? 0.68 : 0.38;

  return (
    <group scale={1.18}>
      {/* Volumetric gimbal halo rings */}
      <mesh position={[0, 0, -0.16]}>
        <torusGeometry args={[1.38, 0.022, 12, 80]} />
        <meshBasicMaterial color={SPATIAL_COLORS.brandTeal} transparent opacity={0.18} />
      </mesh>
      <mesh rotation={[0.42, 0.5, 0]}>
        <torusGeometry args={[1.65, 0.016, 10, 72]} />
        <meshBasicMaterial color={SPATIAL_COLORS.brandBlue} transparent opacity={0.22} />
      </mesh>

      {/* Illustrative 4-quadrant spatial zone overlay (Zone B highlights amber under peak dwell) */}
      {showZones && (
        <group position={[0, 0, 0.06]}>
          {/* Zone A (Top-Left) */}
          <mesh rotation={[0, 0, Math.PI * 0.52]}>
            <ringGeometry args={[0.56, 1.24, 24, 1, 0, Math.PI * 0.44]} />
            <meshBasicMaterial color={SPATIAL_COLORS.brandBlue} transparent opacity={isActive ? 0.11 : 0.05} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
          {/* Zone B (Top-Right — busy dwell zone) */}
          <mesh rotation={[0, 0, Math.PI * 0.02]}>
            <ringGeometry args={[0.56, 1.24, 24, 1, 0, Math.PI * 0.44]} />
            <meshBasicMaterial
              ref={zoneBMatRef}
              color={metrics.alertActive ? SPATIAL_COLORS.irisCoreAmber : SPATIAL_COLORS.brandTeal}
              transparent
              opacity={0.12}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          {/* Zone C (Bottom-Left) */}
          <mesh rotation={[0, 0, Math.PI * 1.02]}>
            <ringGeometry args={[0.56, 1.24, 24, 1, 0, Math.PI * 0.44]} />
            <meshBasicMaterial color={SPATIAL_COLORS.brandCyan} transparent opacity={isActive ? 0.1 : 0.04} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
          {/* Zone D (Bottom-Right) */}
          <mesh rotation={[0, 0, Math.PI * 1.52]}>
            <ringGeometry args={[0.56, 1.24, 24, 1, 0, Math.PI * 0.44]} />
            <meshBasicMaterial color={SPATIAL_COLORS.brandTeal} transparent opacity={isActive ? 0.1 : 0.04} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        </group>
      )}

      {/* Anonymous structured flow observation dots (zero video/faces) */}
      <group>
        {agentSeeds.map((seed, i) => (
          <mesh
            key={`agent-${i}`}
            ref={(el) => {
              agentRefs.current[i] = el;
            }}
            visible={showFlow && i < metrics.activeAgents}
          >
            <sphereGeometry args={[metrics.alertActive && seed.isAmberZone ? 0.048 : 0.036, 10, 10]} />
            <meshBasicMaterial
              color={
                metrics.alertActive && seed.isAmberZone
                  ? SPATIAL_COLORS.irisCoreAmber
                  : '#9FFBF0'
              }
              transparent
              opacity={isActive ? 0.92 : 0.58}
            />
          </mesh>
        ))}
      </group>

      {/* Iconic Central Warm Amber Focal Cube */}
      <mesh ref={coreCubeRef} geometry={coreGeo} position={[0, 0, 0.04]}>
        <meshPhysicalMaterial
          color={SPATIAL_COLORS.irisCoreAmber}
          emissive="#FF9C1A"
          emissiveIntensity={metrics.alertActive ? 1.35 : isActive ? 1.1 : 0.78}
          roughness={0.12}
          metalness={0.15}
          clearcoat={1}
          clearcoatRoughness={0.08}
        />
      </mesh>

      {/* Subtle dark optical lens backing */}
      <mesh position={[0, 0, -0.06]}>
        <sphereGeometry args={[0.54, 28, 28]} />
        <meshPhysicalMaterial
          color="#061423"
          transparent
          opacity={0.42}
          roughness={0.08}
          clearcoat={1}
          depthWrite={false}
        />
      </mesh>

      {/* Middle Segmented Aperture Ring */}
      <group ref={innerArcsRef} position={[0, 0, 0.1]}>
        <ArcSegment
          radius={0.86}
          tube={0.062}
          startAngle={Math.PI * 0.96}
          arcLength={Math.PI * 0.86}
          color="#1686EA"
          emissive="#0E72D8"
          emissiveIntensity={em}
        />
        <ArcSegment
          radius={0.86}
          tube={0.062}
          startAngle={-Math.PI * 0.12}
          arcLength={Math.PI * 0.56}
          color="#0EC4C7"
          emissive={SPATIAL_COLORS.brandTeal}
          emissiveIntensity={em * 1.05}
        />
        <ArcSegment
          radius={0.86}
          tube={0.062}
          startAngle={Math.PI * 0.6}
          arcLength={Math.PI * 0.24}
          color="#0FA3D8"
          emissive={SPATIAL_COLORS.brandCyan}
          emissiveIntensity={em}
        />
      </group>

      {/* Outer Segmented Reticle Ring */}
      <group ref={outerArcsRef} position={[0, 0, -0.04]}>
        <ArcSegment
          radius={1.36}
          tube={0.105}
          startAngle={-Math.PI * 0.2}
          arcLength={Math.PI * 0.62}
          color={SPATIAL_COLORS.brandTeal}
          emissive={SPATIAL_COLORS.brandTeal}
          emissiveIntensity={em * 1.08}
        />
        <ArcSegment
          radius={1.36}
          tube={0.105}
          startAngle={Math.PI * 0.54}
          arcLength={Math.PI * 0.44}
          color="#12A1DC"
          emissive={SPATIAL_COLORS.brandCyan}
          emissiveIntensity={em}
        />
        <ArcSegment
          radius={1.36}
          tube={0.105}
          startAngle={Math.PI * 1.06}
          arcLength={Math.PI * 0.68}
          color="#1C72EA"
          emissive={SPATIAL_COLORS.brandBlue}
          emissiveIntensity={em * 0.95}
        />
      </group>

      {/* 4 Cardinal Tick Beacons */}
      <group ref={tickRingRef} position={[0, 0, 0.02]}>
        {[
          { pos: [0, 1.82, 0] as [number, number, number], size: [0.11, 0.18, 0.14] as [number, number, number], color: '#0DD3BC' },
          { pos: [1.82, 0, 0] as [number, number, number], size: [0.18, 0.11, 0.14] as [number, number, number], color: '#0CC0C7' },
          { pos: [0, -1.82, 0] as [number, number, number], size: [0.11, 0.18, 0.14] as [number, number, number], color: '#1668E8' },
          { pos: [-1.82, 0, 0] as [number, number, number], size: [0.18, 0.11, 0.14] as [number, number, number], color: '#1A7DF0' },
        ].map((tick, idx) => (
          <mesh key={idx} position={tick.pos}>
            <boxGeometry args={tick.size} />
            <meshPhysicalMaterial
              color={tick.color}
              emissive={tick.color}
              emissiveIntensity={isActive ? 0.95 : 0.55}
              roughness={0.16}
              metalness={0.35}
              clearcoat={0.9}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
