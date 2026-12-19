/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { DestinationId } from '../config/destinations.ts';
import { DEPTH } from '../config/destinations.ts';
import { SPATIAL_COLORS } from '../config/theme.ts';
import type { IrisDemoState, StrataDemoState } from '../state/demoState.ts';
import { IrisSculpture, StrataSculpture } from './BrandSculptures.tsx';
import { hideLabel, projectAnchorToDom } from './labelProjection.ts';

interface DistrictMonumentProps {
  id: DestinationId;
  accent: string;
  isActive: boolean;
  activeDepth: number;
  reducedMotion?: boolean;
  strataDemo?: StrataDemoState;
  irisDemo?: IrisDemoState;
  onSelect: (id: DestinationId, depth: number) => void;
}

function setPointer(on: boolean): void {
  if (typeof document !== 'undefined') document.body.style.cursor = on ? 'pointer' : 'auto';
}

function makeGlowTexture(hex: string): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const half = size / 2;
    const c = new THREE.Color(hex);
    const rgb = `${Math.round(c.r * 255)}, ${Math.round(c.g * 255)}, ${Math.round(c.b * 255)}`;
    const grad = ctx.createRadialGradient(half, half, 4, half, half, half);
    grad.addColorStop(0, `rgba(${rgb}, 0.52)`);
    grad.addColorStop(0.45, `rgba(${rgb}, 0.16)`);
    grad.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function WorldMonument({
  id,
  accent,
  isActive,
  activeDepth,
  reducedMotion = false,
  strataDemo,
  irisDemo,
  onSelect,
}: DistrictMonumentProps) {
  const groupRef = useRef<THREE.Group>(null);
  const moonsGroupRef = useRef<THREE.Group>(null);
  const moonAnchorRefs = useRef<Map<number, THREE.Object3D>>(new Map());
  const pulseRef = useRef<THREE.Group>(null);
  const auraMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const baseRingMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const dwarfCoreMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const dwarfSatMatRefs = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const contactRingMatRefs = useRef<Array<THREE.MeshBasicMaterial | null>>([]);
  const worldPosRef = useRef(new THREE.Vector3());
  const parentQuatRef = useRef(new THREE.Quaternion());
  const parentEulerRef = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));
  const [hoveredMoon, setHoveredMoon] = useState<number | null>(null);
  const { camera, size } = useThree();
  const levels = DEPTH[id] ?? [];
  const isGiant = id === 'strata' || id === 'iris';
  const depthMoons = levels.length > 1 ? levels.slice(1) : [];

  const auraTexture = useMemo(() => makeGlowTexture(accent), [accent]);
  useEffect(() => () => auraTexture.dispose(), [auraTexture]);

  useEffect(() => {
    return () => {
      for (const lvl of depthMoons) {
        hideLabel(`moon:${id}:${lvl.depthIndex}`);
      }
    };
  }, [id, depthMoons]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;

    if (groupRef.current) {
      if (isGiant) {
        // Compute yaw that faces the sculpture toward the camera with a gentle 3/4 sculptural bias
        groupRef.current.getWorldPosition(worldPosRef.current);
        const dx = camera.position.x - worldPosRef.current.x;
        const dz = camera.position.z - worldPosRef.current.z;
        const worldYawToCam = Math.atan2(dx, dz);

        let parentYaw = 0;
        if (groupRef.current.parent) {
          groupRef.current.parent.getWorldQuaternion(parentQuatRef.current);
          parentEulerRef.current.setFromQuaternion(parentQuatRef.current, 'YXZ');
          parentYaw = parentEulerRef.current.y;
        }

        // Subtle inward 3/4 turn when viewed from the universe overview
        const bias = isActive ? 0 : id === 'strata' ? -0.22 : 0.22;
        const sway = reducedMotion ? 0 : Math.sin(t * 0.26 + (id === 'iris' ? 1.2 : 0)) * (isActive ? 0.14 : 0.08);
        const desiredLocalYaw = worldYawToCam - parentYaw + bias + sway;
        let diff = (desiredLocalYaw - groupRef.current.rotation.y) % (Math.PI * 2);
        if (diff > Math.PI) diff -= Math.PI * 2;
        if (diff < -Math.PI) diff += Math.PI * 2;

        groupRef.current.rotation.y = reducedMotion
          ? groupRef.current.rotation.y + diff
          : groupRef.current.rotation.y + diff * (1 - Math.exp(-5.5 * dt));

        if (!reducedMotion) {
          groupRef.current.position.y = 0.95 + Math.sin(t * 0.9 + id.length) * 0.1;
        }
      } else {
        // Compute smooth camera proximity for dwarf nodes (0 = far back side, 1 = front foreground)
        groupRef.current.getWorldPosition(worldPosRef.current);
        const dist = camera.position.distanceTo(worldPosRef.current);
        const rawT = THREE.MathUtils.clamp((36 - dist) / 21, 0, 1);
        const prox = rawT * rawT * (3 - 2 * rawT);

        // Awaken core body, aura, base ring, satellites, and gentle foreground scale
        if (auraMatRef.current) {
          auraMatRef.current.opacity = isActive ? 0.92 : 0.18 + prox * 0.62;
        }
        if (baseRingMatRef.current) {
          baseRingMatRef.current.opacity = isActive ? 0.7 : 0.1 + prox * 0.48;
          const tint = id === 'about' || id === 'insights' ? '#6CE6DA' : '#6CCBF0';
          baseRingMatRef.current.color.set(isActive ? accent : prox > 0.35 ? tint : SPATIAL_COLORS.neutral);
        }
        if (dwarfCoreMatRef.current) {
          dwarfCoreMatRef.current.emissiveIntensity = isActive ? 0.95 : 0.16 + prox * 0.74;
        }
        for (let i = 0; i < dwarfSatMatRefs.current.length; i += 1) {
          const satMat = dwarfSatMatRefs.current[i];
          if (satMat) {
            satMat.emissiveIntensity = isActive ? 0.65 : 0.12 + prox * 0.48;
          }
        }
        for (let i = 0; i < contactRingMatRefs.current.length; i += 1) {
          const rMat = contactRingMatRefs.current[i];
          if (rMat) {
            rMat.opacity = Math.max(0.06, (isActive ? 0.68 : 0.18 + prox * 0.46) - i * 0.08);
          }
        }

        const scaleBoost = isActive ? 1.12 : 0.92 + prox * 0.16;
        groupRef.current.scale.setScalar(scaleBoost);

        if (!reducedMotion) {
          groupRef.current.rotation.y += dt * (isActive ? 0.34 : 0.16 + prox * 0.1);
          groupRef.current.position.y = 0.55 + Math.sin(t * 1.15 + id.length) * 0.08;
        }
      }
    }

    if (!reducedMotion) {
      if (moonsGroupRef.current && depthMoons.length > 0) {
        if (isActive && isGiant) {
          // Smoothly park focused giant moons into a balanced outer frame (zero crossing over center tiles)
          const targetRotY = id === 'strata' ? 0.08 : -0.08;
          moonsGroupRef.current.rotation.y +=
            (targetRotY - moonsGroupRef.current.rotation.y) * (1 - Math.exp(-3.5 * dt));
        } else {
          moonsGroupRef.current.rotation.y += dt * (isActive ? 0.14 : 0.2);
        }
      }

      if (pulseRef.current && id === 'contact') {
        pulseRef.current.scale.setScalar(1 + Math.sin(t * 2.1) * 0.07);
      }
    }

    // Project moon labels directly into SpatialLabelsOverlay DOM (zero nested roots)
    for (const lvl of depthMoons) {
      const anchor = moonAnchorRefs.current.get(lvl.depthIndex);
      if (!anchor) continue;
      const selected = isActive && lvl.depthIndex === activeDepth;
      const isMoonHovered = hoveredMoon === lvl.depthIndex;
      const show = selected || isMoonHovered || (isActive && isGiant);
      projectAnchorToDom(
        `moon:${id}:${lvl.depthIndex}`,
        anchor,
        camera,
        size.width,
        size.height,
        {
          opacity: selected ? 1 : isMoonHovered ? 0.98 : show ? 0.88 : 0,
          visible: show,
          interactive: show,
          yOffsetPx: -18,
        },
      );
    }
  });

  const enterZero = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    onSelect(id, 0);
  };

  // Planetary hierarchy sizing — wide balanced perimeter frames Strata & Iris cleanly
  const auraSize = isGiant ? 6.6 : 3.2;
  const baseRingRadius = isGiant ? 2.65 : 1.18;
  const hitRadius = isGiant ? 2.3 : 0.95;
  const orbitRadiusX = isGiant ? 3.9 : 1.38;
  const orbitRadiusZ = isGiant ? 2.85 : 1.18;
  const orbitTiltX = id === 'strata' ? 0.08 : id === 'iris' ? -0.08 : 0.14;
  const orbitTiltZ = id === 'strata' ? -0.04 : id === 'iris' ? 0.05 : 0;
  const selectedMoonColor =
    id === 'iris' ? SPATIAL_COLORS.irisCoreAmber : SPATIAL_COLORS.strataGraphWhite;

  return (
    <group>
      {/* Soft luminous base aura matching planetary scale */}
      <mesh position={[0, -0.42, 0]} rotation={[-Math.PI / 2, 0, 0]} onClick={enterZero}>
        <planeGeometry args={[auraSize, auraSize]} />
        <meshBasicMaterial
          ref={auraMatRef}
          map={auraTexture}
          transparent
          opacity={isActive ? 0.92 : isGiant ? 0.56 : 0.34}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <mesh position={[0, -0.36, 0]} rotation={[Math.PI / 2, 0, 0]} raycast={() => null}>
        <torusGeometry args={[baseRingRadius, isGiant ? 0.028 : 0.018, 14, 72]} />
        <meshBasicMaterial
          ref={baseRingMatRef}
          color={isActive ? accent : SPATIAL_COLORS.neutral}
          transparent
          opacity={isActive ? 0.62 : isGiant ? 0.28 : 0.18}
        />
      </mesh>

      {/* Main Monument Group (Giant Brand Sculptures vs. Dwarf Relay Satellites) */}
      <group
        ref={groupRef}
        position={[0, isGiant ? 0.95 : 0.55, 0]}
        onClick={enterZero}
        onPointerOver={() => setPointer(true)}
        onPointerOut={() => setPointer(false)}
      >
        {/* Single generous invisible bounding collider so clicking works through open icon gaps */}
        <mesh>
          <sphereGeometry args={[hitRadius, 16, 16]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        {/* GIANT 1: FIORA STRATA — 3D Deconstructed 2×2 Grid & Rising White Node Graph */}
        {id === 'strata' && (
          <StrataSculpture
            isActive={isActive}
            reducedMotion={reducedMotion}
            demo={strataDemo}
          />
        )}

        {/* GIANT 2: FIORA IRIS — 3D Floating Optical Gimbal & Amber Core Cube */}
        {id === 'iris' && (
          <IrisSculpture
            isActive={isActive}
            reducedMotion={reducedMotion}
            demo={irisDemo}
          />
        )}

        {/* DWARF RELAY 1: APPROACH — Scaled stepped orbital relay illuminated by proximity */}
        {id === 'approach' && (
          <group scale={0.62}>
            <mesh>
              <octahedronGeometry args={[0.42, 1]} />
              <meshPhysicalMaterial
                ref={dwarfCoreMatRef}
                color="#B8D2EC"
                emissive={SPATIAL_COLORS.brandCyan}
                emissiveIntensity={isActive ? 0.95 : 0.26}
                roughness={0.24}
                metalness={0.42}
                clearcoat={0.75}
              />
            </mesh>
            {[0, 1, 2].map((step) => {
              const a = (step / 3) * Math.PI * 2;
              return (
                <mesh key={step} position={[Math.cos(a) * 0.78, (step - 1) * 0.22, Math.sin(a) * 0.78]}>
                  <sphereGeometry args={[0.14, 18, 18]} />
                  <meshStandardMaterial
                    ref={(el) => {
                      dwarfSatMatRefs.current[step] = el;
                    }}
                    color="#DCEBF8"
                    emissive={SPATIAL_COLORS.brandCyan}
                    emissiveIntensity={isActive ? 0.65 : 0.2}
                    roughness={0.24}
                  />
                </mesh>
              );
            })}
          </group>
        )}

        {/* DWARF RELAY 2: INSIGHTS — Constellation cluster illuminated by proximity */}
        {id === 'insights' && (
          <group scale={0.62}>
            <mesh>
              <sphereGeometry args={[0.38, 24, 24]} />
              <meshPhysicalMaterial
                ref={dwarfCoreMatRef}
                color="#C2DDF0"
                emissive="#19B2C9"
                emissiveIntensity={isActive ? 0.95 : 0.24}
                roughness={0.22}
                metalness={0.34}
                clearcoat={0.7}
              />
            </mesh>
            {[0, 1, 2].map((idx) => {
              const a = (idx / 3) * Math.PI * 2;
              return (
                <mesh key={idx} position={[Math.cos(a) * 0.8, Math.sin(a) * 0.24, Math.sin(a) * 0.8]}>
                  <sphereGeometry args={[0.15, 18, 18]} />
                  <meshStandardMaterial
                    ref={(el) => {
                      dwarfSatMatRefs.current[idx] = el;
                    }}
                    color="#DCF2F8"
                    emissive={SPATIAL_COLORS.brandTeal}
                    emissiveIntensity={isActive ? 0.65 : 0.18}
                    roughness={0.22}
                  />
                </mesh>
              );
            })}
          </group>
        )}

        {/* DWARF RELAY 3: ABOUT — Paired orbital beacon illuminated by proximity */}
        {id === 'about' && (
          <group scale={0.62}>
            <mesh>
              <sphereGeometry args={[0.38, 24, 24]} />
              <meshPhysicalMaterial
                ref={dwarfCoreMatRef}
                color="#B8D8E8"
                emissive={SPATIAL_COLORS.brandTeal}
                emissiveIntensity={isActive ? 0.95 : 0.24}
                roughness={0.2}
                metalness={0.36}
                clearcoat={0.75}
              />
            </mesh>
            {[0, 1, 2, 3].map((q) => {
              const a = (q / 4) * Math.PI * 2;
              return (
                <mesh key={q} position={[Math.cos(a) * 0.78, (q % 2 === 0 ? 1 : -1) * 0.2, Math.sin(a) * 0.78]}>
                  <sphereGeometry args={[0.13, 18, 18]} />
                  <meshStandardMaterial
                    ref={(el) => {
                      dwarfSatMatRefs.current[q] = el;
                    }}
                    color={q === 0 ? SPATIAL_COLORS.brandTeal : '#D6EAF6'}
                    emissive={q === 0 ? SPATIAL_COLORS.brandTeal : SPATIAL_COLORS.brandCyan}
                    emissiveIntensity={isActive ? 0.65 : 0.2}
                    roughness={0.26}
                  />
                </mesh>
              );
            })}
          </group>
        )}

        {/* DWARF RELAY 4: CONTACT — Signal beacon illuminated by proximity */}
        {id === 'contact' && (
          <group ref={pulseRef} scale={0.62}>
            <mesh>
              <sphereGeometry args={[0.38, 24, 24]} />
              <meshPhysicalMaterial
                ref={dwarfCoreMatRef}
                color="#CCE2F6"
                emissive={SPATIAL_COLORS.brandCyan}
                emissiveIntensity={isActive ? 0.95 : 0.32}
                roughness={0.16}
                metalness={0.28}
                clearcoat={0.85}
              />
            </mesh>
            {[0.72, 1.05, 1.38].map((rad, idx) => (
              <mesh key={rad} rotation={[Math.PI / 2, 0, 0]} position={[0, idx * 0.1, 0]}>
                <torusGeometry args={[rad, 0.026, 12, 48]} />
                <meshBasicMaterial
                  ref={(el) => {
                    contactRingMatRefs.current[idx] = el;
                  }}
                  color={SPATIAL_COLORS.brandCyan}
                  transparent
                  opacity={(isActive ? 0.68 : 0.3) - idx * 0.08}
                />
              </mesh>
            ))}
          </group>
        )}

        {/* Fallback core guard */}
        {id === 'universe' && (
          <mesh>
            <sphereGeometry args={[0.45, 24, 24]} />
            <meshPhysicalMaterial color={SPATIAL_COLORS.text} emissive={SPATIAL_COLORS.brandCyan} emissiveIntensity={0.45} />
          </mesh>
        )}
      </group>

      {/* Orbiting Clickable Depth Moons around parent giant / dwarf planet */}
      {depthMoons.length > 0 && (
        <group
          position={[0, isGiant ? 0.95 : 0.55, 0]}
          rotation={[orbitTiltX, 0, orbitTiltZ]}
        >
          {/* Faint elliptical orbital track ring */}
          <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1, orbitRadiusZ / orbitRadiusX, 1]} raycast={() => null}>
            <torusGeometry args={[orbitRadiusX, isGiant ? 0.018 : 0.01, 10, 96]} />
            <meshBasicMaterial
              color={isActive ? accent : SPATIAL_COLORS.neutral}
              transparent
              opacity={isActive ? 0.4 : isGiant ? 0.22 : 0.12}
            />
          </mesh>

          <group ref={moonsGroupRef}>
            {depthMoons.map((lvl, idx) => {
              // Spread giant moons across wide outer corners (top-left, top-right, bottom-right, bottom-left)
              const giantAngles = [-0.52, -2.62, 2.52, 0.56];
              const angle = isGiant && depthMoons.length === 4
                ? giantAngles[idx]
                : (idx / depthMoons.length) * Math.PI * 2 + (isGiant ? 0.45 : 0.2);
              const mx = Math.cos(angle) * orbitRadiusX;
              const mz = Math.sin(angle) * orbitRadiusZ;
              const my = isGiant && depthMoons.length === 4
                ? idx < 2 ? 1.1 : -0.95
                : Math.sin(angle * 2) * (isGiant ? 0.16 : 0.06);
              const selected = isActive && lvl.depthIndex === activeDepth;
              const isMoonHovered = hoveredMoon === lvl.depthIndex;
              const moonRadius = isGiant
                ? selected || isMoonHovered
                  ? 0.26
                  : 0.2
                : selected || isMoonHovered
                  ? 0.14
                  : 0.095;
              return (
                <group
                  key={lvl.id}
                  ref={(el) => {
                    if (el) moonAnchorRefs.current.set(lvl.depthIndex, el);
                    else moonAnchorRefs.current.delete(lvl.depthIndex);
                  }}
                  position={[mx, my, mz]}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect(id, lvl.depthIndex);
                  }}
                  onPointerOver={(e) => {
                    e.stopPropagation();
                    setHoveredMoon(lvl.depthIndex);
                    setPointer(true);
                  }}
                  onPointerOut={() => {
                    setHoveredMoon(null);
                    setPointer(false);
                  }}
                >
                  {/* Generous invisible hit sphere for easy moon selection */}
                  <mesh>
                    <sphereGeometry args={[isGiant ? 0.54 : 0.28, 12, 12]} />
                    <meshBasicMaterial transparent opacity={0} depthWrite={false} />
                  </mesh>

                  {/* Faceted crystal beacon for giant moons vs quiet sphere for dwarf moons */}
                  <mesh rotation={isGiant ? [0.4, idx * 0.8, 0.2] : undefined}>
                    {isGiant ? (
                      <octahedronGeometry args={[moonRadius, 0]} />
                    ) : (
                      <sphereGeometry args={[moonRadius, 22, 22]} />
                    )}
                    <meshPhysicalMaterial
                      color={selected ? selectedMoonColor : isGiant ? '#DDF3FC' : '#A9BDD4'}
                      emissive={selected ? selectedMoonColor : accent}
                      emissiveIntensity={selected ? 1.25 : isMoonHovered ? 0.95 : isGiant ? 0.56 : 0.22}
                      roughness={0.14}
                      metalness={isGiant ? 0.42 : 0.25}
                      clearcoat={0.95}
                    />
                  </mesh>

                  {/* Crisp outer orbital collar ring on giant moons */}
                  {(isGiant || selected) && (
                    <mesh rotation={[Math.PI / 2.2, 0.2, 0]}>
                      <torusGeometry args={[moonRadius * 1.68, selected ? 0.028 : 0.016, 12, 36]} />
                      <meshBasicMaterial
                        color={selected ? selectedMoonColor : accent}
                        transparent
                        opacity={selected ? 0.95 : isMoonHovered ? 0.82 : 0.52}
                      />
                    </mesh>
                  )}

                  {/* Subtle vertical drop stem connecting giant beacon visually toward orbit plane */}
                  {isGiant && isActive && (
                    <mesh position={[0, -my * 0.5, 0]} raycast={() => null}>
                      <cylinderGeometry args={[0.008, 0.008, Math.max(0.08, Math.abs(my)), 6]} />
                      <meshBasicMaterial
                        color={selected ? selectedMoonColor : accent}
                        transparent
                        opacity={selected ? 0.58 : 0.22}
                      />
                    </mesh>
                  )}
                </group>
              );
            })}
          </group>
        </group>
      )}
    </group>
  );
}
