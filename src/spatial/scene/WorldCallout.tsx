/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  getDistanceToCamera,
  hideLabel,
  projectAnchorToDom,
} from './labelProjection.ts';

interface WorldCalloutProps {
  id: string;
  position: [number, number, number];
  isActive: boolean;
  isGiant?: boolean;
  hidden?: boolean;
  dimmed?: boolean;
}

/**
 * Pure 3D anchor node that projects its screen position into the matching
 * native DOM callout rendered by <SpatialLabelsOverlay /> outside <Canvas>.
 * Zero nested React roots — completely immune to React 19 unmount race errors.
 */
export function WorldCallout({
  id,
  position,
  isActive,
  isGiant = false,
  hidden = false,
  dimmed = false,
}: WorldCalloutProps) {
  const anchorRef = useRef<THREE.Group>(null);
  const { camera, size } = useThree();
  const labelId = `world:${id}`;

  useEffect(() => {
    return () => {
      hideLabel(labelId);
    };
  }, [labelId]);

  useFrame(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    if (hidden) {
      hideLabel(labelId);
      return;
    }

    const dist = getDistanceToCamera(anchor, camera);
    // Smooth front-arc proximity (0 = far back side of ring, 1 = close foreground)
    const rawT = THREE.MathUtils.clamp((36 - dist) / 21, 0, 1);
    const prox = rawT * rawT * (3 - 2 * rawT);

    let opacity: number;
    if (isActive) {
      opacity = 1;
    } else if (isGiant) {
      // Giants stay prominent in front, ease softly when on the far back side behind core
      opacity = 0.38 + prox * 0.62;
    } else {
      // Dwarf nodes gracefully awaken from quiet far-side silhouettes to bright foreground labels
      opacity = 0.18 + prox * 0.76;
    }

    if (dimmed && !isActive) {
      opacity *= 0.44;
    }

    const descriptorOpacity =
      isActive || isGiant
        ? 1
        : THREE.MathUtils.clamp((prox - 0.56) / 0.32, 0, 0.9);

    projectAnchorToDom(labelId, anchor, camera, size.width, size.height, {
      opacity,
      visible: opacity > 0.06,
      interactive: opacity > 0.16,
      isHero: isGiant,
      occludeBehindHeroes: !isGiant && !isActive,
      occludeBehindCore: isGiant && id !== 'universe' && !isActive && dist > 26,
      descriptorOpacity,
    });
  });

  return <group ref={anchorRef} position={position} />;
}
