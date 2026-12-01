import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DIAGONAL_GEOMETRY,
  HERO_MOTION_PARAMS,
  HERO_REVEAL_TIMINGS_S,
  LOADING_TIMINGS_MS,
  SCROLL_REVEAL_PARAMS,
  computeContinuousDiagonalPath,
  isValidExternalHttpsUrl,
  shouldSkipLoadingIntro,
} from './loadingSequence';
import { STUDIO_ASSETS, STUDIO_LINKS } from './studioConfig';

test('loading sequence preserves approved assembly, dwell, and curtain timings', () => {
  assert.equal(LOADING_TIMINGS_MS.symbolDuration, 900);
  assert.equal(LOADING_TIMINGS_MS.studio7Duration, 650);
  assert.equal(LOADING_TIMINGS_MS.barberDuration, 500);
  assert.equal(LOADING_TIMINGS_MS.curtainExitDuration, 1000);
  assert.ok(LOADING_TIMINGS_MS.dwellDuration >= 400);
});

test('shouldSkipLoadingIntro replays on every normal load and skips only for reduced motion or autostart', () => {
  assert.equal(
    shouldSkipLoadingIntro({ prefersReducedMotion: false, search: '' }),
    false,
  );
  assert.equal(
    shouldSkipLoadingIntro({ prefersReducedMotion: true, search: '' }),
    true,
  );
  assert.equal(
    shouldSkipLoadingIntro({
      prefersReducedMotion: false,
      search: '?autostart=1',
    }),
    true,
  );
});

test('Etapa 03 diagonal geometry and continuation math remain colinear to right edge', () => {
  assert.equal(DIAGONAL_GEOMETRY.desktopTopSplitPercent, 28);
  assert.equal(DIAGONAL_GEOMETRY.desktopBottomSplitPercent, 72);

  // Slope of Hero diagonal: (72 - 28) / 100 = 0.44
  // Slope of continuation wedge: (100 - 72) / continuationHeightSvh must equal 0.44
  const heroSlope =
    (DIAGONAL_GEOMETRY.desktopBottomSplitPercent -
      DIAGONAL_GEOMETRY.desktopTopSplitPercent) /
    100;
  const continuationSlope =
    (100 - DIAGONAL_GEOMETRY.desktopBottomSplitPercent) /
    DIAGONAL_GEOMETRY.continuationHeightSvh;
  assert.ok(Math.abs(heroSlope - continuationSlope) < 1e-9);
});

test('Etapa 06 continuous diagonal preserves Hero slope across Seção 02 and Seção 03', () => {
  const desktop = computeContinuousDiagonalPath({
    width: 1440,
    heroHeight: 900,
    section2Height: 900,
    section3Height: 900,
  });

  const heroSlopePx = (0.44 * 1440) / 900;
  const upperSlopePx = (desktop.width - desktop.startX) / desktop.bounceY;
  const lowerSlopePx =
    (desktop.width - desktop.bottomX) /
    (desktop.totalHeight - desktop.bounceY);

  assert.equal(desktop.bouncesInSection2, true);
  assert.ok(Math.abs(upperSlopePx - heroSlopePx) < 1e-6);
  assert.ok(Math.abs(lowerSlopePx - heroSlopePx) < 1e-6);
  assert.ok(desktop.seamX > 0 && desktop.seamX < desktop.width);
  assert.ok(desktop.bottomX > 0 && desktop.bottomX < desktop.width);

  // Tall viewport where bounce occurs inside Seção 03
  const tallViewport = computeContinuousDiagonalPath({
    width: 1280,
    heroHeight: 1400,
    section2Height: 780,
    section3Height: 780,
  });
  assert.equal(tallViewport.bouncesInSection2, false);
  assert.ok(tallViewport.seamX < tallViewport.width);
  assert.ok(tallViewport.bottomX < tallViewport.width);
});

test('Hero and Etapa 05/06 scroll reveal timings match exact specification', () => {
  assert.equal(HERO_MOTION_PARAMS.portraitOffsetY, 65);
  assert.equal(HERO_MOTION_PARAMS.portraitInitialScale, 1.03);
  assert.equal(HERO_MOTION_PARAMS.contentOffsetY, 28);
  assert.equal(HERO_REVEAL_TIMINGS_S.portraitDuration, 1.4);

  assert.equal(SCROLL_REVEAL_PARAMS.durationS, 0.85);
  assert.equal(SCROLL_REVEAL_PARAMS.photoOffsetY, 35);
  assert.equal(SCROLL_REVEAL_PARAMS.headlineOffsetY, 25);
  assert.equal(SCROLL_REVEAL_PARAMS.headlineDelayS, 0.12);
  assert.equal(SCROLL_REVEAL_PARAMS.descriptionOffsetY, 20);
  assert.equal(SCROLL_REVEAL_PARAMS.descriptionDelayS, 0.22);
});

test('uses provided real service assets and valid external HTTPS destinations', () => {
  assert.ok(
    STUDIO_ASSETS.portraitTransparent.includes(
      'Retrato_Jovem_com__culos_e_Casaco_Preto_f92e1f93.png',
    ),
  );
  assert.ok(
    STUDIO_ASSETS.serviceCarePhoto.includes(
      'Barbearia__barba_e_toalha_relaxante_3a01b105.png',
    ),
  );
  assert.ok(
    STUDIO_ASSETS.servicePrecisionPhoto.includes(
      'Corte_Moderno_no_Barbeiro_3a37ead4.png',
    ),
  );
  assert.equal(isValidExternalHttpsUrl(STUDIO_LINKS.booking), true);
  assert.equal(isValidExternalHttpsUrl(STUDIO_LINKS.instagram), true);
});
