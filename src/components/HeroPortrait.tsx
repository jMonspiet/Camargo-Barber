import { useState } from 'react';
import { motion } from 'motion/react';
import {
  EDITORIAL_EASE,
  HERO_MOTION_PARAMS,
  HERO_REVEAL_TIMINGS_S,
} from '../utils/loadingSequence';
import { STUDIO_ASSETS, STUDIO_COPY } from '../utils/studioConfig';

interface HeroPortraitProps {
  isRevealed: boolean;
  prefersReducedMotion: boolean;
}

export function HeroPortrait({
  isRevealed,
  prefersReducedMotion,
}: HeroPortraitProps) {
  const [hasError, setHasError] = useState(false);

  const portraitInitial = prefersReducedMotion
    ? { opacity: 1, y: 0, scale: 1 }
    : {
        opacity: 0,
        y: HERO_MOTION_PARAMS.portraitOffsetY,
        scale: HERO_MOTION_PARAMS.portraitInitialScale,
      };

  const portraitTarget = isRevealed
    ? { opacity: 1, y: 0, scale: 1 }
    : portraitInitial;

  const captionInitial = prefersReducedMotion ? { opacity: 1 } : { opacity: 0 };
  const captionTarget = isRevealed ? { opacity: 1 } : captionInitial;

  return (
    <figure className="relative z-10 flex w-full justify-center pointer-events-none lg:absolute lg:bottom-0 lg:left-1/2 lg:w-auto lg:-translate-x-1/2">
      <motion.div
        data-testid="hero-portrait"
        className="relative flex justify-center will-change-transform origin-bottom"
        initial={portraitInitial}
        animate={portraitTarget}
        transition={{
          duration: prefersReducedMotion
            ? 0
            : HERO_REVEAL_TIMINGS_S.portraitDuration,
          delay: prefersReducedMotion
            ? 0
            : HERO_REVEAL_TIMINGS_S.portraitDelay,
          ease: EDITORIAL_EASE,
        }}
      >
        {hasError ? (
          <div className="flex h-[460px] w-[340px] flex-col items-center justify-center bg-[#29211D] px-8 text-center lg:h-[720px] lg:w-[480px]">
            <span className="font-serif text-3xl font-medium italic text-[#F5EFE6]">
              {STUDIO_COPY.personName}
            </span>
          </div>
        ) : (
          <img
            src={STUDIO_ASSETS.portraitTransparent}
            alt={STUDIO_COPY.portraitAlt}
            width={1122}
            height={1402}
            decoding="async"
            fetchPriority="high"
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className="h-[460px] w-auto max-w-none object-contain object-bottom select-none sm:h-[540px] lg:h-[85svh] xl:h-[90svh]"
          />
        )}

        <motion.figcaption
          className="absolute bottom-5 left-[54%] -translate-x-1/2 whitespace-nowrap font-serif text-[17px] font-medium italic tracking-[0.01em] text-[#F5EFE6]/88 lg:bottom-7 lg:text-[19px]"
          style={{ textShadow: '0 1px 10px rgba(23, 23, 21, 0.5)' }}
          initial={captionInitial}
          animate={captionTarget}
          transition={{
            duration: prefersReducedMotion
              ? 0
              : HERO_REVEAL_TIMINGS_S.logoDuration,
            delay: prefersReducedMotion
              ? 0
              : HERO_REVEAL_TIMINGS_S.logoDelay,
            ease: EDITORIAL_EASE,
          }}
        >
          {STUDIO_COPY.personName}
        </motion.figcaption>
      </motion.div>
    </figure>
  );
}
