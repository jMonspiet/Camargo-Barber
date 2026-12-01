import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUTOPLAY_INTERVAL_MS,
  CAROUSEL_MOTION,
  MIN_DRAG_THRESHOLD_PX,
  computeCarouselResponsiveLayout,
  computeNearestIndexFromDrag,
  computeTrackTranslateX,
  getSlideVisualState,
  normalizeLogicalIndex,
  recenterVirtualIndex,
  shouldPauseAutoplay,
} from './carouselMath';
import { STUDIO_CERTIFICATES } from './studioConfig';

test('carousel transition timing uses editorial cubic-bezier within 500-700ms and 5s autoplay', () => {
  assert.equal(CAROUSEL_MOTION.easingCss, 'cubic-bezier(0.22, 1, 0.36, 1)');
  assert.ok(CAROUSEL_MOTION.durationMs >= 500 && CAROUSEL_MOTION.durationMs <= 700);
  assert.equal(AUTOPLAY_INTERVAL_MS, 5000);
  assert.ok(MIN_DRAG_THRESHOLD_PX >= 16);
});

test('shouldPauseAutoplay pauses on hover, drag, keyboard interaction, hidden tab, or reduced motion', () => {
  const base = {
    isHovered: false,
    isDragging: false,
    isKeyboardActive: false,
    isTabHidden: false,
    prefersReducedMotion: false,
  };
  assert.equal(shouldPauseAutoplay(base), false);
  assert.equal(shouldPauseAutoplay({ ...base, isHovered: true }), true);
  assert.equal(shouldPauseAutoplay({ ...base, isDragging: true }), true);
  assert.equal(shouldPauseAutoplay({ ...base, isKeyboardActive: true }), true);
  assert.equal(shouldPauseAutoplay({ ...base, isTabHidden: true }), true);
  assert.equal(
    shouldPauseAutoplay({ ...base, prefersReducedMotion: true }),
    true,
  );
});

test('active item has full focus while inactive items are scaled down, blurred, dimmed, and desaturated', () => {
  const active = getSlideVisualState(0);
  assert.equal(active.isActive, true);
  assert.equal(active.scale, 1);
  assert.equal(active.blurPx, 0);
  assert.equal(active.opacity, 1);
  assert.equal(active.saturate, 1);
  assert.equal(active.textOpacity, 1);

  const adjacent = getSlideVisualState(1);
  assert.equal(adjacent.isActive, false);
  assert.ok(adjacent.scale >= 0.78 && adjacent.scale <= 0.85);
  assert.ok(adjacent.blurPx >= 3 && adjacent.blurPx <= 5);
  assert.ok(adjacent.opacity >= 0.45 && adjacent.opacity <= 0.6);
  assert.ok(adjacent.saturate < 1);
  assert.ok(adjacent.textOpacity < 0.6);

  const far = getSlideVisualState(2);
  assert.equal(far.isActive, false);
  assert.ok(far.scale >= 0.78 && far.scale <= 0.85);
  assert.ok(far.blurPx >= 3 && far.blurPx <= 5);
  assert.ok(far.opacity >= 0.45 && far.opacity <= 0.6);
});

test('computeTrackTranslateX centers active slide horizontally in stage', () => {
  const translate0 = computeTrackTranslateX({
    stageWidth: 920,
    slideWidth: 340,
    gap: 18,
    activeIndex: 0,
  });
  // Stage center = 460, Slide 0 center = 170 => translate = 290
  assert.equal(translate0, 290);

  const translate2 = computeTrackTranslateX({
    stageWidth: 920,
    slideWidth: 340,
    gap: 18,
    activeIndex: 2,
  });
  // Slide 2 center = 2 * 358 + 170 = 886, stage center = 460 => translate = -426
  assert.equal(translate2, -426);
});

test('computeNearestIndexFromDrag enforces minimum drag threshold and snaps smoothly', () => {
  // Tiny movement below minimum drag threshold does not accidentally advance
  assert.equal(
    computeNearestIndexFromDrag({
      slideWidth: 340,
      gap: 18,
      activeIndex: 5,
      dragOffsetPx: -12,
      velocityPxPerMs: 0.8,
      totalItems: 15,
    }),
    5,
  );

  // Drag past midpoint snaps to next slide
  assert.equal(
    computeNearestIndexFromDrag({
      slideWidth: 340,
      gap: 18,
      activeIndex: 5,
      dragOffsetPx: -210,
      velocityPxPerMs: 0.1,
      totalItems: 15,
    }),
    6,
  );

  // Quick swipe left past threshold advances cleanly
  assert.equal(
    computeNearestIndexFromDrag({
      slideWidth: 273,
      gap: 0,
      activeIndex: 5,
      dragOffsetPx: -48,
      velocityPxPerMs: 0.6,
      totalItems: 15,
    }),
    6,
  );

  // Quick swipe right goes back cleanly
  assert.equal(
    computeNearestIndexFromDrag({
      slideWidth: 340,
      gap: 18,
      activeIndex: 5,
      dragOffsetPx: 50,
      velocityPxPerMs: 0.5,
      totalItems: 15,
    }),
    4,
  );
});

test('circular helpers and responsive layout cover desktop two-column stage and mobile width', () => {
  assert.equal(normalizeLogicalIndex(-1, 5), 4);
  assert.equal(normalizeLogicalIndex(5, 5), 0);
  assert.equal(recenterVirtualIndex(4, 5), 9);
  assert.equal(recenterVirtualIndex(10, 5), 5);

  const narrowMobile = computeCarouselResponsiveLayout(320);
  assert.ok(narrowMobile.slideWidth >= 210 && narrowMobile.slideWidth <= 220);

  const mobile = computeCarouselResponsiveLayout(390);
  assert.ok(mobile.slideWidth >= 255 && mobile.slideWidth <= 295);

  const compactDesktopRightCol = computeCarouselResponsiveLayout(650);
  assert.ok(
    compactDesktopRightCol.slideWidth >= 260 &&
      compactDesktopRightCol.slideWidth <= 320,
  );

  const wideDesktopRightCol = computeCarouselResponsiveLayout(920);
  assert.ok(
    wideDesktopRightCol.slideWidth >= 325 &&
      wideDesktopRightCol.slideWidth <= 370,
  );
  assert.equal(STUDIO_CERTIFICATES.length, 5);
});
