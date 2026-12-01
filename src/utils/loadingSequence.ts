export const EDITORIAL_EASE: readonly [number, number, number, number] = [
  0.22, 1, 0.36, 1,
];

export const DIAGONAL_GEOMETRY = {
  desktopTopSplitPercent: 28,
  desktopBottomSplitPercent: 72,
  desktopClipPath: 'polygon(28% 0, 100% 0, 100% 100%, 72% 100%)',
  /** Colinear height in svh so diagonal exits cleanly at x = 100vw: (100 - 72) / (72 - 28) * 100 */
  continuationHeightSvh: ((100 - 72) / (72 - 28)) * 100,
  continuationClipPath: 'polygon(72% 0, 100% 0, 100% 100%)',
} as const;

export interface ContinuousDiagonalInput {
  width: number;
  heroHeight: number;
  section2Height: number;
  section3Height: number;
}

export interface ContinuousDiagonalPath {
  width: number;
  totalHeight: number;
  section2Height: number;
  startX: number;
  bounceY: number;
  seamX: number;
  bottomX: number;
  bouncesInSection2: boolean;
  slopePxPerPx: number;
}

/**
 * Computes exact pixel coordinates for the continuous architectural diagonal
 * starting from the Hero bottom edge (72% width, y = 0 of section 2),
 * preserving the Hero slope (0.44 * width / heroHeight) down through sections 2 and 3.
 */
export function computeContinuousDiagonalPath({
  width,
  heroHeight,
  section2Height,
  section3Height,
}: ContinuousDiagonalInput): ContinuousDiagonalPath {
  const safeWidth = Math.max(width, 1);
  const safeHeroHeight = Math.max(heroHeight, 1);
  const safeSec2Height = Math.max(section2Height, 1);
  const safeSec3Height = Math.max(section3Height, 1);
  const totalHeight = safeSec2Height + safeSec3Height;

  const topFraction = DIAGONAL_GEOMETRY.desktopTopSplitPercent / 100;
  const bottomFraction = DIAGONAL_GEOMETRY.desktopBottomSplitPercent / 100;
  const deltaFraction = bottomFraction - topFraction; // 0.44

  const startX = bottomFraction * safeWidth;
  const slopePxPerPx = (deltaFraction * safeWidth) / safeHeroHeight;
  const bounceY = ((1 - bottomFraction) * safeWidth) / slopePxPerPx;
  const bouncesInSection2 = safeSec2Height >= bounceY;

  let seamX: number;
  let bottomX: number;

  if (bouncesInSection2) {
    seamX = safeWidth - (safeSec2Height - bounceY) * slopePxPerPx;
    bottomX = safeWidth - (totalHeight - bounceY) * slopePxPerPx;
  } else {
    seamX = startX + safeSec2Height * slopePxPerPx;
    bottomX =
      totalHeight >= bounceY
        ? safeWidth - (totalHeight - bounceY) * slopePxPerPx
        : startX + totalHeight * slopePxPerPx;
  }

  return {
    width: safeWidth,
    totalHeight,
    section2Height: safeSec2Height,
    startX,
    bounceY,
    seamX,
    bottomX,
    bouncesInSection2,
    slopePxPerPx,
  };
}

export const LOADING_TIMINGS_MS = {
  initialDelay: 80,
  symbolDuration: 900,
  studio7Start: 620,
  studio7Duration: 650,
  barberStart: 1080,
  barberDuration: 500,
  /** Time all three logo segments are complete before dwell finishes */
  assembledAt: 1580,
  /** Dwell duration (~400ms) while full logo remains centered */
  dwellDuration: 420,
  /** Curtain upward lift begins at assembledAt + dwellDuration */
  curtainExitStart: 2000,
  curtainExitDuration: 1000,
  /** Safety failsafe so content is never blocked if timers stall */
  failsafeUnmount: 3400,
} as const;

export const HERO_REVEAL_TIMINGS_S = {
  /** 1. Superfícies creme e espresso são reveladas */
  backgroundDelay: 0,
  backgroundDuration: 0.55,
  /** 2. Felipe sobe suavemente do limite inferior (primeiro elemento de conteúdo) */
  portraitDelay: 0.12,
  portraitDuration: 1.4,
  /** 3. Conteúdo de agendamento surge na região inferior esquerda */
  bookingDelay: 0.48,
  bookingDuration: 0.85,
  /** 4. Conteúdo do Instagram surge na região superior direita (+180ms em relação ao agendamento) */
  instagramDelay: 0.66,
  instagramDuration: 0.85,
  /** 5. Identificação da marca aparece de maneira discreta */
  logoDelay: 0.92,
  logoDuration: 0.7,
} as const;

export const HERO_MOTION_PARAMS = {
  portraitOffsetY: 65,
  portraitInitialScale: 1.03,
  contentOffsetY: 28,
} as const;

export const SCROLL_REVEAL_PARAMS = {
  durationS: 0.85,
  photoOffsetY: 35,
  photoDelayS: 0,
  labelOffsetY: 16,
  labelDelayS: 0.05,
  headlineOffsetY: 25,
  headlineDelayS: 0.12,
  descriptionOffsetY: 20,
  descriptionDelayS: 0.22,
} as const;

export function shouldSkipLoadingIntro(options: {
  prefersReducedMotion: boolean;
  search?: string;
}): boolean {
  if (options.prefersReducedMotion) {
    return true;
  }

  if (options.search) {
    const params = new URLSearchParams(options.search);
    if (params.get('autostart') === '1' || params.get('skipIntro') === '1') {
      return true;
    }
  }

  return false;
}

export function isValidExternalHttpsUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && parsed.hostname.length > 0;
  } catch {
    return false;
  }
}
