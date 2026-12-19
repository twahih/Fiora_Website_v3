/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { DestinationId } from '../config/destinations.ts';
import { RING } from '../config/destinations.ts';
import {
  getDestinationAccentHex,
  getSlotPosition,
  RING_RADIUS,
} from './ringLayout.ts';

interface ConduitPulsesProps {
  activeId: DestinationId;
  reducedMotion: boolean;
}

const _pos = new THREE.Vector3();

export function ConduitPulses({ activeId, reducedMotion }: ConduitPulsesProps) {
  const radialRefs = useRef<Array<THREE.Mesh | null>>([]);
  const ringPulseRefs = useRef<Array<THREE.Mesh | null>>([]);

  const conduits = useMemo(() => {
    return RING.filter((r) => r.id !== 'universe').map((item, idx) => {
      const slotIdx = RING.findIndex((r) => r.id === item.id);
      const end = getSlotPosition(slotIdx, _pos).clone();
      return {
        id: item.id,
        accent: getDestinationAccentHex(item.id),
        end,
        phase: idx * 0.17,
      };
    });
  }, []);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;

    for (let i = 0; i < conduits.length; i += 1) {
      const mesh = radialRefs.current[i];
      const item = conduits[i];
      if (!mesh) continue;
      // Smooth inward stream from planet to FIORA Core
      const u = (t * 0.24 + item.phase) % 1;
      const frac = 0.92 - u * 0.72;
      mesh.position.set(
        item.end.x * frac,
        -0.25 + Math.sin(u * Math.PI) * 0.18,
        item.end.z * frac,
      );
      const s = Math.sin(u * Math.PI) * (item.id === activeId ? 1.35 : 0.95);
      mesh.scale.setScalar(Math.max(0.15, s));
    }

    for (let j = 0; j < 6; j += 1) {
      const orb = ringPulseRefs.current[j];
      if (!orb) continue;
      const a = t * 0.18 + (j / 6) * Math.PI * 2;
      orb.position.set(
        Math.sin(a) * RING_RADIUS,
        -0.35,
        Math.cos(a) * RING_RADIUS,
      );
    }
  });

  return (
    <group>
      {conduits.map((c, idx) => {
        const active = c.id === activeId;
        return (
          <mesh
            key={c.id}
            ref={(el) => {
              radialRefs.current[idx] = el;
            }}
            raycast={() => null}
          >
            <sphereGeometry args={[active ? 0.12 : 0.085, 12, 12]} />
            <meshBasicMaterial
              color={c.accent}
              transparent
              opacity={active ? 0.95 : 0.62}
            />
          </mesh>
        );
      })}

      {[0, 1, 2, 3, 4, 5].map((idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            ringPulseRefs.current[idx] = el;
          }}
          raycast={() => null}
        >
          <sphereGeometry args={[0.075, 10, 10]} />
          <meshBasicMaterial
            color={idx % 3 === 0 ? '#0DD3BC' : idx % 3 === 1 ? '#0BA6D4' : '#1668E8'}
            transparent
            opacity={0.58}
          />
        </mesh>
      ))}
    </group>
  );
}
