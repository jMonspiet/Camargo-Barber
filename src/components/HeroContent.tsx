import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from 'react';
import { motion } from 'motion/react';
import {
  EDITORIAL_EASE,
  HERO_MOTION_PARAMS,
  HERO_REVEAL_TIMINGS_S,
} from '../utils/loadingSequence';
import {
  EXTERNAL_LINK_ATTRS,
  STUDIO_COPY,
  STUDIO_LINKS,
} from '../utils/studioConfig';
import {
  AnimatedScissorsIcon,
  type ScissorsAnimationMode,
} from './AnimatedScissorsIcon';
import {
  BookingEditorialLink,
  InstagramEditorialLink,
} from './HeroButtons';

interface EditorialAreaProps {
  isRevealed: boolean;
  prefersReducedMotion: boolean;
}

export function MobileHeroBookingCta({
  isRevealed,
  prefersReducedMotion,
}: EditorialAreaProps) {
  const [isMouseHovered, setIsMouseHovered] = useState(false);
  const [isSnipping, setIsSnipping] = useState(false);
  const [snipKey, setSnipKey] = useState(0);
  const snipTimerRef = useRef<number | null>(null);

  const lastTouchTimeRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (snipTimerRef.current !== null) {
        window.clearTimeout(snipTimerRef.current);
      }
    };
  }, []);

  const triggerSingleSnip = useCallback(() => {
    if (prefersReducedMotion) return;
    if (snipTimerRef.current !== null) {
      window.clearTimeout(snipTimerRef.current);
    }
    setSnipKey((prev) => prev + 1);
    setIsSnipping(true);
    snipTimerRef.current = window.setTimeout(() => {
      setIsSnipping(false);
      snipTimerRef.current = null;
    }, 460);
  }, [prefersReducedMotion]);

  const handleMouseEnter = () => {
    if (prefersReducedMotion) return;
    // Evita hover fantasma disparado após toque em telas touch
    if (Date.now() - lastTouchTimeRef.current < 700) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      return;
    }
    setIsMouseHovered(true);
  };

  const handleMouseLeave = () => {
    setIsMouseHovered(false);
  };

  const handlePointerDown = (event: PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType !== 'mouse') {
      lastTouchTimeRef.current = Date.now();
      setIsMouseHovered(false);
      triggerSingleSnip();
    }
  };

  const handleClick = () => {
    if (!isSnipping) {
      triggerSingleSnip();
    }
  };

  const scissorsMode: ScissorsAnimationMode = isSnipping
    ? 'snip'
    : isMouseHovered
      ? 'hover'
      : 'idle';

  const initialState = prefersReducedMotion
    ? { opacity: 1, y: 0 }
    : { opacity: 0, y: 16 };
  const targetState = isRevealed ? { opacity: 1, y: 0 } : initialState;

  return (
    <motion.div
      data-testid="hero-mobile-booking-cta"
      className="pointer-events-auto absolute top-[35.5%] left-4 z-30 lg:hidden min-[360px]:top-[37%] min-[360px]:left-6 sm:top-[38.5%] sm:left-10 will-change-transform"
      initial={initialState}
      animate={targetState}
      transition={{
        duration: prefersReducedMotion
          ? 0
          : HERO_REVEAL_TIMINGS_S.bookingDuration,
        delay: prefersReducedMotion ? 0 : HERO_REVEAL_TIMINGS_S.bookingDelay,
        ease: EDITORIAL_EASE,
      }}
    >
      <h1 className="sr-only">
        {STUDIO_COPY.brandName} — {STUDIO_COPY.personName}
      </h1>
      <a
        href={STUDIO_LINKS.booking}
        data-testid="hero-mobile-booking-link"
        {...EXTERNAL_LINK_ATTRS}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onPointerDown={handlePointerDown}
        onClick={handleClick}
        className="group inline-flex min-h-[44px] flex-col items-center justify-center gap-2 bg-transparent py-1.5 font-sans text-center text-[#EFE8DC] whitespace-nowrap select-none transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-[#F5EFE6] active:text-[#F5EFE6] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EFE8DC] min-[360px]:gap-2.5"
      >
        <span className="text-[13.5px] font-medium leading-[1.2] tracking-[0.01em] text-current min-[360px]:text-[14.5px] sm:text-[15.5px]">
          {STUDIO_COPY.booking.cta}
        </span>
        <AnimatedScissorsIcon
          mode={scissorsMode}
          snipKey={snipKey}
          prefersReducedMotion={prefersReducedMotion}
          size={38}
          className="shrink-0 text-current"
        />
      </a>
    </motion.div>
  );
}

export function BookingEditorialBlock({
  isRevealed,
  prefersReducedMotion,
}: EditorialAreaProps) {
  const initialState = prefersReducedMotion
    ? { opacity: 1, y: 0 }
    : { opacity: 0, y: HERO_MOTION_PARAMS.contentOffsetY };
  const targetState = isRevealed ? { opacity: 1, y: 0 } : initialState;

  return (
    <motion.div
      data-testid="hero-booking-area"
      className="flex max-w-[320px] flex-col items-start text-left lg:max-w-[300px] xl:max-w-[365px] will-change-transform"
      initial={initialState}
      animate={targetState}
      transition={{
        duration: prefersReducedMotion
          ? 0
          : HERO_REVEAL_TIMINGS_S.bookingDuration,
        delay: prefersReducedMotion ? 0 : HERO_REVEAL_TIMINGS_S.bookingDelay,
        ease: EDITORIAL_EASE,
      }}
    >
      <span className="font-sans text-[12px] font-medium tracking-[0.02em] text-[#40342C]/80">
        {STUDIO_COPY.booking.label}
      </span>

      <h1 className="mt-2.5 font-serif text-[clamp(1.85rem,2.55vw,2.72rem)] lg:text-[clamp(1.68rem,2.55vw,2.72rem)] font-semibold leading-[1.03] tracking-[-0.02em] text-[#171715]">
        {STUDIO_COPY.booking.headlineLead}{' '}
        <span className="whitespace-nowrap font-semibold italic text-[#29211D]">
          {STUDIO_COPY.booking.headlineAccent}
        </span>
      </h1>

      <p className="mt-4 max-w-[28ch] font-sans text-[15px] font-normal leading-[1.6] text-[#40342C]">
        {STUDIO_COPY.booking.description}
      </p>

      <div className="mt-6">
        <BookingEditorialLink tone="on-cream" />
      </div>
    </motion.div>
  );
}

export function InstagramEditorialBlock({
  isRevealed,
  prefersReducedMotion,
}: EditorialAreaProps) {
  const initialState = prefersReducedMotion
    ? { opacity: 1, y: 0 }
    : { opacity: 0, y: HERO_MOTION_PARAMS.contentOffsetY };
  const targetState = isRevealed ? { opacity: 1, y: 0 } : initialState;

  return (
    <motion.div
      data-testid="hero-instagram-area"
      className="flex max-w-[300px] flex-col items-start text-left lg:max-w-[280px] xl:max-w-[340px] will-change-transform"
      initial={initialState}
      animate={targetState}
      transition={{
        duration: prefersReducedMotion
          ? 0
          : HERO_REVEAL_TIMINGS_S.instagramDuration,
        delay: prefersReducedMotion
          ? 0
          : HERO_REVEAL_TIMINGS_S.instagramDelay,
        ease: EDITORIAL_EASE,
      }}
    >
      <span className="font-sans text-[12px] font-medium tracking-[0.02em] text-[#40342C]/80 lg:text-[#C4A87E]">
        {STUDIO_COPY.instagram.label}
      </span>

      <h2 className="mt-2.5 font-serif text-[clamp(1.85rem,2.48vw,2.58rem)] font-medium leading-[1.05] tracking-[-0.02em] text-[#171715] lg:text-[#F5EFE6]">
        {STUDIO_COPY.instagram.headlineLead}{' '}
        <span className="whitespace-nowrap font-medium italic text-[#29211D] lg:text-[#EFE8DC]">
          {STUDIO_COPY.instagram.headlineAccent}
        </span>
      </h2>

      <p className="mt-4 max-w-[28ch] font-sans text-[15px] font-normal leading-[1.6] text-[#40342C] lg:text-[#F5EFE6]/78">
        {STUDIO_COPY.instagram.description}
      </p>

      <div className="mt-6">
        <span className="lg:hidden">
          <InstagramEditorialLink tone="on-cream" />
        </span>
        <span className="hidden lg:inline-flex">
          <InstagramEditorialLink tone="on-espresso" />
        </span>
      </div>
    </motion.div>
  );
}
