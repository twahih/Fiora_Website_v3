/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';
import {
  CAMERA_BASE_HEIGHT,
  CAMERA_BASE_RADIUS,
  getCameraPoseForState,
  getSlotAngle,
  getTransitionDurationMs,
  shortestAngleDelta,
} from './ringLayout.ts';
import { clampZoom, type WorldOrbitRef } from './worldOrbit.ts';

interface CameraRigProps {
  slotIndex: number;
  depth: number;
  slotDistance: number;
  reducedMotion: boolean;
  panelOpen?: boolean;
  orbitRef: MutableRefObject<WorldOrbitRef>;
}

const _upVec = new THREE.Vector3(0, 1, 0);
const _dynamicUp = new THREE.Vector3(0, 1, 0);
const _camPos = new THREE.Vector3();
const _lookAt = new THREE.Vector3();
const _lookMat = new THREE.Matrix4();
const _targetQuat = new THREE.Quaternion();

function wrapSignedPi(angle: number): number {
  let a = (angle + Math.PI) % (Math.PI * 2);
  if (a < 0) a += Math.PI * 2;
  return a - Math.PI;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function CameraRig({
  slotIndex,
  depth,
  slotDistance,
  reducedMotion,
  panelOpen = false,
  orbitRef,
}: CameraRigProps) {
  const { camera, pointer, size } = useThree();

  const currentAngleRef = useRef<number>(getSlotAngle(slotIndex));
  const currentDepthRef = useRef<number>(depth);
  const smoothedOrbitRef = useRef({ yaw: 0, pitch: 0, zoom: 0 });
  const shiftXRef = useRef(0);
  const lateralRef = useRef(0);

  const animRef = useRef({
    active: false,
    elapsed: 0,
    durationSec: 0.75,
    fromAngle: getSlotAngle(slotIndex),
    toAngle: getSlotAngle(slotIndex),
    fromDepth: depth,
    toDepth: depth,
  });

  const parallaxRef = useRef({ x: 0, y: 0 });
  const initializedRef = useRef(false);

  // Clean up projection offset on unmount
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    return () => {
      if (typeof cam.clearViewOffset === 'function') {
        cam.clearViewOffset();
        cam.updateProjectionMatrix();
      }
    };
  }, [camera]);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    const angle = getSlotAngle(slotIndex);
    currentAngleRef.current = angle;
    currentDepthRef.current = depth;
    const targetShift = slotIndex !== 0 && panelOpen && size.width >= 768 ? 0.13 : 0;
    shiftXRef.current = targetShift;
    const targetLat =
      slotIndex === 0
        ? 0
        : (slotIndex === 1 || slotIndex === 2 ? 1 : -1) * ((slotIndex === 2 ? 2.6 : 5.2) + depth * 0.25);
    lateralRef.current = targetLat;
    getCameraPoseForState(angle, depth, _camPos, _lookAt, slotIndex);
    camera.position.copy(_camPos);
    _lookMat.lookAt(_camPos, _lookAt, _upVec);
    camera.quaternion.setFromRotationMatrix(_lookMat);
  }, [camera, slotIndex, depth, panelOpen, size.width]);

  useEffect(() => {
    const targetAngle = getSlotAngle(slotIndex);
    const deltaAngle = shortestAngleDelta(currentAngleRef.current, targetAngle);
    const nextAngle = currentAngleRef.current + deltaAngle;
    const durationMs = getTransitionDurationMs(slotDistance, reducedMotion);

    orbitRef.current.yawOffset = 0;
    orbitRef.current.pitchOffset = 0;
    orbitRef.current.yawVelocity = 0;
    orbitRef.current.pitchVelocity = 0;
    orbitRef.current.zoomOffset = 0;
    orbitRef.current.userAdjusted = false;
    smoothedOrbitRef.current.yaw = wrapSignedPi(smoothedOrbitRef.current.yaw);
    smoothedOrbitRef.current.pitch = wrapSignedPi(smoothedOrbitRef.current.pitch);

    if (durationMs <= 0) {
      currentAngleRef.current = targetAngle;
      currentDepthRef.current = depth;
      smoothedOrbitRef.current = { yaw: 0, pitch: 0, zoom: 0 };
      animRef.current.active = false;
      getCameraPoseForState(targetAngle, depth, _camPos, _lookAt, slotIndex);
      camera.position.copy(_camPos);
      _lookMat.lookAt(_camPos, _lookAt, _upVec);
      camera.quaternion.setFromRotationMatrix(_lookMat);
      return;
    }

    animRef.current = {
      active: true,
      elapsed: 0,
      durationSec: durationMs / 1000,
      fromAngle: currentAngleRef.current,
      toAngle: nextAngle,
      fromDepth: currentDepthRef.current,
      toDepth: depth,
    };
  }, [camera, slotIndex, depth, slotDistance, reducedMotion, orbitRef]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const anim = animRef.current;
    const orbit = orbitRef.current;

    // Smoothly shift horizontal view offset: centered on Home/Tour/Collapsed, shifted left when right brief panel is open
    const cam = camera as THREE.PerspectiveCamera;
    const desiredShift = slotIndex !== 0 && panelOpen && size.width >= 768 ? 0.13 : 0;
    const nextShift = reducedMotion
      ? desiredShift
      : THREE.MathUtils.damp(shiftXRef.current, desiredShift, 7, delta);
    if (Math.abs(nextShift - shiftXRef.current) > 0.0005) {
      shiftXRef.current = nextShift;
      if (typeof cam.setViewOffset === 'function') {
        if (nextShift > 0.001) {
          cam.setViewOffset(
            size.width,
            size.height,
            Math.round(size.width * nextShift),
            0,
            size.width,
            size.height,
          );
        } else if (typeof cam.clearViewOffset === 'function') {
          cam.clearViewOffset();
        }
        cam.updateProjectionMatrix();
      }
    }

    if (anim.active) {
      anim.elapsed += delta;
      const progress = Math.min(1, anim.elapsed / Math.max(0.001, anim.durationSec));
      const eased = easeInOutCubic(progress);

      currentAngleRef.current = THREE.MathUtils.lerp(anim.fromAngle, anim.toAngle, eased);
      currentDepthRef.current = THREE.MathUtils.lerp(anim.fromDepth, anim.toDepth, eased);

      if (progress >= 1) {
        anim.active = false;
        currentAngleRef.current = getSlotAngle(slotIndex);
        currentDepthRef.current = depth;
      }
    }

    if (!orbit.dragging && orbit.userAdjusted) {
      orbit.yawOffset += orbit.yawVelocity * delta;
      orbit.pitchOffset += orbit.pitchVelocity * delta;
      orbit.yawVelocity *= Math.exp(-5.5 * delta);
      orbit.pitchVelocity *= Math.exp(-5.5 * delta);
    }

    const smooth = smoothedOrbitRef.current;
    const dampFactor = orbit.dragging ? 26 : 12;
    smooth.yaw = THREE.MathUtils.damp(smooth.yaw, orbit.yawOffset, dampFactor, delta);
    smooth.pitch = THREE.MathUtils.damp(smooth.pitch, orbit.pitchOffset, dampFactor, delta);
    smooth.zoom = THREE.MathUtils.damp(smooth.zoom, clampZoom(orbit.zoomOffset), 12, delta);

    const effectiveAngle = currentAngleRef.current + smooth.yaw;
    getCameraPoseForState(effectiveAngle, currentDepthRef.current, _camPos, _lookAt, slotIndex);

    const isUniverse = slotIndex === 0 && currentDepthRef.current < 0.05;
    const baseDist = isUniverse
      ? CAMERA_BASE_RADIUS
      : Math.max(6.5, 22.8 - currentDepthRef.current * 1.65);
    const targetDist = Math.max(4.5, baseDist + smooth.zoom);
    const baseHeight = isUniverse
      ? CAMERA_BASE_HEIGHT - 1.95
      : 3.6 - currentDepthRef.current * 0.42 - (0.85 - currentDepthRef.current * 0.14);
    const baseElev = Math.atan2(baseHeight, baseDist);
    const pitch = baseElev + smooth.pitch;
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);
    const cosA = Math.cos(effectiveAngle);
    const sinA = Math.sin(effectiveAngle);

    const desiredLateral =
      slotIndex === 0
        ? 0
        : (slotIndex === 1 || slotIndex === 2 ? 1 : -1) *
          ((slotIndex === 2 ? 2.6 : 5.2) + currentDepthRef.current * 0.25);
    lateralRef.current = reducedMotion
      ? desiredLateral
      : THREE.MathUtils.damp(lateralRef.current, desiredLateral, 6, delta);

    _camPos.set(
      _lookAt.x + sinA * cosP * targetDist + cosA * lateralRef.current,
      _lookAt.y + sinP * targetDist,
      _lookAt.z + cosA * cosP * targetDist - sinA * lateralRef.current,
    );

    _dynamicUp.set(-sinP * sinA, cosP, -sinP * cosA).normalize();

    if (!reducedMotion && !orbit.dragging && !orbit.userAdjusted) {
      const targetPx = THREE.MathUtils.clamp(pointer.x, -1, 1) * 0.32;
      const targetPy = THREE.MathUtils.clamp(pointer.y, -1, 1) * 0.18;
      parallaxRef.current.x = THREE.MathUtils.damp(parallaxRef.current.x, targetPx, 4.5, delta);
      parallaxRef.current.y = THREE.MathUtils.damp(parallaxRef.current.y, targetPy, 4.5, delta);

      _camPos.x += cosA * parallaxRef.current.x;
      _camPos.z -= sinA * parallaxRef.current.x;
      _camPos.addScaledVector(_dynamicUp, parallaxRef.current.y);
    }

    camera.position.copy(_camPos);
    _lookMat.lookAt(camera.position, _lookAt, _dynamicUp);
    _targetQuat.setFromRotationMatrix(_lookMat);
    camera.quaternion.copy(_targetQuat);
  });

  return null;
}
