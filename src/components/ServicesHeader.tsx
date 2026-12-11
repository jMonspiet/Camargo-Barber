import { motion } from 'motion/react';
import { EDITORIAL_EASE, SCROLL_REVEAL_PARAMS } from '../utils/loadingSequence';
import {
  SERVICES_SECTION_COPY,
  type ServicesViewportProfile,
} from '../utils/servicesCatalog';

const HEADER_CONTAINER_CLASS: Record<ServicesViewportProfile, string> = {
  mobile: 'max-w-[540px] text-left',
  tabletPortrait: 'mx-auto max-w-[540px] text-center',
  tabletLandscape: 'mx-auto max-w-[660px] text-center',
  laptop: 'mx-auto max-w-[700px] text-center',
  desktopWide: 'mx-auto max-w-[740px] text-center',
};

const HEADER_DESCRIPTION_CLASS: Record<ServicesViewportProfile, string> = {
  mobile: 'mt-2.5 max-w-[40ch] text-[15px] leading-[1.58]',
  tabletPortrait: 'mx-auto mt-3 max-w-[42ch] text-[15.5px] leading-[1.6]',
  tabletLandscape: 'mx-auto mt-2.5 max-w-[44ch] text-[15.5px] leading-[1.6]',
  laptop: 'mx-auto mt-3 max-w-[46ch] text-[16.5px] leading-[1.62]',
  desktopWide: 'mx-auto mt-3 max-w-[48ch] text-[17.5px] leading-[1.64]',
};

interface ServicesHeaderProps {
  prefersReducedMotion: boolean;
  viewportProfile: ServicesViewportProfile;
}

export function ServicesHeader({
  prefersReducedMotion,
  viewportProfile,
}: ServicesHeaderProps) {
  const viewportConfig = { once: true, amount: 0.2 } as const;

  const reveal = (offsetY: number) =>
    prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: offsetY };

  return (
    <div className={HEADER_CONTAINER_CLASS[viewportProfile]}>
      <motion.p
        className="font-sans text-[11px] font-medium tracking-[0.08em] text-[#C4A87E] sm:text-[12px] lg:text-[13px] lg:tracking-[0.07em]"
        initial={reveal(SCROLL_REVEAL_PARAMS.labelOffsetY)}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={viewportConfig}
        transition={{
          duration: prefersReducedMotion ? 0 : 0.75,
          delay: prefersReducedMotion ? 0 : SCROLL_REVEAL_PARAMS.labelDelayS,
          ease: EDITORIAL_EASE,
        }}
      >
        {SERVICES_SECTION_COPY.label}
      </motion.p>

      <motion.h2
        className="mt-2 font-serif text-[clamp(1.85rem,7.6vw,2.45rem)] font-semibold leading-[1.04] tracking-[-0.02em] text-[#F5EFE6] text-balance sm:text-[2.45rem] lg:mt-2.5 lg:text-[2.65rem] lg:leading-[1.02] xl:text-[3.05rem]"
        initial={reveal(SCROLL_REVEAL_PARAMS.headlineOffsetY)}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={viewportConfig}
        transition={{
          duration: prefersReducedMotion ? 0 : SCROLL_REVEAL_PARAMS.durationS,
          delay: prefersReducedMotion ? 0 : SCROLL_REVEAL_PARAMS.headlineDelayS,
          ease: EDITORIAL_EASE,
        }}
      >
        {SERVICES_SECTION_COPY.headlineLead}{' '}
        <span className="font-semibold italic text-[#EFE8DC]">
          {SERVICES_SECTION_COPY.headlineAccent}
        </span>
      </motion.h2>

      <motion.p
        className={`font-sans font-normal text-[#F5EFE6]/82 ${HEADER_DESCRIPTION_CLASS[viewportProfile]}`}
        initial={reveal(SCROLL_REVEAL_PARAMS.descriptionOffsetY)}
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
        {SERVICES_SECTION_COPY.description}
      </motion.p>
    </div>
  );
}
