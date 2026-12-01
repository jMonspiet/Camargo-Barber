import { motion } from 'motion/react';
import {
  EDITORIAL_EASE,
  HERO_REVEAL_TIMINGS_S,
} from '../utils/loadingSequence';
import { STUDIO_COPY } from '../utils/studioConfig';
import { BrandLogo } from './BrandLogo';

interface HeroHeaderProps {
  isRevealed: boolean;
  prefersReducedMotion: boolean;
}

export function HeroHeader({
  isRevealed,
  prefersReducedMotion,
}: HeroHeaderProps) {
  const initialState = prefersReducedMotion ? { opacity: 1 } : { opacity: 0 };
  const targetState = isRevealed ? { opacity: 1 } : initialState;

  return (
    <motion.header
      data-testid="hero-brand-signature"
      className="relative z-30 inline-flex items-center gap-3 px-4 pt-3.5 min-[360px]:gap-3.5 min-[360px]:px-6 min-[360px]:pt-4 sm:gap-4 sm:px-10 sm:pt-7 lg:absolute lg:top-8 lg:left-8 lg:gap-4 lg:px-0 lg:pt-0 xl:top-10 xl:left-14 xl:gap-5"
      initial={initialState}
      animate={targetState}
      transition={{
        duration: prefersReducedMotion ? 0 : HERO_REVEAL_TIMINGS_S.logoDuration,
        delay: prefersReducedMotion ? 0 : HERO_REVEAL_TIMINGS_S.logoDelay,
        ease: EDITORIAL_EASE,
      }}
    >
      <a
        href="#hero-studio7"
        aria-label="Studio 7 Barber — Topo da página"
        className="inline-flex shrink-0 items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A805D]"
      >
        <BrandLogo
          variant="static"
          className="w-[62px] sm:w-[70px] lg:w-[68px] xl:w-[84px]"
        />
      </a>

      <span
        aria-hidden="true"
        className="h-9 w-px shrink-0 bg-[#29211D]/20 sm:h-10 xl:h-12"
      />

      <div className="flex flex-col gap-0.5 pr-2 xl:pr-4">
        <span className="font-sans text-[15px] font-medium leading-[1.2] tracking-[-0.01em] text-[#171715] whitespace-nowrap sm:text-[16px] lg:text-[15px] xl:text-[18px]">
          {STUDIO_COPY.brandName}
        </span>
        <span className="font-sans text-[13px] font-normal leading-[1.35] text-[#40342C]/80 whitespace-nowrap sm:text-[14px] lg:text-[13px] xl:text-[15px]">
          {STUDIO_COPY.location}
        </span>
      </div>
    </motion.header>
  );
}
