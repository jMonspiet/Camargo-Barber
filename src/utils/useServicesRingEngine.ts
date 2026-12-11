import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
  type RefObject,
} from 'react';
import {
  RING_MOTION,
  buildRingKeyframes,
  hitTestRingCard,
  normalizeAngleDeg,
  resolveRingActiveIndex,
  ringRotationFromFraction,
  ringStepDeg,
  ringTimeFraction,
  rotationForIndex,
  type RingLayout,
} from './servicesRing';

/**
 * Motor de movimento do anel de serviços.
 *
 * - Giro automático: cada card toca uma Web Animation (transform + opacity) da volta inteira,
 *   defasada pela sua posição. O navegador roda isso no compositor (GPU), sem JavaScript por
 *   quadro, então o giro continua liso mesmo com a página rolando, imagens decodificando etc.
 * - Arraste, inércia e encaixe (setas, toque, busca): um laço de requestAnimationFrame só
 *   durante a interação, que posiciona as animações pausadas no ponto certo (currentTime).
 */

type Mode = 'idle' | 'drag' | 'inertia' | 'settle';
type PauseReason = 'hover' | 'focus' | 'search';

const DRAG_START_THRESHOLD_PX = 6;
const ACTIVE_POLL_MS = 250;
const DRIFT_RAMP_STEPS = [0.15, 0.4, 0.7, 1] as const;
/** Duração de uma volta completa no giro automático. */
const LOOP_DURATION_MS = (360 / RING_MOTION.driftDegPerSecond) * 1000;

interface EngineOptions {
  total: number;
  layout: RingLayout;
  prefersReducedMotion: boolean;
  stageRef: RefObject<HTMLDivElement | null>;
  cardRefs: RefObject<(HTMLElement | null)[]>;
}

export interface ServicesRingEngine {
  activeIndex: number;
  goToIndex: (index: number) => void;
  goBy: (delta: number) => void;
  getActiveIndex: () => number;
  setPaused: (reason: PauseReason, paused: boolean) => void;
  pointerHandlers: {
    onPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
    onPointerMove: (event: PointerEvent<HTMLDivElement>) => void;
    onPointerUp: (event: PointerEvent<HTMLDivElement>) => void;
    onPointerCancel: (event: PointerEvent<HTMLDivElement>) => void;
  };
}

function setPlaybackRate(animation: Animation, rate: number) {
  if (typeof animation.updatePlaybackRate === 'function') animation.updatePlaybackRate(rate);
  else animation.playbackRate = rate;
}

export function useServicesRingEngine({
  total,
  layout,
  prefersReducedMotion,
  stageRef,
  cardRefs,
}: EngineOptions): ServicesRingEngine {
  const step = ringStepDeg(total);

  const [activeIndex, setActiveIndex] = useState(0);

  const layoutRef = useRef(layout);
  layoutRef.current = layout;
  const reducedMotionRef = useRef(prefersReducedMotion);
  reducedMotionRef.current = prefersReducedMotion;

  const animationsRef = useRef<Animation[]>([]);
  const rotationRef = useRef(0);
  const activeIndexRef = useRef(0);
  const modeRef = useRef<Mode>('idle');
  const isDriftingRef = useRef(false);
  const isVisibleRef = useRef(false);
  const pausesRef = useRef<Set<PauseReason>>(new Set());
  const holdUntilRef = useRef(0);

  const velocityRef = useRef(0); // graus/ms
  const settleTargetRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);
  const timersRef = useRef<{ hold: number | null; poll: number | null; ramp: number[] }>({
    hold: null,
    poll: null,
    ramp: [],
  });

  const pointerRef = useRef<{
    id: number | null;
    startX: number;
    startY: number;
    rotationAtStart: number;
    last: { x: number; t: number };
    didDrag: boolean;
    stageRect: DOMRect | null;
  }>({ id: null, startX: 0, startY: 0, rotationAtStart: 0, last: { x: 0, t: 0 }, didDrag: false, stageRect: null });

  // ── Card ativo ────────────────────────────────────────────────────────────
  const updateActive = useCallback(
    (rotation: number, force = false) => {
      const next = resolveRingActiveIndex(rotation, total);
      if (!force && next === activeIndexRef.current) return;
      const cards = cardRefs.current ?? [];
      const previous = cards[activeIndexRef.current];
      if (previous) previous.dataset.active = 'false';
      const current = cards[next];
      if (current) current.dataset.active = 'true';
      activeIndexRef.current = next;
      setActiveIndex(next);
    },
    [cardRefs, total],
  );

  // ── Rotação <-> animações ─────────────────────────────────────────────────
  const readRotation = useCallback((): number => {
    const first = animationsRef.current[0];
    if (!isDriftingRef.current || !first || first.currentTime === null) return rotationRef.current;
    const time = Number(first.currentTime);
    const rotation = ringRotationFromFraction(time / LOOP_DURATION_MS);
    // Desembrulha perto do valor anterior (a rotação é contínua, a animação dá voltas).
    return rotationRef.current + normalizeAngleDeg(rotation - rotationRef.current);
  }, []);

  const writeRotation = useCallback(
    (rotation: number) => {
      rotationRef.current = rotation;
      const animations = animationsRef.current;
      for (let index = 0; index < animations.length; index++) {
        animations[index].currentTime = ringTimeFraction(index, total, rotation) * LOOP_DURATION_MS;
      }
      updateActive(rotation);
    },
    [total, updateActive],
  );

  // ── Giro automático (compositor) ──────────────────────────────────────────
  const clearDriftTimers = () => {
    const timers = timersRef.current;
    if (timers.poll !== null) window.clearInterval(timers.poll);
    timers.ramp.forEach((id) => window.clearTimeout(id));
    timers.poll = null;
    timers.ramp = [];
  };

  const stopDrift = useCallback(() => {
    if (!isDriftingRef.current) return;
    const rotation = readRotation();
    isDriftingRef.current = false;
    clearDriftTimers();
    animationsRef.current.forEach((animation) => animation.pause());
    writeRotation(rotation);
  }, [readRotation, writeRotation]);

  const startDrift = useCallback(() => {
    const animations = animationsRef.current;
    if (isDriftingRef.current || animations.length === 0) return;
    writeRotation(rotationRef.current); // todas sincronizadas no mesmo ponto
    isDriftingRef.current = true;
    // Todas começam na mesma tarefa: ficam no mesmo relógio e nunca se desencontram.
    animations.forEach((animation) => {
      animation.playbackRate = DRIFT_RAMP_STEPS[0];
      animation.play();
    });
    // Rampa curta para o giro não começar de supetão.
    const timers = timersRef.current;
    DRIFT_RAMP_STEPS.slice(1).forEach((rate, i) => {
      timers.ramp.push(
        window.setTimeout(() => {
          animationsRef.current.forEach((animation) => setPlaybackRate(animation, rate));
        }, ((i + 1) * RING_MOTION.driftRampMs) / DRIFT_RAMP_STEPS.length),
      );
    });
    // O card ativo (contador, destaque dourado) é conferido poucas vezes por segundo.
    timers.poll = window.setInterval(() => {
      rotationRef.current = readRotation();
      updateActive(rotationRef.current);
    }, ACTIVE_POLL_MS);
  }, [readRotation, updateActive, writeRotation]);

  const syncDrift = useCallback(() => {
    const timers = timersRef.current;
    if (timers.hold !== null) {
      window.clearTimeout(timers.hold);
      timers.hold = null;
    }
    const now = performance.now();
    const canDrift =
      modeRef.current === 'idle' &&
      isVisibleRef.current &&
      pausesRef.current.size === 0 &&
      !reducedMotionRef.current;

    if (canDrift && now < holdUntilRef.current) {
      // Ainda na pausa depois de uma interação: tenta de novo quando ela acabar.
      timers.hold = window.setTimeout(syncDrift, holdUntilRef.current - now + 16);
      if (isDriftingRef.current) stopDrift();
      return;
    }
    if (canDrift) startDrift();
    else stopDrift();
  }, [startDrift, stopDrift]);

  // ── Laço de interação (só durante arraste / inércia / encaixe) ────────────
  const tick = useCallback(
    (now: number) => {
      rafRef.current = null;
      const last = lastFrameRef.current ?? now;
      const dt = Math.min(Math.max(now - last, 0), 64);
      lastFrameRef.current = now;
      let rotation = rotationRef.current;

      if (modeRef.current === 'inertia') {
        rotation += velocityRef.current * dt;
        velocityRef.current *= Math.exp(-dt / RING_MOTION.inertiaTimeConstantMs);
        if (Math.abs(velocityRef.current) < RING_MOTION.inertiaStopDegPerMs) {
          // Encaixa no card seguinte na direção do movimento, para não "voltar".
          const direction = Math.sign(velocityRef.current);
          settleTargetRef.current = Math.round((rotation + direction * step * 0.3) / step) * step;
          modeRef.current = 'settle';
        }
      } else if (modeRef.current === 'settle') {
        const target = settleTargetRef.current;
        rotation += (target - rotation) * (1 - Math.exp(-dt / RING_MOTION.settleTimeConstantMs));
        if (Math.abs(target - rotation) < 0.04) rotation = target;
      }

      if (rotation !== rotationRef.current) writeRotation(rotation);

      if (modeRef.current === 'settle' && rotation === settleTargetRef.current) {
        modeRef.current = 'idle';
        lastFrameRef.current = null;
        holdUntilRef.current = performance.now() + RING_MOTION.holdAfterInteractionMs;
        syncDrift();
        return;
      }
      if (modeRef.current !== 'idle') {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        lastFrameRef.current = null;
      }
    },
    [step, syncDrift, writeRotation],
  );

  const ensureLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    lastFrameRef.current = null;
    rafRef.current = window.requestAnimationFrame(tick);
  }, [tick]);

  const settleTo = useCallback(
    (target: number) => {
      stopDrift();
      velocityRef.current = 0;
      settleTargetRef.current = target;
      if (reducedMotionRef.current) {
        modeRef.current = 'idle';
        writeRotation(target);
        holdUntilRef.current = performance.now() + RING_MOTION.holdAfterInteractionMs;
        syncDrift();
        return;
      }
      modeRef.current = 'settle';
      ensureLoop();
    },
    [ensureLoop, stopDrift, syncDrift, writeRotation],
  );

  const goToIndex = useCallback(
    (index: number) => {
      const from = isDriftingRef.current ? readRotation() : rotationRef.current;
      rotationRef.current = from;
      settleTo(rotationForIndex(index, from, total));
    },
    [readRotation, settleTo, total],
  );

  const goBy = useCallback(
    (delta: number) => {
      // A partir do destino atual, para cliques rápidos acumularem.
      const current = isDriftingRef.current ? readRotation() : rotationRef.current;
      rotationRef.current = current;
      const base =
        modeRef.current === 'settle' ? settleTargetRef.current : Math.round(current / step) * step;
      settleTo(base + delta * step);
    },
    [readRotation, settleTo, step],
  );

  const setPaused = useCallback(
    (reason: PauseReason, paused: boolean) => {
      const pauses = pausesRef.current;
      const had = pauses.has(reason);
      if (paused === had) return;
      if (paused) pauses.add(reason);
      else pauses.delete(reason);
      // Ao sair da busca, dá a mesma pausa de depois de uma interação.
      if (!paused && reason === 'search') {
        holdUntilRef.current = performance.now() + RING_MOTION.holdAfterInteractionMs;
      }
      syncDrift();
    },
    [syncDrift],
  );

  // ── Cria as animações (de novo só quando o tamanho do anel muda) ──────────
  useLayoutEffect(() => {
    const cards = cardRefs.current ?? [];
    const keyframes = buildRingKeyframes(layout, total) as unknown as Keyframe[];
    const wasDrifting = isDriftingRef.current;
    const rotation = wasDrifting ? readRotation() : rotationRef.current;
    isDriftingRef.current = false;
    clearDriftTimers();

    const animations: Animation[] = [];
    for (let index = 0; index < total; index++) {
      const card = cards[index];
      if (!card || typeof card.animate !== 'function') continue;
      const animation = card.animate(keyframes, {
        duration: LOOP_DURATION_MS,
        iterations: Infinity,
        easing: 'linear',
        fill: 'both',
      });
      animation.pause();
      animations.push(animation);
    }
    animationsRef.current = animations;
    writeRotation(rotation);
    updateActive(rotation, true);
    syncDrift();

    return () => {
      clearDriftTimers();
      isDriftingRef.current = false;
      animations.forEach((animation) => animation.cancel());
      animationsRef.current = [];
    };
    // readRotation/writeRotation/syncDrift são estáveis o suficiente; recriar só por layout/total.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout, total]);

  // Movimento reduzido ligado/desligado no meio da visita.
  useEffect(() => {
    syncDrift();
  }, [prefersReducedMotion, syncDrift]);

  // ── Só gira com o anel na tela ────────────────────────────────────────────
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof IntersectionObserver === 'undefined') {
      isVisibleRef.current = true;
      syncDrift();
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = Boolean(entry?.isIntersecting);
        syncDrift();
      },
      { threshold: 0 },
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, [stageRef, syncDrift]);

  useEffect(
    () => () => {
      const timers = timersRef.current;
      if (timers.hold !== null) window.clearTimeout(timers.hold);
      clearDriftTimers();
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  // ── Ponteiro: arraste com inércia, ou toque num card ──────────────────────
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const pointer = pointerRef.current;
    pointer.id = event.pointerId;
    pointer.startX = event.clientX;
    pointer.startY = event.clientY;
    pointer.last = { x: event.clientX, t: performance.now() };
    pointer.didDrag = false;
    pointer.stageRect = event.currentTarget.getBoundingClientRect();
    velocityRef.current = 0;
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const pointer = pointerRef.current;
    if (pointer.id !== event.pointerId) return;
    const radius = layoutRef.current.radius;

    if (!pointer.didDrag) {
      if (Math.abs(event.clientX - pointer.startX) < DRAG_START_THRESHOLD_PX) return;
      pointer.didDrag = true;
      stopDrift();
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      modeRef.current = 'drag';
      // Cursor via atributo no DOM: sem re-render do React no meio do gesto.
      event.currentTarget.dataset.dragging = 'true';
      event.currentTarget.setPointerCapture(event.pointerId);
      // Começa do ponto atual, sem salto.
      pointer.startX = event.clientX;
      pointer.rotationAtStart = rotationRef.current;
      pointer.last = { x: event.clientX, t: performance.now() };
      return;
    }

    // Arrastar acompanha o arco: deslocamento horizontal ÷ raio = ângulo.
    const dragDeg = ((event.clientX - pointer.startX) / radius) * (180 / Math.PI);
    writeRotation(pointer.rotationAtStart - dragDeg);

    const now = performance.now();
    const dt = Math.max(now - pointer.last.t, 1);
    const instantVelocity = ((-(event.clientX - pointer.last.x) / radius) * (180 / Math.PI)) / dt;
    // Média móvel para a inércia não depender de um único evento.
    velocityRef.current = velocityRef.current * 0.6 + instantVelocity * 0.4;
    pointer.last = { x: event.clientX, t: now };
  };

  const finishPointer = (event: PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const pointer = pointerRef.current;
    if (pointer.id !== event.pointerId) return;
    pointer.id = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    if (!pointer.didDrag) {
      // Toque simples: centraliza o card tocado (se for um dos visíveis).
      const rect = pointer.stageRect;
      if (!cancelled && rect) {
        const current = isDriftingRef.current ? readRotation() : rotationRef.current;
        const hit = hitTestRingCard({
          point: {
            x: event.clientX - (rect.left + rect.width / 2),
            y: event.clientY - (rect.top + layoutRef.current.topPadding),
          },
          total,
          rotationDeg: current,
          layout: layoutRef.current,
        });
        if (hit !== null && hit !== activeIndexRef.current) goToIndex(hit);
      }
      return;
    }

    event.currentTarget.dataset.dragging = 'false';
    const idleMs = performance.now() - pointer.last.t;
    if (reducedMotionRef.current || idleMs > 90) velocityRef.current = 0;
    // Limita flicks muito fortes.
    velocityRef.current = Math.max(-0.6, Math.min(0.6, velocityRef.current));
    modeRef.current = 'inertia';
    ensureLoop();
  };

  const getActiveIndex = useCallback(() => activeIndexRef.current, []);

  return {
    activeIndex,
    goToIndex,
    goBy,
    getActiveIndex,
    setPaused,
    pointerHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: (event) => finishPointer(event, false),
      onPointerCancel: (event) => finishPointer(event, true),
    },
  };
}
