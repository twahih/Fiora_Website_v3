/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { DestinationId } from '../config/destinations.ts';
import { RING } from '../config/destinations.ts';
import { SPATIAL_COLORS } from '../config/theme.ts';
import { getSlotPosition } from './ringLayout.ts';
import {
  AdaptiveQualityMonitor,
  computeWorldSizeForScreenFraction,
  createFragmentSpecs,
  evaluateChaosPhase,
  isFragmentActiveForTier,
  MIN_HOME_SCREEN_HEIGHT_FRACTION,
  type QualityTier,
} from './chaosCycle.ts';
import { createChaosTextureAtlas } from './chaosTextures.ts';

interface ChaosOrderFieldProps {
  activeId: DestinationId;
  reducedMotion: boolean;
  onTelemetry?: (info: { tier: QualityTier; stage: string; order: number }) => void;
}

const _chaosPos = new THREE.Vector3();
const _orderPos = new THREE.Vector3();
const _finalPos = new THREE.Vector3();
const _strataCenter = new THREE.Vector3();
const _irisCenter = new THREE.Vector3();

const FRAGMENT_COUNT = 10;

export function ChaosOrderField({
  activeId,
  reducedMotion,
  onTelemetry,
}: ChaosOrderFieldProps) {
  const { camera } = useThree();
  const specs = useMemo(() => createFragmentSpecs(FRAGMENT_COUNT), []);
  const atlas = useMemo(() => createChaosTextureAtlas(specs), [specs]);

  const centers = useMemo(() => {
    const strataIdx = RING.findIndex((r) => r.id === 'strata');
    const irisIdx = RING.findIndex((r) => r.id === 'iris');
    getSlotPosition(strataIdx >= 0 ? strataIdx : 6, _strataCenter);
    getSlotPosition(irisIdx >= 0 ? irisIdx : 1, _irisCenter);
    return {
      strata: _strataCenter.clone(),
      iris: _irisCenter.clone(),
    };
  }, []);

  const spriteRefs = useRef<Array<THREE.Sprite | null>>([]);
  const materialRefs = useRef<Array<THREE.SpriteMaterial | null>>([]);
  const qualityMonitorRef = useRef(new AdaptiveQualityMonitor());
  const telemetryTickRef = useRef(0);

  const latticeGeometry = useMemo(() => {
    const positions = new Float32Array(FRAGMENT_COUNT * 2 * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  const latticeMaterial = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: SPATIAL_COLORS.brandCyan,
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      atlas.dispose();
      latticeGeometry.dispose();
      latticeMaterial.dispose();
    };
  }, [atlas, latticeGeometry, latticeMaterial]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const elapsed = reducedMotion ? 6.5 : state.clock.elapsedTime;
    const tier = reducedMotion
      ? 'minimal'
      : qualityMonitorRef.current.sample(delta);
    const phase = evaluateChaosPhase(elapsed);

    const lineAttr = latticeGeometry.getAttribute('position') as THREE.BufferAttribute;
    const lineArray = lineAttr.array as Float32Array;
    const chaosWeight = 1 - phase.orderFactor;

    for (let i = 0; i < specs.length; i += 1) {
      const spec = specs[i];
      const sprite = spriteRefs.current[i];
      const mat = materialRefs.current[i];
      if (!sprite || !mat) continue;

      const visible = isFragmentActiveForTier(spec.tierThreshold, tier);
      sprite.visible = visible;
      if (!visible) continue;

      const parent = spec.domain === 'strata' ? centers.strata : centers.iris;
      const isFocusedDomain = activeId === spec.domain;
      const isUniverse = activeId === 'universe';
      const domainOpacityFactor = isUniverse ? 0.8 : isFocusedDomain ? 0.34 : 0.18;

      // Scattered outer drift around each parent giant before snapping into aligned orbital order
      const dAngle = elapsed * 0.35 + spec.phaseShift;
      _chaosPos.set(
        parent.x + spec.chaosOffset[0] + Math.sin(dAngle) * 0.75,
        parent.y + spec.chaosOffset[1] + Math.cos(dAngle * 0.8) * 0.45,
        parent.z + spec.chaosOffset[2] + Math.sin(dAngle * 0.65) * 0.75,
      );

      const orbitAngle = spec.orderAngle + (reducedMotion ? 0 : elapsed * 0.09);
      _orderPos.set(
        parent.x + Math.cos(orbitAngle) * spec.orderRadius,
        parent.y + spec.orderY + (reducedMotion ? 0 : Math.sin(elapsed * 0.6 + spec.phaseShift) * 0.12),
        parent.z + Math.sin(orbitAngle) * spec.orderRadius,
      );

      _finalPos.lerpVectors(_chaosPos, _orderPos, phase.orderFactor);
      sprite.position.copy(_finalPos);

      const dist = Math.max(8, camera.position.distanceTo(_finalPos));
      const worldH =
        computeWorldSizeForScreenFraction(
          dist,
          44,
          MIN_HOME_SCREEN_HEIGHT_FRACTION,
        ) * spec.sizeFactor;
      sprite.scale.set(worldH * spec.aspectRatio, worldH, 1);

      mat.rotation =
        (spec.initialSpin + Math.sin(elapsed * 0.9 + spec.phaseShift) * 0.15) *
        chaosWeight;
      mat.opacity = Math.min(0.82, phase.visibilityFloor * domainOpacityFactor);

      // Subtle hairline connects each card inward toward its own giant's ring — never FIORA Core
      const base = i * 6;
      lineArray[base] = _finalPos.x;
      lineArray[base + 1] = _finalPos.y;
      lineArray[base + 2] = _finalPos.z;
      lineArray[base + 3] = parent.x + (_finalPos.x - parent.x) * 0.56;
      lineArray[base + 4] = parent.y + 0.65;
      lineArray[base + 5] = parent.z + (_finalPos.z - parent.z) * 0.56;
    }

    lineAttr.needsUpdate = true;
    latticeMaterial.opacity =
      (0.05 + 0.16 * phase.orderFactor) * (activeId === 'universe' ? 1 : 0.35);

    if (onTelemetry) {
      telemetryTickRef.current += delta;
      if (telemetryTickRef.current >= 0.25) {
        telemetryTickRef.current = 0;
        onTelemetry({
          tier,
          stage: phase.stageLabel,
          order: Math.round(phase.orderFactor * 100),
        });
      }
    }
  });

  return (
    <group>
      <lineSegments geometry={latticeGeometry} material={latticeMaterial} frustumCulled={false} />

      {specs.map((spec, idx) => (
        <sprite
          key={spec.id}
          ref={(el) => {
            spriteRefs.current[idx] = el;
          }}
        >
          <spriteMaterial
            ref={(el) => {
              materialRefs.current[idx] = el;
            }}
            map={atlas.getTexture(spec.domain, spec.glyphKind, spec.label)}
            transparent
            opacity={0.72}
            depthWrite={false}
          />
        </sprite>
      ))}
    </group>
  );
}
