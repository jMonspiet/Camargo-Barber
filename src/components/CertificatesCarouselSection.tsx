import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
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
} from '../utils/carouselMath';
import { EDITORIAL_EASE, SCROLL_REVEAL_PARAMS } from '../utils/loadingSequence';
import { useIsDesktop } from '../utils/useIsDesktop';
import {
  STUDIO_CERTIFICATES,
  STUDIO_COPY,
  type CertificateRecord,
} from '../utils/studioConfig';

interface CertificatesCarouselSectionProps {
  prefersReducedMotion: boolean;
}

export function CertificatesCarouselSection({
  prefersReducedMotion,
}: CertificatesCarouselSectionProps) {
  const isDesktop = useIsDesktop();
  const items = STUDIO_CERTIFICATES;
  const total = items.length;

  const virtualItems = useMemo<readonly CertificateRecord[]>(
    () => [...items, ...items, ...items],
    [items],
  );

  const stageRef = useRef<HTMLDivElement>(null);
  const [stageWidth, setStageWidth] = useState<number>(920);
  const [virtualIndex, setVirtualIndex] = useState<number>(total);
  const [dragOffsetPx, setDragOffsetPx] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isInstantReset, setIsInstantReset] = useState<boolean>(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Auto-play pause states
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [isKeyboardActive, setIsKeyboardActive] = useState<boolean>(false);
  const [isTabHidden, setIsTabHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hidden : false,
  );

  const pointerStartXRef = useRef<number>(0);
  const pointerStartTimeRef = useRef<number>(0);
  const activePointerIdRef = useRef<number | null>(null);
  const didDragRef = useRef<boolean>(false);
  const recenterTimerRef = useRef<number | null>(null);
  const lastInputKeyboardRef = useRef<boolean>(false);
  const advanceRef = useRef<() => void>(() => {});
  const dragFrameRef = useRef<number | null>(null);
  const pendingDragOffsetRef = useRef<number>(0);

  useEffect(
    () => () => {
      if (dragFrameRef.current !== null) window.cancelAnimationFrame(dragFrameRef.current);
    },
    [],
  );

  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl || typeof window === 'undefined') return;

    // A largura vem do próprio ResizeObserver (sem ler clientWidth, que força layout síncrono,
    // e sem ouvir window.resize, que no celular dispara a cada vez que a barra de endereço some).
    const observer = new ResizeObserver(([entry]) => {
      const nextWidth = entry?.contentRect.width || 920;
      setStageWidth((prev) => (Math.abs(prev - nextWidth) < 1 ? prev : nextWidth));
    });
    observer.observe(stageEl);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;

    const handleVisibility = () => {
      setIsTabHidden(document.hidden);
    };
    const markKeyboard = (event: globalThis.KeyboardEvent) => {
      if (
        event.key === 'Tab' ||
        event.key === 'ArrowLeft' ||
        event.key === 'ArrowRight' ||
        event.key === 'Enter' ||
        event.key === ' '
      ) {
        lastInputKeyboardRef.current = true;
      }
    };
    const markPointer = () => {
      lastInputKeyboardRef.current = false;
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('keydown', markKeyboard, true);
    window.addEventListener('pointerdown', markPointer, true);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('keydown', markKeyboard, true);
      window.removeEventListener('pointerdown', markPointer, true);
    };
  }, []);

  const clearRecenterTimer = useCallback(() => {
    if (recenterTimerRef.current !== null) {
      window.clearTimeout(recenterTimerRef.current);
      recenterTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearRecenterTimer, [clearRecenterTimer]);

  const scheduleRecenter = useCallback(
    (targetVirtualIndex: number) => {
      clearRecenterTimer();
      if (targetVirtualIndex >= total && targetVirtualIndex < total * 2) {
        return;
      }

      const delay = prefersReducedMotion ? 20 : CAROUSEL_MOTION.durationMs + 20;
      recenterTimerRef.current = window.setTimeout(() => {
        const centered = recenterVirtualIndex(targetVirtualIndex, total);
        setIsInstantReset(true);
        setVirtualIndex(centered);
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            setIsInstantReset(false);
          });
        });
      }, delay);
    },
    [clearRecenterTimer, prefersReducedMotion, total],
  );

  const navigateToVirtual = useCallback(
    (rawTarget: number) => {
      clearRecenterTimer();
      setIsInstantReset(false);
      const bounded = Math.min(total * 3 - 2, Math.max(1, rawTarget));
      setVirtualIndex(bounded);
      scheduleRecenter(bounded);
    },
    [clearRecenterTimer, scheduleRecenter, total],
  );

  // Keep imperative advance ref fresh so the 5s interval never resets on slide transitions or parent renders
  advanceRef.current = () => {
    setVirtualIndex((prev) => {
      const next = prev + 1;
      const bounded = next >= total * 3 - 1 ? recenterVirtualIndex(prev, total) + 1 : next;
      scheduleRecenter(bounded);
      return bounded;
    });
  };

  // Autoplay só roda com o carrossel na tela (antes trocava de slide a cada 5s mesmo fora dela).
  const [isInView, setIsInView] = useState<boolean>(false);
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl || typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(Boolean(entry?.isIntersecting)),
      { threshold: 0.15 },
    );
    observer.observe(stageEl);
    return () => observer.disconnect();
  }, []);

  const isAutoplayPaused =
    !isInView ||
    shouldPauseAutoplay({
      isHovered,
      isDragging,
      isKeyboardActive,
      isTabHidden,
      prefersReducedMotion,
    });

  useEffect(() => {
    if (isAutoplayPaused || typeof window === 'undefined') {
      return;
    }

    const intervalId = window.setInterval(() => {
      advanceRef.current();
    }, AUTOPLAY_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [isAutoplayPaused]);

  const handlePrev = useCallback(() => {
    navigateToVirtual(virtualIndex - 1);
  }, [navigateToVirtual, virtualIndex]);

  const handleNext = useCallback(() => {
    navigateToVirtual(virtualIndex + 1);
  }, [navigateToVirtual, virtualIndex]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setIsKeyboardActive(true);
        handlePrev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        setIsKeyboardActive(true);
        handleNext();
      }
    },
    [handleNext, handlePrev],
  );

  const handleFocusCapture = useCallback((event: FocusEvent<HTMLElement>) => {
    if (
      lastInputKeyboardRef.current ||
      (event.target instanceof HTMLElement && event.target.matches(':focus-visible'))
    ) {
      setIsKeyboardActive(true);
    }
  }, []);

  const handleBlurCapture = useCallback((event: FocusEvent<HTMLElement>) => {
    const nextTarget = event.relatedTarget as Node | null;
    if (!nextTarget || !event.currentTarget.contains(nextTarget)) {
      setIsKeyboardActive(false);
    }
  }, []);

  const { slideWidth, gap } = computeCarouselResponsiveLayout(stageWidth);
  const step = Math.max(slideWidth + gap, 1);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;

    lastInputKeyboardRef.current = false;
    setIsKeyboardActive(false);
    clearRecenterTimer();
    setIsInstantReset(false);
    activePointerIdRef.current = event.pointerId;
    pointerStartXRef.current = event.clientX;
    pointerStartTimeRef.current = performance.now();
    didDragRef.current = false;
    setIsDragging(true);
    setDragOffsetPx(0);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!isDragging || activePointerIdRef.current !== event.pointerId) return;
    const deltaX = event.clientX - pointerStartXRef.current;
    if (Math.abs(deltaX) >= 6) {
      didDragRef.current = true;
      if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.setPointerCapture(event.pointerId);
      }
    }
    // No máximo uma atualização por quadro: o pointermove dispara até 120x/s no celular.
    pendingDragOffsetRef.current = deltaX;
    if (dragFrameRef.current === null) {
      dragFrameRef.current = window.requestAnimationFrame(() => {
        dragFrameRef.current = null;
        setDragOffsetPx(pendingDragOffsetRef.current);
      });
    }
  };

  const cancelDragFrame = () => {
    if (dragFrameRef.current !== null) {
      window.cancelAnimationFrame(dragFrameRef.current);
      dragFrameRef.current = null;
    }
  };

  const finishDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!isDragging || activePointerIdRef.current !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    const deltaX = event.clientX - pointerStartXRef.current;
    const elapsedMs = Math.max(performance.now() - pointerStartTimeRef.current, 16);
    const velocityPxPerMs = deltaX / elapsedMs;

    cancelDragFrame();
    setIsDragging(false);
    setDragOffsetPx(0);
    activePointerIdRef.current = null;

    if (Math.abs(deltaX) >= MIN_DRAG_THRESHOLD_PX) {
      const snapped = computeNearestIndexFromDrag({
        slideWidth,
        gap,
        activeIndex: virtualIndex,
        dragOffsetPx: deltaX,
        velocityPxPerMs,
        totalItems: virtualItems.length,
      });
      if (snapped !== virtualIndex) {
        navigateToVirtual(snapped);
      }
    }
  };

  const trackTranslateX = computeTrackTranslateX({
    stageWidth,
    slideWidth,
    gap,
    activeIndex: virtualIndex,
    dragOffsetPx,
  });

  const liveFloatIndex = isDragging
    ? Math.min(
        virtualItems.length - 1,
        Math.max(0, virtualIndex - dragOffsetPx / step),
      )
    : virtualIndex;

  const transitionCss =
    isDragging || isInstantReset || prefersReducedMotion
      ? 'none'
      : `transform ${CAROUSEL_MOTION.durationMs}ms ${CAROUSEL_MOTION.easingCss}, opacity ${CAROUSEL_MOTION.durationMs}ms ${CAROUSEL_MOTION.easingCss}`;

  const viewportConfig = { once: true, amount: 0.2 } as const;

  // Vertical midpoint of the 3:4 active photograph frame (stage top padding = 20px)
  const photoHeightPx = Math.round((slideWidth * 4) / 3);
  const arrowTopPx = 20 + Math.round(photoHeightPx / 2);

  return (
    <section
      id="formacao-e-certificados"
      data-testid="certificates-section"
      aria-roledescription="carousel"
      aria-label="Formação e certificados do Studio 7 Barber"
      data-active-logical-index={normalizeLogicalIndex(virtualIndex, total)}
      data-autoplay-paused={isAutoplayPaused ? 'true' : 'false'}
      className="studio7-deferred-section relative w-full overflow-x-clip bg-[var(--studio-cream)] pt-3 pb-7 text-[var(--studio-ink)] sm:pt-5 sm:pb-10 lg:py-28 xl:py-32"
    >
      <div className="mx-auto w-full max-w-[1440px]">
        <div className="grid grid-cols-1 gap-y-6 sm:gap-y-8 lg:grid-cols-[minmax(0,365px)_minmax(0,1fr)] lg:items-center lg:gap-x-8 lg:gap-y-0 xl:grid-cols-[minmax(0,445px)_minmax(0,1fr)] xl:gap-x-12">
          {/* Coluna Esquerda — Texto fixo alinhado verticalmente ao centro */}
          <div
            data-testid="certificates-copy-column"
            className="px-5 min-[360px]:px-6 sm:px-10 lg:pl-12 lg:pr-2 xl:pl-16 xl:pr-4"
          >
            {isDesktop && (
              <motion.p
                className="font-sans text-[clamp(0.8125rem,0.9vw,0.875rem)] font-medium tracking-[0.06em] text-[#40342C]/80"
                initial={
                  prefersReducedMotion
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: SCROLL_REVEAL_PARAMS.labelOffsetY }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={viewportConfig}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.75,
                  delay: prefersReducedMotion
                    ? 0
                    : SCROLL_REVEAL_PARAMS.labelDelayS,
                  ease: EDITORIAL_EASE,
                }}
              >
                {STUDIO_COPY.certificates.label}
              </motion.p>
            )}

            <motion.h2
              className="mt-0 font-serif text-[clamp(1.85rem,7.8vw,2.35rem)] font-semibold leading-[1.05] tracking-[-0.02em] text-[#171715] text-balance lg:mt-4 lg:text-[clamp(2rem,2.75vw,3.1rem)] lg:leading-[1.04]"
              initial={
                prefersReducedMotion
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: SCROLL_REVEAL_PARAMS.headlineOffsetY }
              }
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportConfig}
              transition={{
                duration: prefersReducedMotion ? 0 : SCROLL_REVEAL_PARAMS.durationS,
                delay: prefersReducedMotion
                  ? 0
                  : SCROLL_REVEAL_PARAMS.headlineDelayS,
                ease: EDITORIAL_EASE,
              }}
            >
              {STUDIO_COPY.certificates.headlineLead}{' '}
              <span className="font-semibold italic text-[#29211D]">
                {STUDIO_COPY.certificates.headlineAccent}
              </span>
            </motion.h2>

            <motion.p
              className="mt-4 max-w-[38ch] font-sans text-[15.5px] font-normal leading-[1.64] text-[#40342C] sm:text-[16.5px] lg:mt-5 lg:text-[clamp(1rem,1.15vw,1.125rem)] lg:leading-[1.68]"
              initial={
                prefersReducedMotion
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: SCROLL_REVEAL_PARAMS.descriptionOffsetY }
              }
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportConfig}
              transition={{
                duration: prefersReducedMotion ? 0 : SCROLL_REVEAL_PARAMS.durationS,
                delay: prefersReducedMotion
                  ? 0
                  : SCROLL_REVEAL_PARAMS.descriptionDelayS,
                ease: EDITORIAL_EASE,
              }}
            >
              {STUDIO_COPY.certificates.description}
            </motion.p>
          </div>

          {/* Coluna Direita — Palco do carrossel de foco central com setas laterais integradas */}
          <div
            ref={stageRef}
            data-testid="certificates-stage"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onKeyDown={handleKeyDown}
            onFocusCapture={handleFocusCapture}
            onBlurCapture={handleBlurCapture}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
            onDragStart={(event) => event.preventDefault()}
            className={`group/carousel relative w-full overflow-hidden py-5 select-none ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
            style={{ touchAction: 'pan-y', userSelect: 'none' }}
          >
            <div
              data-testid="certificates-track"
              className="flex items-start will-change-transform"
              style={{
                gap: `${gap}px`,
                transform: `translate3d(${trackTranslateX}px, 0, 0)`,
                transition:
                  isDragging || isInstantReset || prefersReducedMotion
                    ? 'none'
                    : `transform ${CAROUSEL_MOTION.durationMs}ms ${CAROUSEL_MOTION.easingCss}`,
              }}
            >
              {virtualItems.map((cert, idx) => {
                const distance = Math.abs(idx - liveFloatIndex);
                const visual = getSlideVisualState(distance);
                const isExactActive = idx === virtualIndex && !isDragging;
                const hasImageError = Boolean(failedImages[cert.id]);

                return (
                  <article
                    key={`${cert.id}-${idx}`}
                    data-testid={`certificate-slide-${idx}`}
                    data-logical-index={idx % total}
                    data-active={isExactActive ? 'true' : 'false'}
                    aria-hidden={!isExactActive}
                    className="relative shrink-0 select-none"
                    style={{
                      width: `${slideWidth}px`,
                      zIndex: visual.zIndex,
                    }}
                  >
                    {/* Profundidade só com transform + opacity (baratos na GPU). O blur/saturate
                        animado em 15 fotos grandes travava a rolagem e o arraste no celular. */}
                    <div
                      data-testid={`certificate-card-${idx}`}
                      className="relative w-full will-change-[transform,opacity]"
                      style={{
                        transform: `scale(${visual.scale})`,
                        transformOrigin: 'center center',
                        opacity: visual.opacity,
                        transition: transitionCss,
                      }}
                    >
                      <div
                        className="relative aspect-[3/4] w-full overflow-hidden rounded-[14px] bg-[#DED4C5]"
                        style={{
                          boxShadow: visual.isActive
                            ? '0 26px 52px -18px rgba(41, 33, 29, 0.24), 0 12px 24px -12px rgba(23, 23, 21, 0.14)'
                            : '0 10px 24px -14px rgba(41, 33, 29, 0.14)',
                          transition:
                            isDragging || isInstantReset || prefersReducedMotion
                              ? 'none'
                              : `box-shadow ${CAROUSEL_MOTION.durationMs}ms ${CAROUSEL_MOTION.easingCss}`,
                        }}
                      >
                        {hasImageError ? (
                          <div className="flex h-full w-full items-center justify-center p-8 text-center">
                            <span className="font-serif text-xl font-medium italic text-[#40342C]">
                              {cert.title}
                            </span>
                          </div>
                        ) : (
                          <img
                            src={cert.image.src}
                            srcSet={cert.image.srcSet}
                            sizes={`${slideWidth}px`}
                            alt={cert.alt}
                            width={cert.width}
                            height={cert.height}
                            loading="lazy"
                            decoding="async"
                            draggable={false}
                            referrerPolicy="no-referrer"
                            onDragStart={(event) => event.preventDefault()}
                            onError={() =>
                              setFailedImages((prev) => ({
                                ...prev,
                                [cert.id]: true,
                              }))
                            }
                            className="pointer-events-none h-full w-full object-cover object-center select-none"
                          />
                        )}
                        {/* Véu creme no lugar do saturate(): mesmo efeito de "fora de foco", só com opacity */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-[#EFE8DC]"
                          style={{
                            opacity: Number(((1 - visual.saturate) * 0.7).toFixed(3)),
                            transition: transitionCss,
                          }}
                        />
                      </div>

                      {/* Legenda editorial: título do curso e data */}
                      <div
                        className="mt-4 px-2 text-center select-none"
                        style={{
                          opacity: visual.textOpacity,
                          transition: transitionCss,
                        }}
                      >
                        <h3 className="font-serif text-[clamp(1.125rem,1.45vw,1.375rem)] font-medium leading-[1.2] tracking-[-0.015em] text-[#171715]">
                          {cert.title}
                        </h3>
                        <p className="mt-1 font-sans text-[13px] font-normal tracking-[0.02em] text-[#40342C] tabular-nums">
                          {cert.date}
                        </p>
                      </div>
                    </div>

                    {!isExactActive && (
                      <button
                        type="button"
                        aria-label={`Focar ${cert.title}`}
                        tabIndex={-1}
                        onClick={() => {
                          if (didDragRef.current) return;
                          navigateToVirtual(idx);
                        }}
                        className="absolute inset-0 z-40 cursor-pointer rounded-[14px] bg-transparent"
                      />
                    )}
                  </article>
                );
              })}
            </div>

            {/* Setas laterais integradas ao carrossel, alinhadas ao centro vertical das fotografias */}
            <button
              type="button"
              data-testid="certificates-prev"
              aria-label="Certificado anterior"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={handlePrev}
              style={{ top: `${arrowTopPx}px` }}
              className="absolute left-1.5 z-50 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#29211D]/18 bg-[#EFE8DC]/95 text-[#29211D] shadow-sm transition-all duration-300 hover:border-[#29211D] hover:bg-[#29211D] hover:text-[#F5EFE6] min-[360px]:left-2.5 sm:left-4 lg:opacity-60 lg:group-hover/carousel:opacity-100 lg:focus-visible:opacity-100"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              data-testid="certificates-next"
              aria-label="Próximo certificado"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={handleNext}
              style={{ top: `${arrowTopPx}px` }}
              className="absolute right-1.5 z-50 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#29211D]/18 bg-[#EFE8DC]/95 text-[#29211D] shadow-sm transition-all duration-300 hover:border-[#29211D] hover:bg-[#29211D] hover:text-[#F5EFE6] min-[360px]:right-2.5 sm:right-4 lg:opacity-60 lg:group-hover/carousel:opacity-100 lg:focus-visible:opacity-100"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
