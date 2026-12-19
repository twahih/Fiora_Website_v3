/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Canvas, useThree } from '@react-three/fiber';
import {
  Component,
  type MutableRefObject,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { DestinationId } from '../config/destinations.ts';
import { SPATIAL_COLORS } from '../config/theme.ts';
import type { IrisDemoState, StrataDemoState } from '../state/demoState.ts';
import { CameraRig } from './CameraRig.tsx';
import type { QualityTier } from './chaosCycle.ts';
import { ChaosOrderField } from './ChaosOrderField.tsx';
import { FioraCore } from './FioraCore.tsx';
import { RingAtmosphere } from './RingAtmosphere.tsx';
import { RingTrack } from './RingTrack.tsx';
import {
  createWorldOrbitState,
  useWorldOrbitGestures,
  type WorldOrbitRef,
} from './worldOrbit.ts';

interface SpatialCanvasProps {
  activeId: DestinationId;
  slotIndex: number;
  depth: number;
  slotDistance: number;
  orbitRef?: MutableRefObject<WorldOrbitRef>;
  strataDemo?: StrataDemoState;
  irisDemo?: IrisDemoState;
  panelOpen?: boolean;
  onOrbitInteract?: () => void;
  onSelectDestination: (id: DestinationId, depth?: number) => void;
  onChaosTelemetry?: (info: { tier: QualityTier; stage: string; order: number }) => void;
}

interface BoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  BoundaryState
> {
  public state: BoundaryState = { hasError: false };

  public static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  public render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function detectWebGlCapabilities(): { supported: boolean; isSoftwareGl: boolean } {
  if (typeof document === 'undefined') {
    return { supported: false, isSoftwareGl: false };
  }
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      return { supported: false, isSoftwareGl: false };
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: false };
  }
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

/**
 * Generates a zero-dependency procedural studio environment map so metallic Strata
 * tiles and clearcoat Iris aperture rings catch crisp highlights against the dark sky.
 */
function StudioEnvironment() {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.7;

    return () => {
      scene.environment = null;
      envTarget.dispose();
      roomEnv.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  return null;
}

export function SpatialCanvas({
  activeId,
  slotIndex,
  depth,
  slotDistance,
  orbitRef: externalOrbitRef,
  strataDemo,
  irisDemo,
  panelOpen = false,
  onOrbitInteract,
  onSelectDestination,
  onChaosTelemetry,
}: SpatialCanvasProps) {
  const caps = useMemo(() => detectWebGlCapabilities(), []);
  const reducedMotion = usePrefersReducedMotion();
  const internalOrbitRef = useRef<WorldOrbitRef>(createWorldOrbitState());
  const orbitRef = externalOrbitRef ?? internalOrbitRef;
  const wrapRef = useRef<HTMLDivElement>(null);

  useWorldOrbitGestures(wrapRef, orbitRef, onOrbitInteract);

  const fallbackView = (
    <div
      aria-label="2D spatial backdrop fallback"
      className="bg-observatory-grid absolute inset-0"
      style={{
        backgroundColor: SPATIAL_COLORS.fieldBg,
        backgroundImage:
          'radial-gradient(circle at 38% 48%, rgba(147,167,193,0.16) 0%, rgba(7,13,23,0) 58%)',
      }}
    />
  );

  if (!caps.supported) {
    return fallbackView;
  }

  return (
    <SceneErrorBoundary fallback={fallbackView}>
      <div ref={wrapRef} className="absolute inset-0 cursor-grab active:cursor-grabbing">
        <Canvas
          dpr={caps.isSoftwareGl ? 1 : [1, 2]}
          camera={{ fov: 46, near: 0.1, far: 180, position: [0, 4.4, 22.8] }}
          gl={{
            antialias: !caps.isSoftwareGl,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.12,
          }}
          onCreated={({ gl }) => {
            gl.outputColorSpace = THREE.SRGBColorSpace;
          }}
        >
          <color attach="background" args={['#050A13']} />
          <fogExp2 attach="fog" args={['#050A13', 0.011]} />

          <StudioEnvironment />

          <hemisphereLight
            args={[SPATIAL_COLORS.neutralLight, '#050A13', 0.56]}
          />
          <directionalLight
            position={[14, 24, 18]}
            intensity={1.15}
            color={SPATIAL_COLORS.text}
          />
          <pointLight
            position={[16, 4, 8]}
            intensity={12}
            distance={44}
            decay={1.45}
            color={SPATIAL_COLORS.brandCyan}
          />
          <pointLight
            position={[-16, 4, 8]}
            intensity={12}
            distance={44}
            decay={1.45}
            color={SPATIAL_COLORS.brandTeal}
          />

          <RingAtmosphere reducedMotion={reducedMotion} />
          <FioraCore
            reducedMotion={reducedMotion}
            isActive={activeId === 'universe'}
            dimmed={activeId !== 'universe'}
            onSelect={() => onSelectDestination('universe', 0)}
          />
          <ChaosOrderField
            activeId={activeId}
            reducedMotion={reducedMotion}
            onTelemetry={onChaosTelemetry}
          />
          <RingTrack
            activeId={activeId}
            activeDepth={depth}
            reducedMotion={reducedMotion}
            strataDemo={strataDemo}
            irisDemo={irisDemo}
            onSelectDestination={onSelectDestination}
          />
          <CameraRig
            slotIndex={slotIndex}
            depth={depth}
            slotDistance={slotDistance}
            reducedMotion={reducedMotion}
            panelOpen={panelOpen}
            orbitRef={orbitRef}
          />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
