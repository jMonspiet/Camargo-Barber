import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll } from 'motion/react';
import { EDITORIAL_EASE, SCROLL_REVEAL_PARAMS } from '../utils/loadingSequence';
import {
  SERVICES_SECTION_COPY,
  STUDIO_SERVICES,
  resolveActiveServiceIndex,
  type ServicesViewportProfile,
} from '../utils/servicesCatalog';
import {
  SERVICES_SCROLL_CONFIG,
  clampServiceProgress,
  computeDampedPosition,
  computeTargetScrollYForIndex,
  computeTrackHeightCss,
  easeInOutCubic,
} from '../utils/servicesScroll';
import { useServicesViewport } from '../utils/useServicesViewport';
import { ServicesActiveDetails } from './ServicesActiveDetails';
import {
  ServicesCircularStage,
  type ServicesCircularStageHandle,
} from './ServicesCircularStage';

interface ServicesPricingSectionProps {
  prefersReducedMotion: boolean;
}

const INTERRUPT_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'PageUp',
  'PageDown',
  ' ',
  'Home',
  'End',
]);

const STAGE_WRAPPER_CLASS: Record<ServicesViewportProfile, string> = {
  mobile:
    'mx-auto w-full max-w-[540px] px-4 pt-[max(1.5rem,calc(env(safe-area-inset-top)+3.5svh))] pb-5 min-[360px]:px-5',
  tabletPortrait:
    'mx-auto w-full max-w-[580px] px-6 pt-[clamp(30px,5.5svh,54px)] pb-6',
  tabletLandscape:
    'mx-auto w-full max-w-[880px] px-8 pt-[clamp(24px,4.5svh,46px)] pb-6',
  laptop:
    'mx-auto w-full max-w-[960px] px-8 pt-[clamp(26px,4.8svh,52px)] pb-6',
  desktopWide:
    'mx-auto w-full max-w-[1040px] px-8 pt-[clamp(32px,6svh,64px)] pb-7',
};

const HEADER_CONTAINER_CLASS: Record<ServicesViewportProfile, string> = {
  mobile: 'mx-auto max-w-[440px] text-center',
  tabletPortrait: 'mx-auto max-w-[540px] text-center',
  tabletLandscape: 'mx-auto max-w-[660px] text-center',
  laptop: 'mx-auto max-w-[700px] text-center',
  desktopWide: 'mx-auto max-w-[740px] text-center',
};

const HEADER_DESCRIPTION_CLASS: Record<ServicesViewportProfile, string> = {
  mobile: 'mx-auto mt-2.5 max-w-[38ch] text-[14.5px] leading-[1.58]',
  tabletPortrait: 'mx-auto mt-3 max-w-[42ch] text-[15.5px] leading-[1.6]',
  tabletLandscape: 'mx-auto mt-2.5 max-w-[44ch] text-[15.5px] leading-[1.6]',
  laptop: 'mx-auto mt-3 max-w-[46ch] text-[16.5px] leading-[1.62]',
  desktopWide: 'mx-auto mt-3 max-w-[48ch] text-[17.5px] leading-[1.64]',
};

const COMPOSITION_LAYOUT_CLASS: Record<ServicesViewportProfile, string> = {
  mobile:
    'mt-[clamp(16px,3.2svh,28px)] flex flex-col items-center gap-[clamp(12px,2.4svh,22px)]',
  tabletPortrait: 'mt-4 flex flex-col items-center gap-3',
  tabletLandscape:
    'mx-auto mt-3 grid w-full max-w-[820px] grid-cols-[minmax(230px,280px)_minmax(0,1fr)] items-center gap-10',
  laptop:
    'mx-auto mt-3.5 grid w-full max-w-[900px] grid-cols-[minmax(260px,300px)_minmax(0,1fr)] items-center gap-12',
  desktopWide:
    'mx-auto mt-4 grid w-full max-w-[980px] grid-cols-[minmax(280px,330px)_minmax(0,1fr)] items-center gap-14',
};

export function ServicesPricingSection({
  prefersReducedMotion,
}: ServicesPricingSectionProps) {
  const viewportProfile = useServicesViewport();
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<ServicesCircularStageHandle>(null);

  const totalServices = STUDIO_SERVICES.length;
  const maxIndex = totalServices - 1;
  const trackHeightCss = computeTrackHeightCss(totalServices, viewportProfile);

  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  const targetPosRef = useRef(0);
  const currentPosRef = useRef(0);
  const lastFrameTimeRef = useRef<number | null>(null);
  const animRafIdRef = useRef<number | null>(null);
  const settleRafIdRef = useRef<number | null>(null);
  const settleTimeoutIdRef = useRef<number | null>(null);
  const isProgrammaticScrollRef = useRef(false);
  const expectedScrollYRef = useRef<number | null>(null);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  const commitPosition = useCallback(
    (pos: number) => {
      currentPosRef.current = pos;
      stageRef.current?.updatePosition(pos);

      const nextActive = resolveActiveServiceIndex(pos, totalServices);
      if (nextActive !== activeIndexRef.current) {
        activeIndexRef.current = nextActive;
        setActiveIndex(nextActive);
      }
    },
    [totalServices],
  );

  const cancelSettle = useCallback(() => {
    if (settleTimeoutIdRef.current !== null) {
      window.clearTimeout(settleTimeoutIdRef.current);
      settleTimeoutIdRef.current = null;
    }
    if (settleRafIdRef.current !== null) {
      window.cancelAnimationFrame(settleRafIdRef.current);
      settleRafIdRef.current = null;
    }
    isProgrammaticScrollRef.current = false;
    expectedScrollYRef.current = null;
  }, []);

  const ensureAnimLoop = useCallback(() => {
    if (animRafIdRef.current !== null) return;

    const step = (now: number) => {
      const target = targetPosRef.current;
      const current = currentPosRef.current;

      if (prefersReducedMotion) {
        commitPosition(target);
        lastFrameTimeRef.current = null;
        animRafIdRef.current = null;
        return;
      }

      const prevTime = lastFrameTimeRef.current ?? now;
      const dtMs = Math.min(Math.max(now - prevTime, 0), 64);
      lastFrameTimeRef.current = now;

      const next = computeDampedPosition(
        current,
        target,
        dtMs,
        SERVICES_SCROLL_CONFIG.dampingTimeConstantMs,
      );
      commitPosition(next);

      if (next !== target) {
        animRafIdRef.current = window.requestAnimationFrame(step);
      } else {
        lastFrameTimeRef.current = null;
        animRafIdRef.current = null;
      }
    };

    lastFrameTimeRef.current = null;
    animRafIdRef.current = window.requestAnimationFrame(step);
  }, [commitPosition, prefersReducedMotion]);

  const startSettleToNearest = useCallback(() => {
    if (prefersReducedMotion) return;
    const track = trackRef.current;
    if (!track) return;

    const progress = scrollYProgress.get();
    if (progress <= 0.015 || progress >= 0.985) return;

    const targetPos = clampServiceProgress(progress * maxIndex, totalServices);
    const nearestIndex = resolveActiveServiceIndex(targetPos, totalServices);
    if (
      Math.abs(targetPos - nearestIndex) <=
      SERVICES_SCROLL_CONFIG.settleThreshold
    ) {
      return;
    }

    const rect = track.getBoundingClientRect();
    const trackTopDocumentY = window.scrollY + rect.top;
    const scrollableDistancePx = Math.max(
      0,
      track.offsetHeight - window.innerHeight,
    );
    if (scrollableDistancePx <= 0) return;

    const targetScrollY = computeTargetScrollYForIndex({
      targetIndex: nearestIndex,
      totalItems: totalServices,
      trackTopDocumentY,
      scrollableDistancePx,
    });
    const startScrollY = window.scrollY;
    if (Math.abs(targetScrollY - startScrollY) < 1.5) return;

    const startTime = performance.now();
    isProgrammaticScrollRef.current = true;
    expectedScrollYRef.current = startScrollY;

    const animateScroll = (now: number) => {
      if (!isProgrammaticScrollRef.current) {
        settleRafIdRef.current = null;
        return;
      }

      if (
        expectedScrollYRef.current !== null &&
        Math.abs(window.scrollY - expectedScrollYRef.current) > 2
      ) {
        cancelSettle();
        return;
      }

      const elapsed = now - startTime;
      const t = Math.min(
        1,
        elapsed / SERVICES_SCROLL_CONFIG.settleDurationMs,
      );
      const eased = easeInOutCubic(t);
      const nextY = startScrollY + (targetScrollY - startScrollY) * eased;

      expectedScrollYRef.current = nextY;
      window.scrollTo({ top: nextY, behavior: 'instant' });

      if (t < 1) {
        settleRafIdRef.current = window.requestAnimationFrame(animateScroll);
      } else {
        isProgrammaticScrollRef.current = false;
        expectedScrollYRef.current = null;
        settleRafIdRef.current = null;
      }
    };

    settleRafIdRef.current = window.requestAnimationFrame(animateScroll);
  }, [cancelSettle, maxIndex, prefersReducedMotion, scrollYProgress, totalServices]);

  useMotionValueEvent(scrollYProgress, 'change', (latestProgress) => {
    const nextTarget = clampServiceProgress(
      latestProgress * maxIndex,
      totalServices,
    );
    targetPosRef.current = nextTarget;

    if (prefersReducedMotion) {
      commitPosition(nextTarget);
      return;
    }

    ensureAnimLoop();

    if (!isProgrammaticScrollRef.current) {
      if (settleTimeoutIdRef.current !== null) {
        window.clearTimeout(settleTimeoutIdRef.current);
        settleTimeoutIdRef.current = null;
      }
      if (settleRafIdRef.current !== null) {
        window.cancelAnimationFrame(settleRafIdRef.current);
        settleRafIdRef.current = null;
      }

      if (latestProgress > 0.015 && latestProgress < 0.985) {
        settleTimeoutIdRef.current = window.setTimeout(
          startSettleToNearest,
          SERVICES_SCROLL_CONFIG.settleIdleDelayMs,
        );
      }
    }
  });

  useEffect(() => {
    const syncProgress = () => {
      const currentProgress = scrollYProgress.get();
      const syncedPos = clampServiceProgress(
        currentProgress * maxIndex,
        totalServices,
      );
      targetPosRef.current = syncedPos;
      commitPosition(syncedPos);
    };

    syncProgress();
    const syncId = window.requestAnimationFrame(syncProgress);

    const handleUserScrollIntent = () => {
      cancelSettle();
    };

    const handleExternalScroll = () => {
      if (
        isProgrammaticScrollRef.current &&
        expectedScrollYRef.current !== null &&
        Math.abs(window.scrollY - expectedScrollYRef.current) > 2
      ) {
        cancelSettle();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (INTERRUPT_KEYS.has(event.key)) {
        cancelSettle();
      }
    };

    window.addEventListener('wheel', handleUserScrollIntent, { passive: true });
    window.addEventListener('touchstart', handleUserScrollIntent, {
      passive: true,
    });
    window.addEventListener('touchmove', handleUserScrollIntent, {
      passive: true,
    });
    window.addEventListener('pointerdown', handleUserScrollIntent, {
      passive: true,
    });
    window.addEventListener('scroll', handleExternalScroll, { passive: true });
    window.addEventListener('keydown', handleKeyDown, { passive: true });

    return () => {
      window.cancelAnimationFrame(syncId);
      cancelSettle();
      if (animRafIdRef.current !== null) {
        window.cancelAnimationFrame(animRafIdRef.current);
        animRafIdRef.current = null;
      }
      window.removeEventListener('wheel', handleUserScrollIntent);
      window.removeEventListener('touchstart', handleUserScrollIntent);
      window.removeEventListener('touchmove', handleUserScrollIntent);
      window.removeEventListener('pointerdown', handleUserScrollIntent);
      window.removeEventListener('scroll', handleExternalScroll);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    cancelSettle,
    commitPosition,
    maxIndex,
    scrollYProgress,
    totalServices,
    viewportProfile,
  ]);

  const activeService = STUDIO_SERVICES[activeIndex] ?? STUDIO_SERVICES[0];
  const viewportConfig = { once: true, amount: 0.2 } as const;

  const labelInitial = prefersReducedMotion
    ? { opacity: 1, y: 0 }
    : { opacity: 0, y: SCROLL_REVEAL_PARAMS.labelOffsetY };

  const headlineInitial = prefersReducedMotion
    ? { opacity: 1, y: 0 }
    : { opacity: 0, y: SCROLL_REVEAL_PARAMS.headlineOffsetY };

  const descriptionInitial = prefersReducedMotion
    ? { opacity: 1, y: 0 }
    : { opacity: 0, y: SCROLL_REVEAL_PARAMS.descriptionOffsetY };

  const isStackedCompact =
    viewportProfile === 'mobile' || viewportProfile === 'tabletPortrait';

  return (
    <section
      id="servicos-e-precos"
      data-testid="services-pricing-section"
      data-viewport-profile={viewportProfile}
      aria-label="Serviços e preços do Studio 7 Barber"
      className="relative isolate w-full bg-[var(--studio-espresso)] text-[var(--studio-off-white)]"
    >
      {/* Desktop (>= 1024px): divisor geométrico sólido conectando a borda da Hero (72% Creme / 28% Espresso) ao fundo Espresso sólido */}
      <div
        data-testid="services-desktop-top-divider"
        aria-hidden="true"
        className="pointer-events-none relative hidden h-14 w-full overflow-hidden bg-[var(--studio-cream)] lg:block xl:h-16"
      >
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="block h-full w-full"
        >
          <polygon
            points="-1,101 72,-1 101,-1 101,101"
            fill="var(--studio-espresso)"
          />
        </svg>
      </div>

      {/* Trilha de scroll natural sem overflow oculto para manter o stage fixo (sticky) durante a navegação dos 13 serviços */}
      <div
        ref={trackRef}
        data-testid="services-scroll-track"
        className="relative -mt-px w-full bg-[var(--studio-espresso)]"
        style={{ height: trackHeightCss }}
      >
        <div
          data-testid="services-sticky-stage"
          className="sticky top-0 flex w-full flex-col justify-start overflow-hidden bg-[var(--studio-espresso)]"
        >
          <div className={STAGE_WRAPPER_CLASS[viewportProfile]}>
            {/* Cabeçalho introdutório integrado e próximo da área animada */}
            <div className={HEADER_CONTAINER_CLASS[viewportProfile]}>
              <motion.p
                className="font-sans text-[11px] font-medium tracking-[0.08em] text-[#C4A87E] will-change-transform sm:text-[12px] lg:text-[13px] lg:tracking-[0.07em]"
                initial={labelInitial}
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
                {SERVICES_SECTION_COPY.label}
              </motion.p>

              <motion.h2
                className="mt-2 font-serif text-[clamp(1.85rem,7.6vw,2.45rem)] font-semibold leading-[1.04] tracking-[-0.02em] text-[#F5EFE6] text-balance will-change-transform sm:text-[2.45rem] lg:mt-2.5 lg:text-[2.65rem] lg:leading-[1.02] xl:text-[3.05rem]"
                initial={headlineInitial}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={viewportConfig}
                transition={{
                  duration: prefersReducedMotion
                    ? 0
                    : SCROLL_REVEAL_PARAMS.durationS,
                  delay: prefersReducedMotion
                    ? 0
                    : SCROLL_REVEAL_PARAMS.headlineDelayS,
                  ease: EDITORIAL_EASE,
                }}
              >
                {SERVICES_SECTION_COPY.headlineLead}{' '}
                <span className="font-semibold italic text-[#EFE8DC]">
                  {SERVICES_SECTION_COPY.headlineAccent}
                </span>
              </motion.h2>

              <motion.p
                className={`font-sans font-normal text-[#F5EFE6]/82 will-change-transform ${HEADER_DESCRIPTION_CLASS[viewportProfile]}`}
                initial={descriptionInitial}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={viewportConfig}
                transition={{
                  duration: prefersReducedMotion
                    ? 0
                    : SCROLL_REVEAL_PARAMS.durationS,
                  delay: prefersReducedMotion
                    ? 0
                    : SCROLL_REVEAL_PARAMS.descriptionDelayS,
                  ease: EDITORIAL_EASE,
                }}
              >
                {SERVICES_SECTION_COPY.description}
              </motion.p>
            </div>

            {/* Composição principal adaptada por breakpoint (vertical em tablet retrato, 2 regiões equilibradas em paisagem/desktop/mobile) */}
            <div className={COMPOSITION_LAYOUT_CLASS[viewportProfile]}>
              <ServicesActiveDetails
                service={activeService}
                prefersReducedMotion={prefersReducedMotion}
                viewportProfile={viewportProfile}
              />

              <div
                className={
                  isStackedCompact
                    ? 'mx-auto w-full max-w-[460px]'
                    : 'min-w-0 w-full'
                }
              >
                <ServicesCircularStage
                  ref={stageRef}
                  services={STUDIO_SERVICES}
                  viewportProfile={viewportProfile}
                  initialProgress={0}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Limite inferior exato da seção (Mobile/Tablet < 1024px): polígono Espresso sobre base Creme */}
      <div
        data-testid="services-mobile-bottom-divider"
        aria-hidden="true"
        className="pointer-events-none relative z-10 -mt-px h-7 w-full overflow-hidden bg-[var(--studio-cream)] sm:h-9 lg:hidden"
      >
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 100 32"
          preserveAspectRatio="none"
          className="block h-full w-full"
        >
          <polygon
            points="-1,-1 101,-1 101,28 -1,4"
            fill="var(--studio-espresso)"
          />
        </svg>
      </div>

      {/* Limite inferior exato da seção (Desktop >= 1024px): polígono Espresso sobre base Creme */}
      <div
        data-testid="services-desktop-bottom-divider"
        aria-hidden="true"
        className="pointer-events-none relative -mt-px hidden h-20 w-full overflow-hidden bg-[var(--studio-cream)] lg:block xl:h-24"
      >
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="block h-full w-full"
        >
          <polygon
            points="-1,-1 101,-1 101,98 -1,0"
            fill="var(--studio-espresso)"
          />
        </svg>
      </div>
    </section>
  );
}
