/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState, type RefObject } from 'react';
import {
  goTo,
  nextDepth,
  nextSlot,
  prevDepth,
  prevSlot,
} from '../state/navController.ts';
import { shouldIgnoreKeyTarget, type SpatialAction } from './gestureMath.ts';

export type InputSourceLabel = 'idle' | 'keyboard' | 'orbit' | 'wheel' | 'click';

function dispatchSpatialAction(action: SpatialAction): void {
  if (action === 'prevSlot') prevSlot();
  else if (action === 'nextSlot') nextSlot();
  else if (action === 'nextDepth') nextDepth();
  else if (action === 'prevDepth') prevDepth();
  else if (action === 'goUniverse') goTo('universe', 0);
}

export function useSpatialInput(
  _stageRef: RefObject<HTMLElement | null>,
  paused = false,
) {
  const [lastInput, setLastInput] = useState<InputSourceLabel>('idle');

  useEffect(() => {
    if (paused) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (shouldIgnoreKeyTarget(event.target)) return;

      let action: SpatialAction | null = null;
      if (event.key === 'ArrowLeft') action = 'prevSlot';
      else if (event.key === 'ArrowRight') action = 'nextSlot';
      else if (event.key === 'ArrowDown') action = 'nextDepth';
      else if (event.key === 'ArrowUp') action = 'prevDepth';
      else if (event.key === 'Home') action = 'goUniverse';

      if (!action) return;
      event.preventDefault();
      dispatchSpatialAction(action);
      setLastInput('keyboard');
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [paused]);

  return {
    lastInput,
    markClickInput: () => setLastInput('click'),
    markOrbitInput: () => setLastInput('orbit'),
  };
}
