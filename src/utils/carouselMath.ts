export const CAROUSEL_MOTION = {
  durationMs: 600,
  easingCss: 'cubic-bezier(0.22, 1, 0.36, 1)',
  easingTuple: [0.22, 1, 0.36, 1] as const,
} as const;

export const AUTOPLAY_INTERVAL_MS = 5000;
export const MIN_DRAG_THRESHOLD_PX = 20;

export interface AutoplayPauseInput {
  isHovered: boolean;
  isDragging: boolean;
  isKeyboardActive: boolean;
  isTabHidden: boolean;
  prefersReducedMotion: boolean;
}

export function shouldPauseAutoplay({
  isHovered,
  isDragging,
  isKeyboardActive,
  isTabHidden,
  prefersReducedMotion,
}: AutoplayPauseInput): boolean {
  return (
    isHovered ||
    isDragging ||
    isKeyboardActive ||
    isTabHidden ||
    prefersReducedMotion
  );
}

export interface SlideVisualState {
  isActive: boolean;
  scale: number;
  blurPx: number;
  opacity: number;
  saturate: number;
  textOpacity: number;
  textBlurPx: number;
  zIndex: number;
}

export interface TrackTranslateInput {
  stageWidth: number;
  slideWidth: number;
  gap: number;
  activeIndex: number;
  dragOffsetPx?: number;
}

export interface NearestSlideInput {
  slideWidth: number;
  gap: number;
  activeIndex: number;
  dragOffsetPx: number;
  velocityPxPerMs?: number;
  totalItems: number;
}

export interface CarouselResponsiveLayout {
  slideWidth: number;
  gap: number;
}

/**
 * Computes slide width and spacing inside the carousel stage itself
 * (full viewport width on mobile, right column width on desktop).
 */
export function computeCarouselResponsiveLayout(
  stageWidth: number,
): CarouselResponsiveLayout {
  const safeWidth = Math.max(stageWidth, 280);

  // Ultra-narrow mobile (< 360px stage, e.g. 320px): leave clearance for lateral arrows
  if (safeWidth < 360) {
    return {
      slideWidth: Math.round(Math.max(210, safeWidth * 0.66)),
      gap: 0,
    };
  }

  // Mobile (360px .. 479px stage): active photo occupies ~70% width with side peeks
  if (safeWidth < 480) {
    return {
      slideWidth: Math.round(
        Math.min(300, Math.max(240, safeWidth * 0.7)),
      ),
      gap: 0,
    };
  }

  // Tablet or compact desktop right-column (480px .. 760px stage)
  if (safeWidth < 760) {
    return {
      slideWidth: Math.round(
        Math.min(325, Math.max(255, safeWidth * 0.43)),
      ),
      gap: 14,
    };
  }

  // Wide desktop right-column (>= 760px stage): active slide centered, neighbors flanking cleanly
  return {
    slideWidth: Math.round(
      Math.min(370, Math.max(300, safeWidth * 0.37)),
    ),
    gap: 18,
  };
}

export function computeTrackTranslateX({
  stageWidth,
  slideWidth,
  gap,
  activeIndex,
  dragOffsetPx = 0,
}: TrackTranslateInput): number {
  const step = slideWidth + gap;
  const centerOfStage = stageWidth / 2;
  const centerOfActiveSlide = activeIndex * step + slideWidth / 2;
  return centerOfStage - centerOfActiveSlide + dragOffsetPx;
}

export function computeNearestIndexFromDrag({
  slideWidth,
  gap,
  activeIndex,
  dragOffsetPx,
  velocityPxPerMs = 0,
  totalItems,
}: NearestSlideInput): number {
  if (totalItems <= 1) return 0;

  const maxIndex = totalItems - 1;
  if (Math.abs(dragOffsetPx) < MIN_DRAG_THRESHOLD_PX) {
    return Math.min(maxIndex, Math.max(0, activeIndex));
  }

  const step = Math.max(slideWidth + gap, 1);
  const rawFloatIndex = activeIndex - dragOffsetPx / step;

  // Quick directional swipe/flick or deliberate drag beyond threshold advances cleanly
  if (Math.abs(velocityPxPerMs) >= 0.3 && Math.abs(dragOffsetPx) >= MIN_DRAG_THRESHOLD_PX) {
    const direction = dragOffsetPx < 0 ? 1 : -1;
    return Math.min(maxIndex, Math.max(0, activeIndex + direction));
  }

  const nearest = Math.round(rawFloatIndex);
  return Math.min(maxIndex, Math.max(0, nearest));
}

function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

/**
 * Computes depth-of-field styling (scale, blur, opacity, saturation, and text emphasis)
 * as a smooth continuous function of distance from the focal center.
 */
export function getSlideVisualState(distanceFromCenter: number): SlideVisualState {
  const d = Math.max(0, distanceFromCenter);

  if (d <= 0.001) {
    return {
      isActive: true,
      scale: 1,
      blurPx: 0,
      opacity: 1,
      saturate: 1,
      textOpacity: 1,
      textBlurPx: 0,
      zIndex: 30,
    };
  }

  if (d <= 1) {
    return {
      isActive: false,
      scale: Number(lerp(1, 0.82, d).toFixed(3)),
      blurPx: Number(lerp(0, 3.8, d).toFixed(2)),
      opacity: Number(lerp(1, 0.54, d).toFixed(3)),
      saturate: Number(lerp(1, 0.74, d).toFixed(3)),
      textOpacity: Number(lerp(1, 0.45, d).toFixed(3)),
      textBlurPx: Number(lerp(0, 0.8, d).toFixed(2)),
      zIndex: d < 0.5 ? 25 : 20,
    };
  }

  const outerT = Math.min(1, d - 1);
  return {
    isActive: false,
    scale: Number(lerp(0.82, 0.78, outerT).toFixed(3)),
    blurPx: Number(lerp(3.8, 5, outerT).toFixed(2)),
    opacity: Number(lerp(0.54, 0.46, outerT).toFixed(3)),
    saturate: Number(lerp(0.74, 0.65, outerT).toFixed(3)),
    textOpacity: Number(lerp(0.45, 0.34, outerT).toFixed(3)),
    textBlurPx: Number(lerp(0.8, 1.4, outerT).toFixed(2)),
    zIndex: 10,
  };
}

export function normalizeLogicalIndex(index: number, total: number): number {
  const safeTotal = Math.max(total, 1);
  return ((index % safeTotal) + safeTotal) % safeTotal;
}

export function recenterVirtualIndex(
  virtualIndex: number,
  total: number,
): number {
  const safeTotal = Math.max(total, 1);
  return safeTotal + normalizeLogicalIndex(virtualIndex, safeTotal);
}
