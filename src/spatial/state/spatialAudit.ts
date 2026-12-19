/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  ANALYTICAL_DIMENSIONS,
  BRAND_ASSETS,
  FIORA_BOUNDARIES,
  FIORA_IDENTITY,
  INSIGHT_ARTICLES,
  IRIS_CARD_DIVES,
  PRODUCTS,
  STRATA_CARD_DIVES,
} from '../config/content.ts';
import { DEPTH, RING } from '../config/destinations.ts';
import { SPATIAL_COLORS } from '../config/theme.ts';
import { searchSpatialCatalog } from '../tools/searchIndex.ts';
import { buildInquiryMailtoHref, validateInquiryForm } from '../utils/contactForm.ts';
import { formatHashRoute, parseHashRoute } from '../utils/route.ts';

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

function collectFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(full));
    } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
      results.push(full);
    }
  }
  return results;
}

function runSpatialAudit(): void {
  // 1. Check all routes in RING & DEPTH round-trip cleanly
  for (const item of RING) {
    const levels = DEPTH[item.id] ?? [];
    for (const lvl of levels) {
      const parsed = parseHashRoute(formatHashRoute(item.id, lvl.depthIndex));
      assert(
        parsed.id === item.id && parsed.depth === lvl.depthIndex && parsed.route === lvl.route,
        `Route round-trip mismatch for ${item.id}:${lvl.depthIndex} (${lvl.route})`,
      );
    }
  }

  // 2. Check all files under src/spatial/ are <= 250 lines and free of forbidden patterns
  const spatialDir = path.resolve('src/spatial');
  const files = collectFiles(spatialDir);
  assert(files.length >= 20, `Expected full spatial module tree, found ${files.length}`);

  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    const lineCount = text.split('\n').length;
    assert(lineCount <= 250, `File ${file} exceeds 250 lines (${lineCount})`);

    if (!file.endsWith('spatialAudit.ts') && !file.endsWith('navCheck.ts')) {
      const lower = text.toLowerCase();
      assert(!lower.includes('venture'), `Prohibited word "venture" in ${file}`);
      assert(!text.includes('window.alert('), `Forbidden window.alert in ${file}`);
      assert(!text.includes('window.open('), `Forbidden window.open in ${file}`);
      assert(!text.includes('backdrop-blur'), `Forbidden backdrop-blur over WebGL in ${file}`);
      assert(!text.includes('animate-pulse'), `Forbidden animate-pulse dot in ${file}`);
      assert(!text.includes('@react-three/drei'), `Forbidden nested root import @react-three/drei in ${file}`);
    }
  }

  // 3. Check all referenced media assets exist on disk under public/
  const mediaPaths = [
    ...Object.values(BRAND_ASSETS),
    ...PRODUCTS.flatMap((p) => [p.videoSrc, p.videoFallbackSrc, p.posterSrc, p.logoSrc].filter(Boolean) as string[]),
  ];
  for (const webPath of mediaPaths) {
    const rel = webPath.startsWith('/') ? webPath.slice(1) : webPath;
    const diskPath = path.resolve('public', rel);
    assert(fs.existsSync(diskPath), `Missing public media asset: ${diskPath}`);
  }

  // 4. Content, panel opacity, contact form, and search verification
  const allCopy = JSON.stringify({
    FIORA_IDENTITY,
    PRODUCTS,
    STRATA_CARD_DIVES,
    IRIS_CARD_DIVES,
    ANALYTICAL_DIMENSIONS,
    INSIGHT_ARTICLES,
    FIORA_BOUNDARIES,
  }).toLowerCase();
  assert(!allCopy.includes('venture'), 'Prohibited word "venture" in FIORA copy');
  assert(FIORA_IDENTITY.primaryTagline === 'Analytics, reimagined.', 'Tagline mismatch');
  assert(FIORA_IDENTITY.supportingIdea === 'Understanding complex systems beyond the numbers.', 'Sub-line mismatch');

  const alphaMatch = SPATIAL_COLORS.panelSurface.match(/0?\.\d+/);
  const alpha = alphaMatch ? Number(alphaMatch[0]) : 1;
  assert(alpha >= 0.92, `Panel surface opacity must be >= 0.92, got ${alpha}`);

  assert(
    validateInquiryForm({
      fullName: '',
      workEmail: 'a@b.com',
      organization: '',
      product: 'strata',
      roleOrEnvironment: '',
      honeypot: '',
    }) !== null,
    'Empty name must fail validation',
  );
  assert(
    buildInquiryMailtoHref('team@example.com', 'FIO-1234', {
      fullName: 'Ada',
      workEmail: 'ada@example.com',
      organization: 'Bank A',
      product: 'strata',
      roleOrEnvironment: 'Risk',
      honeypot: '',
    }).startsWith('mailto:team@example.com?'),
    'Mailto URL malformed',
  );

  assert(searchSpatialCatalog('liquidity').some((r) => r.route === '#/strata/liquidity'), 'Search mismatch');
  assert(searchSpatialCatalog('zero footage').some((r) => r.id === 'iris'), 'Iris search mismatch');
  assert(searchSpatialCatalog('zzzz_nonexistent_token').length === 0, 'Empty search check failed');

  console.log(`M9 spatialAudit passed (${files.length} files <= 250 lines, ${mediaPaths.length} assets verified).`);
}

runSpatialAudit();
