import { useState } from 'react';
import { motion } from 'motion/react';
import {
  EDITORIAL_EASE,
  HERO_MOTION_PARAMS,
  HERO_REVEAL_TIMINGS_S,
} from '../utils/loadingSequence';
import {
  STUDIO_COPY,
  STUDIO_IMAGES,
  STUDIO_IMAGE_SIZES,
} from '../utils/studioConfig';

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
    <figure className="pointer-events-none flex w-full justify-end lg:absolute lg:bottom-0 lg:left-1/2 lg:w-auto lg:-translate-x-1/2 lg:justify-center">
      <motion.div
        data-testid="hero-portrait"
        className="relative flex translate-x-[22.5vw] justify-end will-change-transform origin-bottom min-[360px]:translate-x-[21vw] min-[390px]:translate-x-[19vw] sm:translate-x-[12.5vw] lg:translate-x-0 lg:justify-center"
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
          <div className="flex h-[clamp(440px,128vw,560px)] w-[340px] flex-col items-center justify-center bg-[#29211D] px-8 text-center sm:h-[600px] lg:h-[720px] lg:w-[480px]">
            <span className="font-serif text-3xl font-medium italic text-[#F5EFE6]">
              {STUDIO_COPY.personName}
            </span>
          </div>
        ) : (
          <img
            src={STUDIO_IMAGES.portrait.src}
            srcSet={STUDIO_IMAGES.portrait.srcSet}
            sizes={STUDIO_IMAGE_SIZES.portrait}
            alt={STUDIO_COPY.portraitAlt}
            width={1122}
            height={1402}
            decoding="async"
            fetchPriority="high"
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className="h-[clamp(440px,128vw,560px)] w-auto max-w-none object-contain object-bottom select-none sm:h-[600px] lg:h-[85svh] xl:h-[90svh]"
          />
        )}

        <motion.figcaption
          className="hidden lg:block absolute bottom-[88px] left-[53%] -translate-x-1/2 whitespace-nowrap font-serif text-[16px] font-medium italic tracking-[0.01em] text-[#F5EFE6]/90 min-[360px]:bottom-[98px] min-[360px]:text-[17px] sm:bottom-[108px] lg:bottom-7 lg:left-[54%] lg:text-[19px]"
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
