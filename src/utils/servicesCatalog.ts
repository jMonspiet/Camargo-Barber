export interface StudioService {
  readonly id: string;
  readonly number: string;
  readonly name: string;
  readonly price: string;
  readonly duration: string;
}

export const STUDIO_SERVICES: readonly StudioService[] = [
  {
    id: 'corte-cabelo',
    number: '01',
    name: 'Corte Cabelo',
    price: 'R$ 35,00',
    duration: '40 min',
  },
  {
    id: 'cabelo-barba',
    number: '02',
    name: 'Cabelo + barba',
    price: 'R$ 60,00',
    duration: '1h',
  },
  {
    id: 'cabelo-barba-sobrancelha',
    number: '03',
    name: 'Cabelo + barba + sobrancelha',
    price: 'R$ 65,00',
    duration: '1h 10min',
  },
  {
    id: 'corte-militar',
    number: '04',
    name: 'Corte militar',
    price: 'R$ 25,00',
    duration: '30 min',
  },
  {
    id: 'barba-completa',
    number: '05',
    name: 'Barba completa',
    price: 'R$ 30,00',
    duration: '40 min',
  },
  {
    id: 'barba-expressa',
    number: '06',
    name: 'Barba Expressa (só máquina)',
    price: 'R$ 25,00',
    duration: '30 min',
  },
  {
    id: 'sobrancelha',
    number: '07',
    name: 'Sobrancelha',
    price: 'R$ 10,00',
    duration: '10 min',
  },
  {
    id: 'contorno',
    number: '08',
    name: 'Contorno',
    price: 'R$ 15,00',
    duration: '10 min',
  },
  {
    id: 'corte-sobrancelha',
    number: '09',
    name: 'Corte + Sobrancelha',
    price: 'R$ 45,00',
    duration: '45 min',
  },
  {
    id: 'depilacao-nasal',
    number: '10',
    name: 'Depilação nasal',
    price: 'R$ 20,00',
    duration: '15 min',
  },
  {
    id: 'barba-contorno',
    number: '11',
    name: 'Barba + Contorno',
    price: 'R$ 45,00',
    duration: '40 min',
  },
  {
    id: 'pigmentacao-barba',
    number: '12',
    name: 'Pigmentação Barba',
    price: 'R$ 20,00',
    duration: '20 min',
  },
  {
    id: 'pigmentacao-cabelo',
    number: '13',
    name: 'Pigmentação Cabelo',
    price: 'R$ 25,00',
    duration: '20 min',
  },
] as const;

export const SERVICES_SECTION_COPY = {
  label: 'SERVIÇOS E PREÇOS',
  headlineLead: 'Cada procedimento,',
  headlineAccent: 'no seu tempo.',
  description:
    'Valores e duração estimada de cada atendimento realizado no Studio\u00A07.',
  durationLabel: 'Duração estimada',
} as const;

export interface ServicePriceParts {
  readonly currency: string;
  readonly amount: string;
}

export function splitServicePrice(price: string): ServicePriceParts {
  const spaceIndex = price.indexOf(' ');
  if (spaceIndex === -1) {
    return { currency: '', amount: price };
  }
  return {
    currency: price.slice(0, spaceIndex),
    amount: price.slice(spaceIndex + 1),
  };
}

export type ServicesViewportProfile =
  | 'mobile'
  | 'tabletPortrait'
  | 'tabletLandscape'
  | 'laptop'
  | 'desktopWide';

export function resolveServicesViewportProfile(
  widthPx: number,
): ServicesViewportProfile {
  if (!Number.isFinite(widthPx) || widthPx >= 1400) {
    return 'desktopWide';
  }
  if (widthPx >= 1200) {
    return 'laptop';
  }
  if (widthPx >= 1024) {
    return 'tabletLandscape';
  }
  if (widthPx >= 640) {
    return 'tabletPortrait';
  }
  return 'mobile';
}

export interface ArcLayoutPreset {
  readonly radiusPx: number;
  readonly angleStepDeg: number;
  readonly tiltStepDeg: number;
  readonly visibleWindow: number;
  readonly stageHeightPx: number;
  readonly arcFocalX: number;
  readonly textGapPx: number;
  readonly arcHalfSpanDeg: number;
  readonly innerArcOffsetPx: number;
  readonly pointerLengthPx: number;
}

export const SERVICE_ARC_PRESETS: Record<
  ServicesViewportProfile,
  ArcLayoutPreset
> = {
  mobile: {
    radiusPx: 265,
    angleStepDeg: 14.5,
    tiltStepDeg: 4.25,
    visibleWindow: 2.25,
    stageHeightPx: 356,
    arcFocalX: 64,
    textGapPx: 20,
    arcHalfSpanDeg: 31,
    innerArcOffsetPx: 11,
    pointerLengthPx: 24,
  },
  tabletPortrait: {
    radiusPx: 285,
    angleStepDeg: 13.5,
    tiltStepDeg: 4,
    visibleWindow: 2.25,
    stageHeightPx: 328,
    arcFocalX: 60,
    textGapPx: 22,
    arcHalfSpanDeg: 30,
    innerArcOffsetPx: 11,
    pointerLengthPx: 26,
  },
  tabletLandscape: {
    radiusPx: 310,
    angleStepDeg: 13.5,
    tiltStepDeg: 3.75,
    visibleWindow: 2.25,
    stageHeightPx: 348,
    arcFocalX: 62,
    textGapPx: 24,
    arcHalfSpanDeg: 30,
    innerArcOffsetPx: 13,
    pointerLengthPx: 28,
  },
  laptop: {
    radiusPx: 340,
    angleStepDeg: 13,
    tiltStepDeg: 3.75,
    visibleWindow: 2.25,
    stageHeightPx: 364,
    arcFocalX: 68,
    textGapPx: 26,
    arcHalfSpanDeg: 30,
    innerArcOffsetPx: 14,
    pointerLengthPx: 32,
  },
  desktopWide: {
    radiusPx: 360,
    angleStepDeg: 13,
    tiltStepDeg: 3.75,
    visibleWindow: 2.3,
    stageHeightPx: 384,
    arcFocalX: 74,
    textGapPx: 28,
    arcHalfSpanDeg: 30,
    innerArcOffsetPx: 15,
    pointerLengthPx: 34,
  },
} as const;

export interface ServiceArcSlot {
  readonly offset: number;
  readonly absOffset: number;
  readonly angleDeg: number;
  readonly angleRad: number;
  readonly tiltDeg: number;
  readonly xPx: number;
  readonly yPx: number;
  readonly scale: number;
  readonly opacity: number;
  readonly isActive: boolean;
  readonly isVisible: boolean;
}

/**
 * Single source of truth for converting continuous scroll progress into a catalog index [0, totalItems - 1].
 */
export function resolveActiveServiceIndex(
  progressPos: number,
  totalItems: number = STUDIO_SERVICES.length,
): number {
  const maxIndex = Math.max(0, totalItems - 1);
  if (!Number.isFinite(progressPos) || totalItems <= 0) return 0;
  return Math.min(maxIndex, Math.max(0, Math.round(progressPos)));
}

/**
 * Signed shortest distance on a circular ring of `totalItems`,
 * normalized into [-totalItems / 2, totalItems / 2).
 */
export function computeShortestArcOffset(
  itemIndex: number,
  activeProgress: number,
  totalItems: number,
): number {
  if (totalItems <= 0) return 0;
  const half = totalItems / 2;
  const raw = itemIndex - activeProgress;
  return ((((raw + half) % totalItems) + totalItems) % totalItems) - half;
}

/**
 * Pure geometric mapping from progression index to circular arc coordinates.
 * Mirrors ArcCardCarousel: hub sits to the left of the focal equator (`hubX = focalX - radiusPx`),
 * later procedures wait along the upper rim (`angleDeg < 0`, `y < 0`) and roll downward as scroll advances.
 */
export function computeServiceArcSlot(params: {
  itemIndex: number;
  activeProgress: number;
  totalItems: number;
  preset: ArcLayoutPreset;
  loop?: boolean;
}): ServiceArcSlot {
  const { itemIndex, activeProgress, totalItems, preset, loop = false } = params;
  const maxIndex = Math.max(0, totalItems - 1);
  const clampedProgress = Number.isFinite(activeProgress)
    ? Math.min(maxIndex, Math.max(0, activeProgress))
    : 0;
  const nearestIndex = resolveActiveServiceIndex(clampedProgress, totalItems);

  const offset = loop
    ? computeShortestArcOffset(itemIndex, clampedProgress, totalItems)
    : itemIndex - clampedProgress;
  const absOffset = Math.abs(offset);

  const angleDeg = -offset * preset.angleStepDeg;
  const angleRad = (angleDeg * Math.PI) / 180;
  const tiltDeg =
    absOffset <= preset.visibleWindow + 0.5
      ? -offset * preset.tiltStepDeg
      : 0;

  // Left-hub wheel rim (`hubX = focalX - radiusPx`): active equator reaches rightmost apex (xPx = 0);
  // items above and below curve smoothly back left along the circle.
  const xPx = -preset.radiusPx * (1 - Math.cos(angleRad));
  const yPx = preset.radiusPx * Math.sin(angleRad);

  const isActive = totalItems > 0 && itemIndex === nearestIndex;
  const isVisible = absOffset <= preset.visibleWindow;

  let opacity = 0;
  if (isVisible) {
    if (absOffset <= 1) {
      opacity = 1 - absOffset * 0.54;
    } else {
      const tailProgress =
        (absOffset - 1) / Math.max(preset.visibleWindow - 1, 0.01);
      opacity = Math.max(0, 0.46 * (1 - tailProgress));
    }
  }

  let scale = 0.52;
  if (absOffset <= 1) {
    scale = 1 - absOffset * 0.34;
  } else {
    scale = Math.max(0.48, 0.66 - (absOffset - 1) * 0.14);
  }

  return {
    offset,
    absOffset,
    angleDeg: angleDeg || 0,
    angleRad: angleRad || 0,
    tiltDeg: Math.round(tiltDeg * 100) / 100 || 0,
    xPx: Math.round(xPx * 100) / 100 || 0,
    yPx: Math.round(yPx * 100) / 100 || 0,
    scale: Math.round(scale * 1000) / 1000,
    opacity: Math.round(opacity * 1000) / 1000,
    isActive,
    isVisible,
  };
}
