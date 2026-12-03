import {
  resolveActiveServiceIndex,
  type ServicesViewportProfile,
} from './servicesCatalog';

export const SERVICES_SCROLL_CONFIG = {
  scrollPerServiceMobileVh: 13,
  scrollPerServiceTabletPortraitVh: 15,
  scrollPerServiceTabletLandscapeVh: 17,
  scrollPerServiceDesktopVh: 18,
  dampingTimeConstantMs: 48,
  settleIdleDelayMs: 170,
  settleDurationMs: 280,
  settleThreshold: 0.025,
} as const;

export function clampServiceProgress(value: number, totalItems: number): number {
  const maxIndex = Math.max(0, totalItems - 1);
  if (!Number.isFinite(value)) return 0;
  return Math.min(maxIndex, Math.max(0, value));
}

export function getNearestServiceIndex(
  progressPos: number,
  totalItems: number,
): number {
  return resolveActiveServiceIndex(progressPos, totalItems);
}

/**
 * Exponential scrub smoothing adapted from ArcCardCarousel:
 * chases the native scroll target tightly and symmetrically in both directions.
 */
export function computeDampedPosition(
  current: number,
  target: number,
  dtMs: number,
  timeConstantMs: number = SERVICES_SCROLL_CONFIG.dampingTimeConstantMs,
): number {
  if (dtMs <= 0 || timeConstantMs <= 0) return target;
  const factor = 1 - Math.exp(-dtMs / timeConstantMs);
  const next = current + (target - current) * factor;
  return Math.abs(target - next) < 1e-3 ? target : next;
}

export function computeTrackHeightCss(
  totalItems: number,
  viewport: boolean | ServicesViewportProfile,
): string {
  const steps = Math.max(0, totalItems - 1);
  let perStepVh: number;

  if (typeof viewport === 'boolean') {
    perStepVh = viewport
      ? SERVICES_SCROLL_CONFIG.scrollPerServiceDesktopVh
      : SERVICES_SCROLL_CONFIG.scrollPerServiceMobileVh;
  } else if (viewport === 'laptop' || viewport === 'desktopWide') {
    perStepVh = SERVICES_SCROLL_CONFIG.scrollPerServiceDesktopVh;
  } else if (viewport === 'tabletLandscape') {
    perStepVh = SERVICES_SCROLL_CONFIG.scrollPerServiceTabletLandscapeVh;
  } else if (viewport === 'tabletPortrait') {
    perStepVh = SERVICES_SCROLL_CONFIG.scrollPerServiceTabletPortraitVh;
  } else {
    perStepVh = SERVICES_SCROLL_CONFIG.scrollPerServiceMobileVh;
  }

  return `calc(100svh + ${steps * perStepVh}svh)`;
}

export function computeTargetScrollYForIndex(params: {
  targetIndex: number;
  totalItems: number;
  trackTopDocumentY: number;
  scrollableDistancePx: number;
}): number {
  const { targetIndex, totalItems, trackTopDocumentY, scrollableDistancePx } =
    params;
  const maxIndex = Math.max(1, totalItems - 1);
  const clamped = clampServiceProgress(targetIndex, totalItems);
  return trackTopDocumentY + (clamped / maxIndex) * Math.max(0, scrollableDistancePx);
}

export function easeInOutCubic(t: number): number {
  const clamped = Math.min(1, Math.max(0, t));
  return clamped < 0.5
    ? 4 * clamped * clamped * clamped
    : 1 - Math.pow(-2 * clamped + 2, 3) / 2;
}
