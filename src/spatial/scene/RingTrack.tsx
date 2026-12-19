/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { DestinationId } from '../config/destinations.ts';
import { RING } from '../config/destinations.ts';
import { SPATIAL_COLORS } from '../config/theme.ts';
import type { IrisDemoState, StrataDemoState } from '../state/demoState.ts';
import { ConduitPulses } from './ConduitPulses.tsx';
import {
  getDestinationAccentHex,
  getSlotAngle,
  getSlotPosition,
  RING_RADIUS,
} from './ringLayout.ts';
import { WorldCallout } from './WorldCallout.tsx';
import { WorldMonument } from './WorldLandmarks.tsx';

interface RingTrackProps {
  activeId: DestinationId;
  activeDepth: number;
  reducedMotion?: boolean;
  strataDemo?: StrataDemoState;
  irisDemo?: IrisDemoState;
  onSelectDestination: (id: DestinationId, depth?: number) => void;
}

const _tmpVec = new THREE.Vector3();

export function RingTrack({
  activeId,
  activeDepth,
  reducedMotion = false,
  strataDemo,
  irisDemo,
  onSelectDestination,
}: RingTrackProps) {
  const markers = useMemo(() => {
    return RING.filter((item) => item.id !== 'universe').map((item) => {
      const idx = RING.findIndex((r) => r.id === item.id);
      const pos = getSlotPosition(idx, _tmpVec).clone();
      return {
        ...item,
        slotIndex: idx,
        angle: getSlotAngle(idx),
        position: [pos.x, pos.y, pos.z] as [number, number, number],
        accent: getDestinationAccentHex(item.id),
      };
    });
  }, []);

  const spokesGeometry = useMemo(() => {
    const outerSlots = RING.filter((r) => r.id !== 'universe');
    const positions = new Float32Array(outerSlots.length * 6);
    for (let i = 0; i < outerSlots.length; i += 1) {
      const slotIdx = RING.findIndex((r) => r.id === outerSlots[i].id);
      getSlotPosition(slotIdx, _tmpVec);
      const base = i * 6;
      positions[base] = _tmpVec.x * 0.24;
      positions[base + 1] = -0.25;
      positions[base + 2] = _tmpVec.z * 0.24;
      positions[base + 3] = _tmpVec.x;
      positions[base + 4] = -0.25;
      positions[base + 5] = _tmpVec.z;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      spokesGeometry.dispose();
    };
  }, [spokesGeometry]);

  return (
    <group>
      {/* Primary orbital pathway ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.35, 0]} raycast={() => null}>
        <torusGeometry args={[RING_RADIUS, 0.04, 12, 160]} />
        <meshBasicMaterial
          color={SPATIAL_COLORS.neutral}
          transparent
          opacity={0.34}
        />
      </mesh>

      {/* Secondary elevated sky track */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 2.25, 0]} raycast={() => null}>
        <torusGeometry args={[RING_RADIUS * 1.12, 0.018, 8, 144]} />
        <meshBasicMaterial
          color={SPATIAL_COLORS.neutral}
          transparent
          opacity={0.12}
        />
      </mesh>

      {/* Architectural inner corridor ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.35, 0]} raycast={() => null}>
        <torusGeometry args={[RING_RADIUS * 0.56, 0.025, 8, 128]} />
        <meshBasicMaterial
          color={SPATIAL_COLORS.neutral}
          transparent
          opacity={0.2}
        />
      </mesh>

      {/* Radial bridges linking FIORA Core to all 6 surrounding worlds */}
      <lineSegments geometry={spokesGeometry} raycast={() => null}>
        <lineBasicMaterial
          color={SPATIAL_COLORS.neutral}
          transparent
          opacity={0.24}
        />
      </lineSegments>

      <ConduitPulses activeId={activeId} reducedMotion={reducedMotion} />

      {/* 6 interactive worlds oriented radially with hairline instrument callouts */}
      {markers.map((marker) => {
        const isActive = marker.id === activeId;
        const isGiant = marker.id === 'strata' || marker.id === 'iris';

        return (
          <group
            key={marker.id}
            position={marker.position}
            rotation={[0, marker.angle, 0]}
          >
            <WorldMonument
              id={marker.id}
              accent={marker.accent}
              isActive={isActive}
              activeDepth={activeDepth}
              reducedMotion={reducedMotion}
              strataDemo={strataDemo}
              irisDemo={irisDemo}
              onSelect={onSelectDestination}
            />

            <WorldCallout
              id={marker.id}
              position={[0, isGiant ? 3.55 : 1.75, 0]}
              isActive={isActive}
              isGiant={isGiant}
              hidden={!isActive && activeId !== 'universe' && !isGiant}
              dimmed={!isActive && activeId !== 'universe'}
            />
          </group>
        );
      })}
    </group>
  );
}
