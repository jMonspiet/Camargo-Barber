import { useState } from 'react';
import { motion } from 'motion/react';
import {
  EDITORIAL_EASE,
  SCROLL_REVEAL_PARAMS,
} from '../utils/loadingSequence';
import { useIsDesktop } from '../utils/useIsDesktop';
import { STUDIO_IMAGE_SIZES } from '../utils/studioConfig';
import { MobileDiagonalSeam } from './MobileEditorialTransitions';

interface ServiceEditorialSectionProps {
  id: string;
  testId: string;
  surface: 'cream' | 'espresso';
  photoPosition: 'left' | 'right';
  showHeroDiagonalContinuation?: boolean;
  showMobileBottomSeam?: boolean;
  label: string;
  headlineLead: string;
  headlineAccent: string;
  description: string;
  photoSrc: string;
  photoSrcSet?: string;
  photoAlt: string;
  photoWidth: number;
  photoHeight: number;
  objectPositionClass?: string;
  prefersReducedMotion: boolean;
}

export function ServiceEditorialSection({
  id,
  testId,
  surface,
  photoPosition,
  showHeroDiagonalContinuation = false,
  showMobileBottomSeam = showHeroDiagonalContinuation,
  label,
  headlineLead,
  headlineAccent,
  description,
  photoSrc,
  photoSrcSet,
  photoAlt,
  photoWidth,
  photoHeight,
  objectPositionClass = 'object-center',
  prefersReducedMotion,
}: ServiceEditorialSectionProps) {
  const [hasError, setHasError] = useState(false);
  const isDesktop = useIsDesktop();

  const isEspresso = surface === 'espresso';
  const isPhotoRight = photoPosition === 'right';

  const sectionBgClass = isEspresso
    ? 'bg-[var(--studio-espresso)] lg:bg-transparent text-[var(--studio-off-white)]'
    : 'bg-[var(--studio-cream)] lg:bg-transparent text-[var(--studio-ink)]';

  const labelClass = isEspresso
    ? 'text-[#C4A87E]'
    : 'text-[#40342C]/80';

  const headlineLeadClass = isEspresso
    ? 'text-[#F5EFE6]'
    : 'text-[#171715]';

  const headlineAccentClass = isEspresso
    ? 'text-[#EFE8DC]'
    : 'text-[#29211D]';

  const descriptionClass = isEspresso
    ? 'text-[#F5EFE6]/82'
    : 'text-[#40342C]';

  const photoFallbackBg = isEspresso ? 'bg-[#40342C]' : 'bg-[#DED4C5]';
  const elevateSurfaceClass = isEspresso
    ? 'studio7-photo-elevate--espresso'
    : 'studio7-photo-elevate--cream';

  const viewportConfig = { once: true, amount: 0.2 } as const;

  const photoInitial = prefersReducedMotion
    ? { opacity: 1, y: 0 }
    : { opacity: 0, y: SCROLL_REVEAL_PARAMS.photoOffsetY };

  const labelInitial = prefersReducedMotion
    ? { opacity: 1, y: 0 }
    : { opacity: 0, y: SCROLL_REVEAL_PARAMS.labelOffsetY };

  const headlineInitial = prefersReducedMotion
    ? { opacity: 1, y: 0 }
    : { opacity: 0, y: SCROLL_REVEAL_PARAMS.headlineOffsetY };

  const descriptionInitial = prefersReducedMotion
    ? { opacity: 1, y: 0 }
    : { opacity: 0, y: SCROLL_REVEAL_PARAMS.descriptionOffsetY };

  const photoColClass = isPhotoRight
    ? 'order-2 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:justify-self-end'
    : 'order-2 lg:col-start-1 lg:row-start-1 lg:row-span-2 lg:justify-self-start';

  const labelColClass = isPhotoRight
    ? 'order-1 lg:col-start-1 lg:row-start-1 lg:self-end'
    : 'order-1 lg:col-start-2 lg:row-start-1 lg:self-end';

  const copyColClass = isPhotoRight
    ? 'order-3 lg:col-start-1 lg:row-start-2 lg:self-start'
    : 'order-3 lg:col-start-2 lg:row-start-2 lg:self-start';

  // Seção 02 (Creme): garante que todo o bloco textual fique estritamente à esquerda da diagonal em todas as resoluções.
  // Seção 03 (Espresso): amplia o espaço esquerdo para sustentar a headline maior sem aproximar da fotografia.
  const gridTrackClass = isPhotoRight
    ? 'lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-x-10 xl:gap-x-16'
    : 'lg:grid-cols-[minmax(0,41%)_minmax(0,1fr)] lg:gap-x-10 xl:gap-x-14';

  const photoWidthClass = isPhotoRight
    ? 'max-w-[440px] xl:max-w-[485px]'
    : 'max-w-[430px] xl:max-w-[475px]';

  const copyWrapperWidthClass = isPhotoRight
    ? 'max-w-[580px] xl:max-w-[650px]'
    : 'max-w-[410px] xl:max-w-[465px]';

  const headlineScaleClass = isPhotoRight
    ? 'text-[clamp(2rem,8.5vw,2.75rem)] leading-[1.04] tracking-[-0.024em] lg:text-[clamp(2.75rem,4.75vw,4.95rem)] lg:leading-[1.01]'
    : 'text-[clamp(1.85rem,7.8vw,2.45rem)] leading-[1.05] tracking-[-0.02em] lg:text-[clamp(2.35rem,3.45vw,3.7rem)] lg:leading-[1.02]';

  const descriptionScaleClass = isPhotoRight
    ? 'mt-4 max-w-[45ch] text-[15.5px] leading-[1.64] sm:mt-6 sm:text-[17px] lg:mt-8 lg:text-[clamp(1.09375rem,1.34vw,1.28rem)] lg:leading-[1.68]'
    : 'mt-4 max-w-[41ch] text-[15.5px] leading-[1.64] sm:mt-6 sm:text-[16.5px] lg:mt-7 lg:text-[clamp(1.03125rem,1.2vw,1.15rem)] lg:leading-[1.68]';

  return (
    <section
      id={id}
      data-testid={testId}
      className={`relative w-full overflow-x-clip ${sectionBgClass}`}
    >
      {/* Continuidade diagonal espresso prolongada da Hero até a região central da Seção 02 (apenas mobile < 1024px) */}
      {showHeroDiagonalContinuation && (
        <div
          data-testid="mobile-service-care-espresso-continuation"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -mt-px z-0 h-[53%] overflow-hidden lg:hidden"
        >
          <svg
            width="100%"
            height="100%"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="block h-full w-full"
          >
            <polygon
              points="0,0 100,0 100,100 0,84"
              fill="var(--studio-espresso)"
            />
          </svg>
        </div>
      )}

      {/* Nuance sutil de profundidade no mobile quando em Espresso */}
      {isEspresso && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-55 lg:hidden"
          style={{
            background:
              'radial-gradient(circle at 74% 48%, #40342C 0%, transparent 58%)',
          }}
        />
      )}

      <div
        className={`relative z-20 mx-auto w-full max-w-[1380px] px-5 min-[360px]:px-6 sm:px-10 lg:px-14 lg:py-36 xl:px-16 xl:py-40 ${
          showHeroDiagonalContinuation
            ? 'pt-7 pb-6 sm:pt-9 sm:pb-9'
            : 'pt-4 pb-7 sm:pt-5 sm:pb-10'
        }`}
      >
        {/* Desktop: 50% esquerda / 50% direita com texto alinhado ao centro vertical da foto
            Mobile: 1. Fotografia -> 2. Headline -> 3. Descrição */}
        <div
          className={`grid grid-cols-1 gap-y-4 sm:gap-y-5 lg:grid-rows-[auto_auto] lg:items-center lg:gap-y-6 ${gridTrackClass}`}
        >
          {/* 1. Identificação discreta (somente desktop >= 1024px) */}
          {isDesktop && (
            <motion.div
              className={`${labelColClass}`}
              initial={labelInitial}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportConfig}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.75,
                delay: prefersReducedMotion
                  ? 0
                  : SCROLL_REVEAL_PARAMS.labelDelayS,
                ease: EDITORIAL_EASE,
              }}
            >
              <p
                className={`font-sans text-[clamp(0.8125rem,0.9vw,0.875rem)] font-medium tracking-[0.06em] ${labelClass}`}
              >
                {label}
              </p>
            </motion.div>
          )}

          {/* 2. Wrapper externo com overflow visível exclusivo para entrada no scroll */}
          <motion.figure
            className={`${photoColClass} w-full overflow-visible ${photoWidthClass}`}
            initial={photoInitial}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewportConfig}
            transition={{
              duration: prefersReducedMotion
                ? 0
                : SCROLL_REVEAL_PARAMS.durationS,
              delay: prefersReducedMotion
                ? 0
                : SCROLL_REVEAL_PARAMS.photoDelayS,
              ease: EDITORIAL_EASE,
            }}
          >
            {/* Wrapper interno exclusivo para cantos suavizados (14px) e elevação perceptível no hover */}
            <div
              data-testid={`${testId}-photo-frame`}
              className={`studio7-photo-elevate ${elevateSurfaceClass} relative aspect-[4/5] w-full ${photoFallbackBg}`}
            >
              {hasError ? (
                <div className="flex h-full w-full items-center justify-center p-8 text-center">
                  <span className="font-serif text-2xl font-medium italic opacity-80">
                    {headlineLead} {headlineAccent}
                  </span>
                </div>
              ) : (
                <img
                  src={photoSrc}
                  srcSet={photoSrcSet}
                  sizes={STUDIO_IMAGE_SIZES.servicePhoto}
                  alt={photoAlt}
                  width={photoWidth}
                  height={photoHeight}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setHasError(true)}
                  className={`h-full w-full object-cover ${objectPositionClass} select-none`}
                />
              )}
            </div>
          </motion.figure>

          {/* 3 & 4. Headline (Fraunces SemiBold + Italic) + Descrição (IBM Plex Sans Regular) */}
          <div className={`${copyColClass} ${copyWrapperWidthClass}`}>
            <motion.h2
              className={`font-serif font-semibold text-balance ${headlineScaleClass} ${headlineLeadClass}`}
              initial={headlineInitial}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportConfig}
              transition={{
                duration: prefersReducedMotion
                  ? 0
                  : SCROLL_REVEAL_PARAMS.durationS,
                delay: prefersReducedMotion
                  ? 0
                  : SCROLL_REVEAL_PARAMS.headlineDelayS,
                ease: EDITORIAL_EASE,
              }}
            >
              {headlineLead}{' '}
              <span className={`font-semibold italic ${headlineAccentClass}`}>
                {headlineAccent}
              </span>
            </motion.h2>

            <motion.p
              data-testid={`${testId}-description`}
              className={`font-sans font-normal ${descriptionScaleClass} ${descriptionClass}`}
              initial={descriptionInitial}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportConfig}
              transition={{
                duration: prefersReducedMotion
                  ? 0
                  : SCROLL_REVEAL_PARAMS.durationS,
                delay: prefersReducedMotion
                  ? 0
                  : SCROLL_REVEAL_PARAMS.descriptionDelayS,
                ease: EDITORIAL_EASE,
              }}
            >
              {description}
            </motion.p>
          </div>
        </div>
      </div>

      {/* Continuidade diagonal discreta para mobile (< 1024px) na transição Creme -> Espresso */}
      {showMobileBottomSeam && (
        <MobileDiagonalSeam
          fromSurface="cream"
          toSurface="espresso"
          direction="up-right"
          prefersReducedMotion={prefersReducedMotion}
        />
      )}
    </section>
  );
}
