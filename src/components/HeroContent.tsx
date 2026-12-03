import { ArrowRight, CalendarDays, Instagram } from 'lucide-react';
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

export function MobileHeroBookingCta({
  isRevealed,
  prefersReducedMotion,
}: EditorialAreaProps) {
  const copyInitial = prefersReducedMotion
    ? { opacity: 1, y: 0 }
    : { opacity: 0, y: 18 };
  const copyTarget = isRevealed ? { opacity: 1, y: 0 } : copyInitial;

  const primaryInitial = prefersReducedMotion
    ? { opacity: 1, y: 0 }
    : { opacity: 0, y: 16 };
  const primaryTarget = isRevealed ? { opacity: 1, y: 0 } : primaryInitial;

  const secondaryInitial = prefersReducedMotion
    ? { opacity: 1, y: 0 }
    : { opacity: 0, y: 16 };
  const secondaryTarget = isRevealed ? { opacity: 1, y: 0 } : secondaryInitial;

  return (
    <div
      data-testid="hero-mobile-booking-cta"
      className="relative z-30 flex flex-1 flex-col justify-between px-4 pt-[76px] pb-7 min-[360px]:px-5 min-[360px]:pt-[88px] min-[360px]:pb-8 min-[390px]:pt-[96px] sm:px-8 sm:pt-[118px] sm:pb-11 lg:hidden"
    >
      {/* Bloco editorial centralizado verticalmente na superfície Espresso */}
      <motion.div
        data-testid="hero-mobile-editorial"
        className="max-w-[49%] min-[360px]:max-w-[50%] min-[390px]:max-w-[50%] sm:max-w-[305px] will-change-transform"
        initial={copyInitial}
        animate={copyTarget}
        transition={{
          duration: prefersReducedMotion ? 0 : 0.78,
          delay: prefersReducedMotion ? 0 : 0.34,
          ease: EDITORIAL_EASE,
        }}
      >
        <p className="font-sans text-[9px] font-medium uppercase tracking-[0.11em] text-[#C4A87E] whitespace-nowrap min-[360px]:text-[10px] min-[360px]:tracking-[0.125em] sm:text-[11px]">
          {STUDIO_COPY.mobileHero.eyebrow}
        </p>

        <span
          aria-hidden="true"
          className="mt-1.5 block h-[1.5px] w-8 bg-[#C4A87E]/85 min-[360px]:mt-2 min-[360px]:w-9"
        />

        <h1 className="mt-2 font-serif text-[clamp(1.36rem,6vw,2.02rem)] font-semibold leading-[1.04] tracking-[-0.02em] text-[#F5EFE6] sm:text-[2.35rem]">
          {STUDIO_COPY.mobileHero.headlineLead}{' '}
          <span className="block">
            {STUDIO_COPY.mobileHero.headlineConnector}{' '}
            <span className="text-[#C4A87E]">
              {STUDIO_COPY.mobileHero.headlineAccent}
            </span>
          </span>
        </h1>

        <p className="mt-2.5 max-w-[18ch] font-sans text-[12px] font-normal leading-[1.48] text-[#F5EFE6]/88 min-[360px]:max-w-[19ch] min-[360px]:text-[12.75px] min-[390px]:text-[13.5px] sm:max-w-[24ch] sm:text-[15px]">
          {STUDIO_COPY.mobileHero.description}
        </p>
      </motion.div>

      {/* Área inferior de ações — CTA principal 100% vs CTA secundário ~88% */}
      <div
        data-testid="hero-mobile-actions"
        className="mt-14 flex w-full flex-col items-center gap-2.5 min-[360px]:mt-16 min-[360px]:gap-2.5 min-[390px]:mt-20 sm:mx-auto sm:mt-28 sm:max-w-[440px]"
      >
        <motion.div
          initial={primaryInitial}
          animate={primaryTarget}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.72,
            delay: prefersReducedMotion ? 0 : 0.48,
            ease: EDITORIAL_EASE,
          }}
          className="w-full will-change-transform"
        >
          <a
            href={STUDIO_LINKS.booking}
            data-testid="hero-mobile-booking-link"
            {...EXTERNAL_LINK_ATTRS}
            className="group relative flex min-h-[54px] w-full items-center justify-between gap-3 rounded-full border border-[#D4B483]/55 bg-gradient-to-r from-[#B38E56] to-[#987542] px-5 py-3.5 font-sans text-[#FFFDF9] shadow-[0_14px_30px_-10px_rgba(12,8,6,0.72)] [-webkit-tap-highlight-color:transparent] transition-all duration-200 hover:brightness-105 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#EFE8DC] min-[360px]:min-h-[56px] min-[390px]:px-6"
          >
            <span className="flex items-center gap-3.5 min-w-0">
              <CalendarDays
                aria-hidden="true"
                className="h-5 w-5 shrink-0 text-[#FFFDF9] min-[360px]:h-[21px] min-[360px]:w-[21px]"
                strokeWidth={1.85}
              />
              <span
                aria-hidden="true"
                className="h-5 w-px shrink-0 bg-[#FFFDF9]/40"
              />
            </span>

            <span className="flex-1 text-center font-sans text-[16px] font-semibold tracking-[-0.01em] text-[#FFFDF9] whitespace-nowrap min-[360px]:text-[17px] min-[390px]:text-[17.5px]">
              {STUDIO_COPY.mobileHero.primaryCta}
            </span>

            <ArrowRight
              aria-hidden="true"
              className="h-5 w-5 shrink-0 text-[#FFFDF9] transition-transform duration-200 group-hover:translate-x-0.5"
              strokeWidth={1.9}
            />
          </a>
        </motion.div>

        <motion.div
          initial={secondaryInitial}
          animate={secondaryTarget}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.72,
            delay: prefersReducedMotion ? 0 : 0.6,
            ease: EDITORIAL_EASE,
          }}
          className="w-[88%] will-change-transform"
        >
          <a
            href={STUDIO_LINKS.instagram}
            data-testid="hero-mobile-instagram-link"
            {...EXTERNAL_LINK_ATTRS}
            className="group relative flex min-h-[45px] w-full items-center justify-between gap-2.5 rounded-full border border-[#EFE8DC]/65 bg-[#1F1815]/86 px-4 py-2.5 font-sans text-[#F5EFE6]/92 backdrop-blur-[6px] [-webkit-tap-highlight-color:transparent] transition-all duration-200 hover:border-[#F5EFE6] hover:bg-[#29211D] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#EFE8DC] min-[360px]:min-h-[47px] min-[390px]:px-5"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Instagram
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-[#EFE8DC]/90"
                strokeWidth={1.75}
              />
              <span
                aria-hidden="true"
                className="h-4 w-px shrink-0 bg-[#EFE8DC]/28"
              />
            </span>

            <span className="flex-1 text-center font-sans text-[13px] font-medium tracking-[-0.005em] text-[#F5EFE6]/92 whitespace-nowrap min-[360px]:text-[13.5px] min-[390px]:text-[14px]">
              {STUDIO_COPY.mobileHero.secondaryCta}
            </span>

            <ArrowRight
              aria-hidden="true"
              className="h-4 w-4 shrink-0 text-[#EFE8DC]/80 transition-transform duration-200 group-hover:translate-x-0.5"
              strokeWidth={1.75}
            />
          </a>
        </motion.div>
      </div>
    </div>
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
