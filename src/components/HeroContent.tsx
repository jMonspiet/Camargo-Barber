import { ArrowUpRight } from 'lucide-react';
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
  BookingEditorialLink,
  InstagramEditorialLink,
} from './HeroButtons';

interface EditorialAreaProps {
  isRevealed: boolean;
  prefersReducedMotion: boolean;
}

export function MobileHeroDirections({
  isRevealed,
  prefersReducedMotion,
}: EditorialAreaProps) {
  const initialState = prefersReducedMotion
    ? { opacity: 1, y: 0 }
    : { opacity: 0, y: 18 };
  const targetState = isRevealed ? { opacity: 1, y: 0 } : initialState;

  return (
    <motion.div
      data-testid="hero-mobile-directions"
      className="lg:hidden w-full will-change-transform"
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
      <div className="grid grid-cols-2 items-stretch divide-x divide-[#29211D]/16">
        {/* Bloco esquerdo — Agendamento */}
        <div
          data-testid="hero-mobile-booking"
          className="flex flex-col justify-between pr-3 min-[360px]:pr-4 sm:pr-7"
        >
          <div>
            <span className="block font-sans text-[10px] min-[360px]:text-[11px] font-medium uppercase tracking-[0.08em] text-[#40342C]/75">
              {STUDIO_COPY.mobileDirections.booking.label}
            </span>

            <h1 className="mt-1.5 font-serif text-[17.5px] min-[360px]:text-[19.5px] min-[410px]:text-[21.5px] sm:text-[26px] font-semibold leading-[1.12] tracking-[-0.02em] text-[#171715]">
              {STUDIO_COPY.mobileDirections.booking.title}
            </h1>

            <p className="mt-2 font-sans text-[12.5px] min-[360px]:text-[13px] sm:text-[14.5px] font-normal leading-[1.45] text-[#40342C]">
              {STUDIO_COPY.mobileDirections.booking.description}
            </p>
          </div>

          <div className="mt-2.5 pt-1">
            <a
              href={STUDIO_LINKS.booking}
              data-testid="hero-mobile-booking-link"
              {...EXTERNAL_LINK_ATTRS}
              className="group inline-flex min-h-[44px] items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A805D]"
            >
              <span className="inline-flex items-center gap-1.5 border-b border-[#171715]/35 pb-1 font-sans text-[13px] min-[360px]:text-[13.5px] sm:text-[14px] font-medium tracking-normal text-[#171715] whitespace-nowrap transition-colors duration-200 group-hover:border-[#9A805D] group-hover:text-[#40342C]">
                <span>{STUDIO_COPY.mobileDirections.booking.cta}</span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 text-[#9A805D] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={1.75}
                />
              </span>
            </a>
          </div>
        </div>

        {/* Bloco direito — Instagram */}
        <div
          data-testid="hero-mobile-instagram"
          className="flex flex-col justify-between pl-3 min-[360px]:pl-4 sm:pl-7"
        >
          <div>
            <span className="block font-sans text-[10px] min-[360px]:text-[11px] font-medium uppercase tracking-[0.08em] text-[#40342C]/75">
              {STUDIO_COPY.mobileDirections.instagram.label}
            </span>

            <h2 className="mt-1.5 font-serif text-[17.5px] min-[360px]:text-[19.5px] min-[410px]:text-[21.5px] sm:text-[26px] font-medium leading-[1.12] tracking-[-0.02em] text-[#171715]">
              {STUDIO_COPY.mobileDirections.instagram.title}
            </h2>

            <p className="mt-2 font-sans text-[12.5px] min-[360px]:text-[13px] sm:text-[14.5px] font-normal leading-[1.45] text-[#40342C]">
              {STUDIO_COPY.mobileDirections.instagram.description}
            </p>
          </div>

          <div className="mt-2.5 pt-1">
            <a
              href={STUDIO_LINKS.instagram}
              data-testid="hero-mobile-instagram-link"
              {...EXTERNAL_LINK_ATTRS}
              className="group inline-flex min-h-[44px] items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A805D]"
            >
              <span className="inline-flex items-center gap-1.5 border-b border-[#171715]/35 pb-1 font-sans text-[13px] min-[360px]:text-[13.5px] sm:text-[14px] font-medium tracking-normal text-[#171715] whitespace-nowrap transition-colors duration-200 group-hover:border-[#9A805D] group-hover:text-[#40342C]">
                <span>{STUDIO_COPY.mobileDirections.instagram.cta}</span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 text-[#9A805D] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={1.75}
                />
              </span>
            </a>
          </div>
        </div>
      </div>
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
