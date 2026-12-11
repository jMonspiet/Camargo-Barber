import { STUDIO_SERVICES, type StudioService } from './servicesCatalog';

/**
 * Ordem lógica dos serviços ao redor do anel (sem criar nem alterar nenhum serviço):
 * cabelo → cabelo + barba → cabelo + barba + sobrancelha → demais cortes →
 * barba e combinações de barba → detalhes.
 * Como o anel é circular, depois do último volta para o primeiro.
 */
export const SERVICES_RING_ORDER: readonly string[] = [
  'corte-cabelo',
  'cabelo-barba',
  'cabelo-barba-sobrancelha',
  'corte-sobrancelha',
  'corte-militar',
  'pigmentacao-cabelo',
  'barba-completa',
  'barba-contorno',
  'barba-expressa',
  'pigmentacao-barba',
  'contorno',
  'sobrancelha',
  'depilacao-nasal',
];

/** Serviços na ordem do anel; qualquer serviço fora da lista entra no fim, nunca some. */
export function resolveRingServices(
  services: readonly StudioService[] = STUDIO_SERVICES,
  order: readonly string[] = SERVICES_RING_ORDER,
): StudioService[] {
  const byId = new Map(services.map((service) => [service.id, service]));
  const ordered = order
    .map((id) => byId.get(id))
    .filter((service): service is StudioService => Boolean(service));
  const leftovers = services.filter((service) => !order.includes(service.id));
  return [...ordered, ...leftovers];
}

/** Texto para comparação: minúsculo, sem acentos e sem pontuação extra. */
export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9+]+/g, ' ')
    .trim();
}

/**
 * Busca por procedimento: cada palavra digitada precisa aparecer no nome
 * (ignora acentos e maiúsculas). Busca vazia mostra tudo.
 */
export function matchesServiceQuery(service: StudioService, query: string): boolean {
  const terms = normalizeSearchText(query).split(' ').filter(Boolean);
  if (terms.length === 0) return true;
  const name = normalizeSearchText(service.name);
  return terms.every((term) => name.includes(term));
}

export const RING_MOTION = {
  /** Giro automático, bem leve (graus por segundo). */
  driftDegPerSecond: 3.2,
  /** Tempo para o giro automático voltar à velocidade total depois de uma interação. */
  driftRampMs: 1400,
  /** Pausa com o card centralizado antes de voltar a girar sozinho. */
  holdAfterInteractionMs: 2600,
  /** Atrito da inércia depois de soltar o dedo. */
  inertiaTimeConstantMs: 340,
  /** Abaixo desta velocidade (graus/ms) a inércia termina e o anel encaixa no card mais próximo. */
  inertiaStopDegPerMs: 0.012,
  /** Suavização do encaixe (setas, toque em um card e fim da inércia). */
  settleTimeConstantMs: 130,
} as const;

export interface RingLayout {
  readonly cardWidth: number;
  readonly cardHeight: number;
  readonly radius: number;
  readonly topPadding: number;
  readonly stageHeight: number;
}

export function computeRingLayout(stageWidth: number): RingLayout {
  const width = Number.isFinite(stageWidth) ? Math.max(stageWidth, 280) : 1024;

  let cardWidth: number;
  let radius: number;
  if (width < 480) {
    cardWidth = Math.round(Math.min(168, Math.max(148, width * 0.43)));
    radius = Math.round(cardWidth * 2.25);
  } else if (width < 768) {
    cardWidth = 178;
    radius = 410;
  } else if (width < 1200) {
    cardWidth = 196;
    radius = 500;
  } else {
    cardWidth = 212;
    radius = 580;
  }

  const cardHeight = Math.round(cardWidth * 1.32);
  const topPadding = width < 480 ? 26 : 34;
  // Mostra o arco superior; os cards descem e saem pela base do palco, como no efeito de referência.
  const visibleDepth = radius * (1 - Math.cos((56 * Math.PI) / 180));
  const stageHeight = Math.round(
    topPadding + cardHeight / 2 + visibleDepth + cardHeight * 0.32,
  );

  return { cardWidth, cardHeight, radius, topPadding, stageHeight };
}

export function ringStepDeg(total: number): number {
  return 360 / Math.max(total, 1);
}

/** Normaliza um ângulo para o intervalo [-180, 180). */
export function normalizeAngleDeg(angle: number): number {
  return ((((angle + 180) % 360) + 360) % 360) - 180;
}

/** Índice do card mais próximo do topo para uma rotação contínua. */
export function resolveRingActiveIndex(rotationDeg: number, total: number): number {
  if (total <= 0 || !Number.isFinite(rotationDeg)) return 0;
  const raw = Math.round(rotationDeg / ringStepDeg(total));
  return ((raw % total) + total) % total;
}

/**
 * Rotação de destino (a mais próxima da atual) que coloca o card `index` no topo.
 * Evita dar a volta longa no anel.
 */
export function rotationForIndex(
  index: number,
  currentRotationDeg: number,
  total: number,
): number {
  const step = ringStepDeg(total);
  const base = index * step;
  const delta = normalizeAngleDeg(base - currentRotationDeg);
  return currentRotationDeg + delta;
}

export interface RingSlot {
  readonly angleDeg: number;
  readonly x: number;
  readonly y: number;
  readonly distanceSteps: number;
  readonly scale: number;
  readonly opacity: number;
  readonly zIndex: number;
  readonly isVisible: boolean;
}

/**
 * Posição de um card no anel. Ângulo 0 = topo; os cards ficam tangentes ao círculo
 * (inclinados acompanhando a curva) e o anel gira conforme `rotationDeg`.
 * `x`/`y` são relativos ao centro do card que está no topo.
 */
export function computeRingSlot(params: {
  index: number;
  total: number;
  rotationDeg: number;
  radius: number;
}): RingSlot {
  const { index, total, rotationDeg, radius } = params;
  const step = ringStepDeg(total);
  const angleDeg = normalizeAngleDeg(index * step - rotationDeg);
  const angleRad = (angleDeg * Math.PI) / 180;
  const distanceSteps = Math.abs(angleDeg) / step;

  const x = radius * Math.sin(angleRad);
  const y = radius * (1 - Math.cos(angleRad));

  const clamped = Math.min(distanceSteps, 3);
  const scale = 1 - Math.min(distanceSteps, 2) * 0.07;
  const opacity = Math.max(0, 1 - clamped * 0.2);
  const isVisible = Math.abs(angleDeg) <= 100;

  return {
    angleDeg,
    x: Math.round(x * 100) / 100,
    y: Math.round(y * 100) / 100,
    distanceSteps,
    scale: Math.round(scale * 1000) / 1000,
    opacity: isVisible ? Math.round(opacity * 1000) / 1000 : 0,
    zIndex: 100 - Math.round(distanceSteps * 10),
    isVisible,
  };
}

/*
 * ── Animação no compositor ────────────────────────────────────────────────────────
 * Todos os cards percorrem o mesmo caminho (a volta inteira no anel), só que defasados.
 * O caminho vira um conjunto de keyframes (transform + opacity) tocado pela Web Animations API,
 * que roda na GPU sem JavaScript a cada quadro. Posição na volta = fração da animação:
 * fração 0 → card no fundo do anel (ângulo 180°), 0.5 → no topo, 1 → de volta ao fundo.
 */

/** Fração [0, 1) da animação de um card para uma rotação do anel. */
export function ringTimeFraction(index: number, total: number, rotationDeg: number): number {
  const angle = normalizeAngleDeg(index * ringStepDeg(total) - rotationDeg);
  const fraction = (180 - angle) / 360; // (0, 1]
  return fraction >= 1 ? fraction - 1 : fraction;
}

/** Rotação do anel a partir da fração da animação do card 0 (inverso de ringTimeFraction). */
export function ringRotationFromFraction(fraction: number): number {
  const wrapped = ((fraction % 1) + 1) % 1;
  const angle = 180 - wrapped * 360;
  return normalizeAngleDeg(-angle);
}

export interface RingKeyframe {
  offset: number;
  transform: string;
  opacity: number;
}

/**
 * Keyframes da volta completa de um card. A profundidade (translateZ) é só para a GPU
 * ordenar quem fica na frente (o card do topo sempre por cima), sem perspectiva visível.
 */
export function buildRingKeyframes(layout: RingLayout, total: number, samples = 120): RingKeyframe[] {
  const halfWidth = layout.cardWidth / 2;
  const frames: RingKeyframe[] = [];
  for (let k = 0; k <= samples; k++) {
    const offset = k / samples;
    const angle = 180 - offset * 360;
    const slot = computeRingSlot({ index: 0, total, rotationDeg: -angle, radius: layout.radius });
    const fade = slot.isVisible ? computeRingEdgeFade(slot.y, layout) : 0;
    const depth = -Math.abs(angle) * 0.5;
    frames.push({
      offset: Math.round(offset * 1e6) / 1e6,
      transform: `translate3d(${(slot.x - halfWidth).toFixed(2)}px, ${slot.y.toFixed(2)}px, ${depth.toFixed(1)}px) rotate(${angle.toFixed(3)}deg) scale(${slot.scale})`,
      opacity: Math.round(slot.opacity * fade * 1000) / 1000,
    });
  }
  return frames;
}

/**
 * Qual card está sob um toque (os cards não recebem toque direto, para os quase apagados
 * nunca roubarem o clique do que está embaixo). `point` é relativo à origem do anel
 * (centro horizontal do palco, topo do card central).
 */
export function hitTestRingCard(params: {
  point: { x: number; y: number };
  total: number;
  rotationDeg: number;
  layout: RingLayout;
  minOpacity?: number;
}): number | null {
  const { point, total, rotationDeg, layout, minOpacity = 0.35 } = params;
  let best: { index: number; distance: number } | null = null;
  for (let index = 0; index < total; index++) {
    const slot = computeRingSlot({ index, total, rotationDeg, radius: layout.radius });
    if (!slot.isVisible) continue;
    if (slot.opacity * computeRingEdgeFade(slot.y, layout) < minOpacity) continue;
    const cx = slot.x;
    const cy = slot.y + layout.cardHeight / 2;
    const rad = (-slot.angleDeg * Math.PI) / 180;
    const dx = point.x - cx;
    const dy = point.y - cy;
    const lx = (dx * Math.cos(rad) - dy * Math.sin(rad)) / slot.scale;
    const ly = (dx * Math.sin(rad) + dy * Math.cos(rad)) / slot.scale;
    if (Math.abs(lx) <= layout.cardWidth / 2 && Math.abs(ly) <= layout.cardHeight / 2) {
      if (!best || slot.distanceSteps < best.distance) best = { index, distance: slot.distanceSteps };
    }
  }
  return best ? best.index : null;
}

/**
 * Esmaecimento dos cards que descem pelas laterais do arco (0 = some, 1 = inteiro).
 * Substitui o mask-image no palco: só mexe em opacity de cada card, que a GPU compõe
 * sem redesenhar nada. Chega a 0 quando o topo do card alcança a base do palco,
 * então o card nunca aparece cortado.
 */
export function computeRingEdgeFade(slotY: number, layout: RingLayout): number {
  const start = layout.cardHeight * 0.28;
  const end = Math.max(start + 1, layout.stageHeight - layout.topPadding - layout.cardHeight * 0.3);
  if (slotY <= start) return 1;
  if (slotY >= end) return 0;
  const t = (slotY - start) / (end - start);
  // smoothstep invertido: começa e termina suave
  return Math.round((1 - t * t * (3 - 2 * t)) * 1000) / 1000;
}
