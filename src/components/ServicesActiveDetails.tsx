import { motion } from 'motion/react';
import { EDITORIAL_EASE } from '../utils/loadingSequence';
import {
  SERVICES_SECTION_COPY,
  splitServicePrice,
  type ServicesViewportProfile,
  type StudioService,
} from '../utils/servicesCatalog';

interface ServicesActiveDetailsProps {
  service: StudioService;
  prefersReducedMotion: boolean;
  viewportProfile: ServicesViewportProfile;
}

const PRICE_TEXT_CLASS: Record<ServicesViewportProfile, string> = {
  mobile: 'text-[2.15rem] leading-[0.96]',
  tabletPortrait: 'text-[2.65rem] leading-[0.96]',
  tabletLandscape: 'text-[3.1rem] leading-[0.96]',
  laptop: 'text-[3.7rem] leading-[0.95]',
  desktopWide: 'text-[4.35rem] leading-[0.95]',
};

const CURRENCY_TEXT_CLASS: Record<ServicesViewportProfile, string> = {
  mobile: 'text-[14px]',
  tabletPortrait: 'text-[15px]',
  tabletLandscape: 'text-[16px]',
  laptop: 'text-[18px]',
  desktopWide: 'text-[20px]',
};

const DURATION_VALUE_CLASS: Record<ServicesViewportProfile, string> = {
  mobile: 'text-[15.5px]',
  tabletPortrait: 'text-[17px]',
  tabletLandscape: 'text-[18px]',
  laptop: 'text-[19px]',
  desktopWide: 'text-[21px]',
};

export function ServicesActiveDetails({
  service,
  prefersReducedMotion,
  viewportProfile,
}: ServicesActiveDetailsProps) {
  const { currency, amount } = splitServicePrice(service.price);
  const transitionDuration = prefersReducedMotion ? 0 : 0.12;
  const isStackedCompact =
    viewportProfile === 'mobile' || viewportProfile === 'tabletPortrait';

  const containerClass =
    viewportProfile === 'mobile'
      ? 'flex min-h-[60px] w-full flex-col items-center justify-center text-left'
      : viewportProfile === 'tabletPortrait'
        ? 'flex min-h-[72px] w-full flex-col items-center justify-center text-left'
        : 'flex min-h-[196px] flex-col items-start justify-center text-left';

  const innerRowClass =
    viewportProfile === 'mobile'
      ? 'flex w-full max-w-[360px] items-center justify-center gap-6 will-change-[opacity]'
      : viewportProfile === 'tabletPortrait'
        ? 'flex w-full max-w-[460px] items-center justify-center gap-8 will-change-[opacity]'
        : 'w-full will-change-[opacity]';

  return (
    <div
      data-testid="services-active-details"
      data-service-id={service.id}
      data-viewport-profile={viewportProfile}
      className={containerClass}
    >
      <motion.div
        key={service.id}
        initial={{ opacity: prefersReducedMotion ? 1 : 0.72 }}
        animate={{ opacity: 1 }}
        transition={{ duration: transitionDuration, ease: EDITORIAL_EASE }}
        className={innerRowClass}
      >
        <div className="text-left">
          <p
            data-testid="services-active-price"
            className="flex items-baseline gap-1 font-serif font-semibold leading-none tracking-[-0.03em] text-[#F5EFE6] tabular-nums sm:gap-1.5"
          >
            {currency && (
              <span
                className={`font-sans font-medium tracking-[0.02em] text-[#C4A87E] ${CURRENCY_TEXT_CLASS[viewportProfile]}`}
              >
                {currency}
              </span>
            )}
            <span className={PRICE_TEXT_CLASS[viewportProfile]}>{amount}</span>
          </p>
        </div>

        <span
          aria-hidden="true"
          className={
            isStackedCompact
              ? 'block h-10 w-px shrink-0 bg-[#9A805D]/45 sm:h-11'
              : 'my-3 block h-px w-9 bg-[#9A805D]/50 sm:my-4 sm:w-12 lg:my-5 lg:w-14 xl:my-6 xl:w-16'
          }
        />

        <div className="text-left">
          <p className="font-sans text-[10px] font-medium uppercase tracking-[0.1em] text-[#C4A87E]/90 sm:text-[11px] sm:tracking-[0.13em] lg:text-[12px]">
            {SERVICES_SECTION_COPY.durationLabel}
          </p>
          <p
            data-testid="services-active-duration"
            className={`mt-1 font-sans font-medium leading-[1.3] text-[#F5EFE6]/90 tabular-nums lg:mt-1.5 ${DURATION_VALUE_CLASS[viewportProfile]}`}
          >
            {service.duration}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
