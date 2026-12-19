/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import { SPATIAL_COLORS } from '../config/theme.ts';
import type { ChaosDomain, ChaosGlyphKind } from './chaosCycle.ts';

function drawCleanCardBase(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  accent: string,
) {
  const r = 10;
  const pad = 10;
  const cw = w - pad * 2;
  const ch = h - pad * 2;

  ctx.fillStyle = 'rgba(7, 15, 28, 0.72)';
  ctx.beginPath();
  ctx.moveTo(pad + r, pad);
  ctx.lineTo(pad + cw - r, pad);
  ctx.quadraticCurveTo(pad + cw, pad, pad + cw, pad + r);
  ctx.lineTo(pad + cw, pad + ch - r);
  ctx.quadraticCurveTo(pad + cw, pad + ch, pad + cw - r, pad + ch);
  ctx.lineTo(pad + r, pad + ch);
  ctx.quadraticCurveTo(pad, pad + ch, pad, pad + ch - r);
  ctx.lineTo(pad, pad + r);
  ctx.quadraticCurveTo(pad, pad, pad + r, pad);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(203, 216, 232, 0.18)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Crisp left accent bar
  ctx.fillStyle = accent;
  ctx.fillRect(pad + 1, pad + 18, 4, ch - 36);
}

function drawFormulaGlyph(ctx: CanvasRenderingContext2D, w: number, h: number, label: string, accent: string) {
  drawCleanCardBase(ctx, w, h, accent);

  ctx.fillStyle = '#EEF3F8';
  ctx.font = '600 28px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 34, h * 0.43);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(34, h * 0.72);
  ctx.lineTo(w - 34, h * 0.72);
  ctx.stroke();
}

function drawCurveGlyph(ctx: CanvasRenderingContext2D, w: number, h: number, label: string, accent: string) {
  drawCleanCardBase(ctx, w, h, accent);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  for (let x = 34; x <= w - 34; x += 12) {
    const t = (x - 34) / (w - 68);
    const y = h * 0.48 - Math.sin(t * Math.PI * 1.6) * 20 - t * 14;
    if (x === 34) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  ctx.fillStyle = '#CBD8E8';
  ctx.font = '600 21px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 34, h * 0.76);
}

function drawMatrixGlyph(ctx: CanvasRenderingContext2D, w: number, h: number, label: string, accent: string) {
  drawCleanCardBase(ctx, w, h, accent);

  ctx.fillStyle = accent;
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 34, h * 0.42);

  ctx.fillStyle = 'rgba(203, 216, 232, 0.76)';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText('LINKED LAYER · OK', 34, h * 0.72);
}

function drawReticleGlyph(ctx: CanvasRenderingContext2D, w: number, h: number, label: string, accent: string) {
  drawCleanCardBase(ctx, w, h, accent);

  const cx = 62;
  const cy = h * 0.5;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(cx, cy, 18, 0.3, Math.PI * 1.75);
  ctx.stroke();
  ctx.fillStyle = SPATIAL_COLORS.irisCoreAmber;
  ctx.fillRect(cx - 5, cy - 5, 10, 10);

  ctx.fillStyle = '#EEF3F8';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 100, h * 0.5);
}

function drawFlowGlyph(ctx: CanvasRenderingContext2D, w: number, h: number, label: string, accent: string) {
  drawCleanCardBase(ctx, w, h, accent);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.6;
  for (let row = 0; row < 2; row += 1) {
    const y = 52 + row * 24;
    ctx.beginPath();
    ctx.moveTo(34, y);
    ctx.quadraticCurveTo(w * 0.48, y - 10 + row * 6, w - 42, y - 2);
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(w - 38, y - 2, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#CBD8E8';
  ctx.font = '600 21px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 34, h * 0.76);
}

function drawHeatmapGlyph(ctx: CanvasRenderingContext2D, w: number, h: number, label: string, accent: string) {
  drawCleanCardBase(ctx, w, h, accent);

  const gx = 58;
  const gy = h * 0.5;
  const grad = ctx.createRadialGradient(gx, gy, 3, gx, gy, 24);
  grad.addColorStop(0, 'rgba(13, 211, 188, 0.85)');
  grad.addColorStop(1, 'rgba(13, 211, 188, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(gx, gy, 24, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#EEF3F8';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 98, h * 0.5);
}

function drawArtifactTexture(
  domain: ChaosDomain,
  kind: ChaosGlyphKind,
  label: string,
): THREE.CanvasTexture {
  const w = 320;
  const h = 136;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, w, h);
    const accent =
      domain === 'strata' ? SPATIAL_COLORS.brandCyan : SPATIAL_COLORS.brandTeal;
    if (kind === 'formula') drawFormulaGlyph(ctx, w, h, label, accent);
    else if (kind === 'curve') drawCurveGlyph(ctx, w, h, label, accent);
    else if (kind === 'matrix') drawMatrixGlyph(ctx, w, h, label, accent);
    else if (kind === 'reticle') drawReticleGlyph(ctx, w, h, label, accent);
    else if (kind === 'flow') drawFlowGlyph(ctx, w, h, label, accent);
    else drawHeatmapGlyph(ctx, w, h, label, accent);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export interface ChaosTextureAtlas {
  getTexture: (domain: ChaosDomain, kind: ChaosGlyphKind, label: string) => THREE.CanvasTexture;
  dispose: () => void;
}

export function createChaosTextureAtlas(
  specs: Array<{ domain: ChaosDomain; glyphKind: ChaosGlyphKind; label: string }>,
): ChaosTextureAtlas {
  const cache = new Map<string, THREE.CanvasTexture>();

  for (const item of specs) {
    const key = `${item.domain}:${item.glyphKind}:${item.label}`;
    if (!cache.has(key)) {
      cache.set(key, drawArtifactTexture(item.domain, item.glyphKind, item.label));
    }
  }

  return {
    getTexture: (domain: ChaosDomain, kind: ChaosGlyphKind, label: string) => {
      const key = `${domain}:${kind}:${label}`;
      const existing = cache.get(key);
      if (existing) return existing;
      const created = drawArtifactTexture(domain, kind, label);
      cache.set(key, created);
      return created;
    },
    dispose: () => {
      for (const tex of cache.values()) tex.dispose();
      cache.clear();
    },
  };
}
