import { motion } from 'motion/react';
import {
  EDITORIAL_EASE,
  HERO_REVEAL_TIMINGS_S,
} from '../utils/loadingSequence';
import {
  BookingEditorialBlock,
  InstagramEditorialBlock,
  MobileHeroBookingCta,
} from './HeroContent';
import { HeroHeader } from './HeroHeader';
import { HeroPortrait } from './HeroPortrait';
import { HeroMobileBasePlane } from './MobileEditorialTransitions';

interface HeroSectionProps {
  isRevealed: boolean;
  prefersReducedMotion: boolean;
}

export function HeroSection({
  isRevealed,
  prefersReducedMotion,
}: HeroSectionProps) {
  const bgInitial = prefersReducedMotion ? { opacity: 1 } : { opacity: 0 };
  const bgTarget = isRevealed ? { opacity: 1 } : bgInitial;

  return (
    <section
      id="hero-studio7"
      data-testid="hero-section"
      data-revealed={isRevealed ? 'true' : 'false'}
      className="relative w-full overflow-hidden bg-[#EFE8DC] lg:min-h-[100svh] lg:overflow-x-clip lg:overflow-y-visible"
    >
      {/* 1. Superfície geométrica Espresso (#29211D) com divisão diagonal contínua */}
      <motion.div
        data-testid="diagonal-espresso-surface"
        aria-hidden="true"
        className="studio7-diagonal-espresso pointer-events-none absolute inset-0 bg-[#29211D]"
        initial={bgInitial}
        animate={bgTarget}
        transition={{
          duration: prefersReducedMotion
            ? 0
            : HERO_REVEAL_TIMINGS_S.backgroundDuration,
          delay: prefersReducedMotion
            ? 0
            : HERO_REVEAL_TIMINGS_S.backgroundDelay,
          ease: EDITORIAL_EASE,
        }}
      >
        {/* Detalhe discreto de profundidade em Marrom Profundo (#40342C) */}
        <div
          className="absolute inset-0 opacity-60"
          style={{
            background:
              'radial-gradient(circle at 64% 38%, #40342C 0%, transparent 62%)',
          }}
        />
      </motion.div>

      {/* 5. Identificação discreta da marca na região creme superior esquerda */}
      <HeroHeader
        isRevealed={isRevealed}
        prefersReducedMotion={prefersReducedMotion}
      />

      {/* 2. Felipe centralizado em camada independente atravessando a diagonal */}
      <div className="relative z-10 pt-2 lg:static lg:pt-0">
        <HeroPortrait
          isRevealed={isRevealed}
          prefersReducedMotion={prefersReducedMotion}
        />
      </div>

      {/* 3 & 4. Mobile: CTA único integrado à faixa marrom. Desktop: convites assimétricos preservados */}
      <main className="pointer-events-none absolute inset-0 z-30 mx-auto w-full max-w-[1440px] overflow-hidden lg:static lg:flex lg:h-[100svh] lg:flex-row lg:justify-between lg:overflow-visible lg:px-12 lg:py-0 xl:px-16">
        <MobileHeroBookingCta
          isRevealed={isRevealed}
          prefersReducedMotion={prefersReducedMotion}
        />

        <div className="hidden lg:block lg:pointer-events-auto lg:self-end lg:pb-12 xl:pb-16">
          <BookingEditorialBlock
            isRevealed={isRevealed}
            prefersReducedMotion={prefersReducedMotion}
          />
        </div>

        <div className="hidden lg:block lg:pointer-events-auto lg:self-start lg:pt-16 xl:pt-20">
          <InstagramEditorialBlock
            isRevealed={isRevealed}
            prefersReducedMotion={prefersReducedMotion}
          />
        </div>
      </main>

      <HeroMobileBasePlane
        isRevealed={isRevealed}
        prefersReducedMotion={prefersReducedMotion}
      />
    </section>
  );
}
