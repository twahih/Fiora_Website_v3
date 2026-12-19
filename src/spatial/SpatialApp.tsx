/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import type { DestinationId } from './config/destinations.ts';
import { SPATIAL_COLORS } from './config/theme.ts';
import { shouldIgnoreKeyTarget } from './input/gestureMath.ts';
import { useSpatialInput } from './input/useSpatialInput.ts';
import { AboutPanel } from './panels/AboutPanel.tsx';
import { ApproachPanel } from './panels/ApproachPanel.tsx';
import { ContactPanel } from './panels/ContactPanel.tsx';
import { HomePanel } from './panels/HomePanel.tsx';
import { InsightsPanel } from './panels/InsightsPanel.tsx';
import { IrisPanel } from './panels/IrisPanel.tsx';
import { PanelStage } from './panels/PanelStage.tsx';
import { StrataPanel } from './panels/StrataPanel.tsx';
import type { QualityTier } from './scene/chaosCycle.ts';
import { SpatialCanvas } from './scene/SpatialCanvas.tsx';
import { createWorldOrbitState } from './scene/worldOrbit.ts';
import { getSlotAngle } from './scene/ringLayout.ts';
import {
  bindBrowserHistory,
  getCurrent,
  goTo,
  nextDepth,
  nextSlot,
  prevDepth,
  prevSlot,
  subscribe,
  type NavigationState,
} from './state/navController.ts';
import {
  DEFAULT_IRIS_DEMO,
  DEFAULT_STRATA_DEMO,
  type IrisDemoState,
  type StrataDemoState,
} from './state/demoState.ts';
import { GUIDED_TOUR_STOPS } from './config/tour.ts';
import { ReadingViewModal } from './tools/ReadingViewModal.tsx';
import { SearchModal } from './tools/SearchModal.tsx';
import { VideoWalkthroughModal } from './tools/VideoWalkthroughModal.tsx';
import { RingPagerHUD } from './ui/RingPagerHUD.tsx';
import { SpatialDemoDock } from './ui/SpatialDemoDock.tsx';
import { SpatialLabelsOverlay } from './ui/SpatialLabelsOverlay.tsx';
import { TopNav } from './ui/TopNav.tsx';
import { TourCaptionBar } from './ui/TourCaptionBar.tsx';
import { trackSpatialEvent } from './utils/analytics.ts';
import { isDebugMode } from './utils/route.ts';

export function SpatialApp() {
  const [navState, setNavState] = useState<NavigationState>(() => getCurrent());
  const [searchOpen, setSearchOpen] = useState(false);
  const [readingOpen, setReadingOpen] = useState(false);
  const [videoProduct, setVideoProduct] = useState<'strata' | 'iris' | null>(null);
  const [freeOrbited, setFreeOrbited] = useState(false);
  const [panelCollapsed, setPanelCollapsed] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [strataDemo, setStrataDemo] = useState<StrataDemoState>(DEFAULT_STRATA_DEMO);
  const [irisDemo, setIrisDemo] = useState<IrisDemoState>(DEFAULT_IRIS_DEMO);
  const [tourIndex, setTourIndex] = useState<number | null>(null);
  const [tourPlaying, setTourPlaying] = useState(false);
  const [tourProgress, setTourProgress] = useState(0);
  const [chaosDebug, setChaosDebug] = useState<{
    tier: QualityTier;
    stage: string;
    order: number;
  }>({ tier: 'high', stage: 'fragmented', order: 0 });

  const stageRef = useRef<HTMLDivElement>(null);
  const orbitRef = useRef(createWorldOrbitState());
  const debugEnabled = isDebugMode();
  const anyModalOpen = searchOpen || readingOpen || videoProduct !== null;
  const { lastInput, markClickInput, markOrbitInput } = useSpatialInput(stageRef, anyModalOpen);

  useEffect(() => {
    const unbind = bindBrowserHistory();
    const unsub = subscribe((state) => {
      setNavState(state);
      setFreeOrbited(false);
      trackSpatialEvent('spatial_view', { id: state.id, depth: state.depth, route: state.route });
    });
    return () => {
      unsub();
      unbind();
    };
  }, []);

  useEffect(() => {
    const onShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((open) => !open);
        return;
      }
      if (e.key === '/' && !shouldIgnoreKeyTarget(e.target) && !anyModalOpen) {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }
      if (e.key === 'Escape' && !anyModalOpen && !shouldIgnoreKeyTarget(e.target)) {
        goTo('universe', 0);
      }
    };
    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
  }, [anyModalOpen]);

  const handleSelectDestination = (id: DestinationId, depth = 0) => {
    markClickInput();
    setHasInteracted(true);
    setReadingOpen(false);
    setPanelCollapsed(false);
    orbitRef.current.yawOffset = 0;
    orbitRef.current.pitchOffset = 0;
    orbitRef.current.zoomOffset = 0;
    orbitRef.current.userAdjusted = false;
    setFreeOrbited(false);

    // Sync meaningful depth defaults when jumping into specific moons
    if (id === 'strata') {
      if (depth === 2) {
        setStrataDemo((prev) => ({ ...prev, exploded: true }));
      } else if (depth === 4) {
        setStrataDemo((prev) => ({ ...prev, shock: Math.max(prev.shock, 0.55) }));
      }
    } else if (id === 'iris') {
      if (depth === 2) {
        setIrisDemo((prev) => ({ ...prev, layer: 'zones' }));
      } else if (depth === 3) {
        setIrisDemo((prev) => ({ ...prev, layer: 'flow' }));
      } else if (depth === 4) {
        setIrisDemo((prev) => ({ ...prev, density: 'peak', layer: 'all' }));
      }
    }

    goTo(id, depth);
  };

  const goToTourStop = (index: number) => {
    const safeIdx = Math.max(0, Math.min(GUIDED_TOUR_STOPS.length - 1, index));
    const stop = GUIDED_TOUR_STOPS[safeIdx];
    setTourIndex(safeIdx);
    setTourProgress(0);
    setHasInteracted(true);
    setReadingOpen(false);
    setSearchOpen(false);
    setVideoProduct(null);
    orbitRef.current.yawOffset = 0;
    orbitRef.current.pitchOffset = 0;
    orbitRef.current.zoomOffset = 0;
    orbitRef.current.userAdjusted = false;
    setFreeOrbited(false);

    if (stop.strataState) setStrataDemo(stop.strataState);
    if (stop.irisState) setIrisDemo(stop.irisState);
    goTo(stop.destination, stop.depth);
  };

  const handleStartTour = () => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTourPlaying(!prefersReduced);
    goToTourStop(0);
  };

  const handleExitTour = () => {
    setTourIndex(null);
    setTourPlaying(false);
    setTourProgress(0);
    setPanelCollapsed(false);
  };

  useEffect(() => {
    if (tourIndex === null || !tourPlaying || anyModalOpen) return;
    const stop = GUIDED_TOUR_STOPS[tourIndex];
    const startTs = performance.now() - tourProgress * stop.durationMs;

    const timer = window.setInterval(() => {
      const elapsed = performance.now() - startTs;
      const pct = Math.min(1, elapsed / stop.durationMs);
      setTourProgress(pct);
      if (pct >= 1) {
        if (tourIndex < GUIDED_TOUR_STOPS.length - 1) {
          goToTourStop(tourIndex + 1);
        } else {
          setTourPlaying(false);
        }
      }
    }, 60);

    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tourIndex, tourPlaying, anyModalOpen]);

  const handleRecenterOrbit = () => {
    orbitRef.current.yawOffset = 0;
    orbitRef.current.pitchOffset = 0;
    orbitRef.current.zoomOffset = 0;
    orbitRef.current.yawVelocity = 0;
    orbitRef.current.pitchVelocity = 0;
    orbitRef.current.userAdjusted = false;
    setFreeOrbited(false);
  };

  const renderPanelContent = (id: DestinationId, depth: number) => {
    if (id === 'universe') {
      return <HomePanel onNavigate={handleSelectDestination} />;
    }
    if (id === 'strata') {
      return (
        <StrataPanel
          depth={depth}
          onSelectDepth={(d) => handleSelectDestination('strata', d)}
          onNavigate={handleSelectDestination}
          onOpenVideo={(p) => setVideoProduct(p)}
        />
      );
    }
    if (id === 'iris') {
      return (
        <IrisPanel
          depth={depth}
          onSelectDepth={(d) => handleSelectDestination('iris', d)}
          onNavigate={handleSelectDestination}
          onOpenVideo={(p) => setVideoProduct(p)}
        />
      );
    }
    if (id === 'approach') {
      return (
        <ApproachPanel
          depth={depth}
          onSelectDepth={(d) => handleSelectDestination('approach', d)}
          onNavigate={handleSelectDestination}
        />
      );
    }
    if (id === 'insights') {
      return (
        <InsightsPanel
          depth={depth}
          onSelectDepth={(d) => handleSelectDestination('insights', d)}
          onNavigate={handleSelectDestination}
        />
      );
    }
    if (id === 'about') {
      return <AboutPanel onNavigate={handleSelectDestination} />;
    }
    return <ContactPanel />;
  };

  const angleDeg = Math.round((getSlotAngle(navState.slotIndex) * 180) / Math.PI);

  return (
    <div
      ref={stageRef}
      className="relative h-screen w-full overflow-hidden select-none text-[#EEF3F8]"
      style={{ backgroundColor: SPATIAL_COLORS.fieldBg, touchAction: 'none' }}
    >
      <SpatialCanvas
        activeId={navState.id}
        slotIndex={navState.slotIndex}
        depth={navState.depth}
        slotDistance={navState.slotDistance}
        orbitRef={orbitRef}
        strataDemo={strataDemo}
        irisDemo={irisDemo}
        panelOpen={navState.id !== 'universe' && !panelCollapsed && tourIndex === null}
        onOrbitInteract={() => {
          setFreeOrbited(true);
          setHasInteracted(true);
          if (tourPlaying) setTourPlaying(false);
          markOrbitInput();
        }}
        onSelectDestination={(id, depth) => {
          if (tourIndex !== null) handleExitTour();
          handleSelectDestination(id, depth ?? 0);
        }}
        onChaosTelemetry={debugEnabled ? setChaosDebug : undefined}
      />

      <SpatialLabelsOverlay
        activeId={navState.id}
        activeDepth={navState.depth}
        onSelect={(id, depth) => {
          if (tourIndex !== null) handleExitTour();
          handleSelectDestination(id, depth);
        }}
      />

      <TopNav
        activeId={navState.id}
        onNavigate={(id) => {
          if (tourIndex !== null) handleExitTour();
          handleSelectDestination(id, 0);
        }}
        onOpenSearch={() => setSearchOpen(true)}
        onToggleReading={() => setReadingOpen((open) => !open)}
        isReadingOpen={readingOpen}
      />

      <PanelStage
        navState={navState}
        collapsed={panelCollapsed}
        onToggleCollapse={() => setPanelCollapsed((c) => !c)}
        onNavigate={handleSelectDestination}
        onStartTour={handleStartTour}
        tourActive={tourIndex !== null}
        hasInteracted={hasInteracted}
        renderContent={renderPanelContent}
      />

      {tourIndex === null && (
        <SpatialDemoDock
          activeId={navState.id}
          strataDemo={strataDemo}
          irisDemo={irisDemo}
          onChangeStrata={setStrataDemo}
          onChangeIris={setIrisDemo}
        />
      )}

      {tourIndex !== null && (
        <TourCaptionBar
          stop={GUIDED_TOUR_STOPS[tourIndex]}
          stopIndex={tourIndex}
          totalStops={GUIDED_TOUR_STOPS.length}
          playing={tourPlaying}
          progress={tourProgress}
          onTogglePlay={() => {
            if (tourProgress >= 1 && tourIndex === GUIDED_TOUR_STOPS.length - 1) {
              goToTourStop(0);
              setTourPlaying(true);
            } else {
              setTourPlaying((p) => !p);
            }
          }}
          onPrev={() => goToTourStop(tourIndex - 1)}
          onNext={() => {
            if (tourIndex < GUIDED_TOUR_STOPS.length - 1) {
              goToTourStop(tourIndex + 1);
            } else {
              handleExitTour();
            }
          }}
          onExit={handleExitTour}
          onBookWalkthrough={() => {
            handleExitTour();
            handleSelectDestination('contact', 0);
          }}
        />
      )}

      <RingPagerHUD
        navState={navState}
        freeOrbited={freeOrbited}
        tourActive={tourIndex !== null}
        onStartTour={handleStartTour}
        onRecenter={handleRecenterOrbit}
        onPrevSlot={() => {
          if (tourIndex !== null) handleExitTour();
          markClickInput();
          prevSlot();
        }}
        onNextSlot={() => {
          if (tourIndex !== null) handleExitTour();
          markClickInput();
          nextSlot();
        }}
        onPrevDepth={() => {
          if (tourIndex !== null) handleExitTour();
          markClickInput();
          prevDepth();
        }}
        onNextDepth={() => {
          if (tourIndex !== null) handleExitTour();
          markClickInput();
          nextDepth();
        }}
        onSelectDestination={(id, depth) => {
          if (tourIndex !== null) handleExitTour();
          handleSelectDestination(id, depth);
        }}
      />

      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelect={handleSelectDestination}
      />

      <ReadingViewModal
        isOpen={readingOpen}
        onClose={() => setReadingOpen(false)}
        onNavigateIn3D={handleSelectDestination}
        onOpenVideo={(p) => setVideoProduct(p)}
      />

      <VideoWalkthroughModal
        productId={videoProduct}
        onClose={() => setVideoProduct(null)}
      />

      {debugEnabled && (
        <aside
          aria-label="Navigation debug readout"
          className="fixed bottom-16 left-4 z-40 rounded border border-white/15 px-3 py-2 font-mono text-xs text-[#CBD8E8]"
          style={{ backgroundColor: SPATIAL_COLORS.panelSurface }}
        >
          id={navState.id} · slot={navState.slotIndex} · depth={navState.depth} · angle=
          {angleDeg}deg · input={lastInput} · tier={chaosDebug.tier} ({chaosDebug.stage}{' '}
          {chaosDebug.order}%) · {navState.route}
        </aside>
      )}
    </div>
  );
}
