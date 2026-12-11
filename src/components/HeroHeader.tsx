import { ArrowRight, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import {
  EDITORIAL_EASE,
  HERO_REVEAL_TIMINGS_S,
} from '../utils/loadingSequence';
import { scrollToDeferredAnchor } from '../utils/deferredMount';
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
      className="relative z-30 flex w-full items-center justify-between gap-2 px-3 pt-[max(0.65rem,env(safe-area-inset-top))] min-[360px]:gap-3 min-[360px]:px-4 min-[390px]:px-5 sm:px-8 sm:pt-6 lg:absolute lg:top-8 lg:left-8 lg:w-auto lg:justify-start lg:gap-4 lg:px-0 lg:pt-0 xl:top-10 xl:left-14 xl:gap-5"
      initial={initialState}
      animate={targetState}
      transition={{
        duration: prefersReducedMotion ? 0 : HERO_REVEAL_TIMINGS_S.logoDuration,
        delay: prefersReducedMotion ? 0 : HERO_REVEAL_TIMINGS_S.logoDelay,
        ease: EDITORIAL_EASE,
      }}
    >
      <div className="inline-flex min-w-0 items-center gap-1.5 min-[360px]:gap-2.5 sm:gap-3.5 lg:gap-4 xl:gap-5">
        <a
          href="#hero-studio7"
          aria-label="Studio 7 Barber — Topo da página"
          className="inline-flex shrink-0 items-center [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A805D]"
        >
          <BrandLogo
            variant="static"
            className="w-[40px] min-[360px]:w-[50px] min-[390px]:w-[54px] sm:w-[64px] lg:w-[68px] xl:w-[84px]"
          />
        </a>

        <span
          aria-hidden="true"
          className="h-6 w-px shrink-0 bg-[#29211D]/20 min-[360px]:h-8 sm:h-10 xl:h-12"
        />

        <div className="flex min-w-0 flex-col gap-0.5 pr-1 xl:pr-4">
          <span className="font-sans text-[12.5px] font-medium leading-[1.18] tracking-[-0.01em] text-[#171715] whitespace-nowrap min-[360px]:text-[14px] min-[390px]:text-[15px] sm:text-[16px] lg:text-[15px] xl:text-[18px]">
            {STUDIO_COPY.brandName}
          </span>
          <span className="font-sans text-[10.5px] font-normal leading-[1.3] text-[#40342C]/80 whitespace-nowrap min-[360px]:text-[12px] min-[390px]:text-[13px] sm:text-[14px] lg:text-[13px] xl:text-[15px]">
            {STUDIO_COPY.location}
          </span>
        </div>
      </div>

      {/* Acesso rápido secundário à localização (exclusivo mobile < 1024px) */}
      <a
        href="#como-chegar"
        onClick={(event) => {
          // A seção pode ainda não ter sido montada (montagem escalonada) e as seções no
          // caminho só ganham altura real ao aparecer: rola por aqui, que garante o destino.
          event.preventDefault();
          scrollToDeferredAnchor('como-chegar');
        }}
        data-testid="hero-mobile-directions-link"
        aria-label="Como chegar ao Studio 7 Barber"
        className="group relative z-10 inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-full border border-[#9A805D]/85 bg-transparent px-2.5 py-1 font-sans text-[11px] font-medium leading-none text-[#171715] whitespace-nowrap [-webkit-tap-highlight-color:transparent] transition-colors duration-200 hover:border-[#29211D] hover:bg-[#29211D]/5 active:bg-[#29211D]/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A805D] min-[360px]:min-h-[38px] min-[360px]:gap-1.5 min-[360px]:px-3 min-[360px]:text-[12px] min-[390px]:min-h-[40px] min-[390px]:px-3.5 min-[390px]:text-[12.5px] lg:hidden"
      >
        <MapPin
          aria-hidden="true"
          className="h-3.5 w-3.5 shrink-0 text-[#40342C]"
          strokeWidth={1.85}
        />
        <span>{STUDIO_COPY.mobileHero.directionsCta}</span>
        <ArrowRight
          aria-hidden="true"
          className="h-3 w-3 shrink-0 text-[#40342C] transition-transform duration-200 group-hover:translate-x-0.5"
          strokeWidth={1.85}
        />
      </a>
    </motion.header>
  );
}
