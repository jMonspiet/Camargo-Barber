import { useState } from 'react';
import { motion } from 'motion/react';
import { EDITORIAL_EASE, LOADING_TIMINGS_MS } from '../utils/loadingSequence';
import {
  STUDIO_COPY,
  STUDIO_IMAGES,
  STUDIO_IMAGE_SIZES,
} from '../utils/studioConfig';

interface BrandLogoProps {
  variant?: 'static' | 'animated';
  className?: string;
}

export function BrandLogo({
  variant = 'static',
  className = '',
}: BrandLogoProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center text-center select-none ${className}`}
        aria-label={STUDIO_COPY.logoAlt}
      >
        <span className="font-sans text-lg font-semibold tracking-[0.22em] text-[#171715]">
          STUDIO 7
        </span>
        <span className="mt-0.5 font-sans text-[11px] font-medium tracking-[0.36em] text-[#77736C]">
          BARBER
        </span>
      </div>
    );
  }

  if (variant === 'static') {
    return (
      <div className={`relative aspect-[1448/1086] select-none ${className}`}>
        <img
          src={STUDIO_IMAGES.logo.src}
          srcSet={STUDIO_IMAGES.logo.srcSet}
          sizes={STUDIO_IMAGE_SIZES.logo}
          alt={STUDIO_COPY.logoAlt}
          width={1448}
          height={1086}
          decoding="async"
          fetchPriority="high"
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="h-full w-full object-contain pointer-events-none"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative aspect-[1448/1086] select-none ${className}`}
      role="img"
      aria-label={STUDIO_COPY.logoAlt}
    >
      {/* Etapa A — Símbolo superior (0% a 67.1% da altura original) */}
      <motion.div
        className="absolute inset-0 will-change-transform"
        style={{
          clipPath: 'inset(0% 0% 32.9% 0%)',
          transformOrigin: '50% 42%',
        }}
        initial={{ opacity: 0, scale: 0.65 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{
          duration: LOADING_TIMINGS_MS.symbolDuration / 1000,
          delay: LOADING_TIMINGS_MS.initialDelay / 1000,
          ease: EDITORIAL_EASE,
        }}
      >
        <img
          src={STUDIO_IMAGES.logo.src}
          srcSet={STUDIO_IMAGES.logo.srcSet}
          sizes={STUDIO_IMAGE_SIZES.logo}
          alt=""
          aria-hidden="true"
          width={1448}
          height={1086}
          decoding="async"
          fetchPriority="high"
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="h-full w-full object-contain pointer-events-none"
        />
      </motion.div>

      {/* Etapa B — STUDIO 7 (67.1% a 80.8% da altura original) */}
      <motion.div
        className="absolute inset-0 will-change-transform"
        style={{
          clipPath: 'inset(67.1% 0% 19.2% 0%)',
        }}
        initial={{ opacity: 0, y: 35 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: LOADING_TIMINGS_MS.studio7Duration / 1000,
          delay: LOADING_TIMINGS_MS.studio7Start / 1000,
          ease: EDITORIAL_EASE,
        }}
      >
        <img
          src={STUDIO_IMAGES.logo.src}
          srcSet={STUDIO_IMAGES.logo.srcSet}
          sizes={STUDIO_IMAGE_SIZES.logo}
          alt=""
          aria-hidden="true"
          width={1448}
          height={1086}
          decoding="async"
          fetchPriority="high"
          referrerPolicy="no-referrer"
          className="h-full w-full object-contain pointer-events-none"
        />
      </motion.div>

      {/* Etapa C — BARBER (80.8% a 100% da altura original) */}
      <motion.div
        className="absolute inset-0 will-change-transform"
        style={{
          clipPath: 'inset(80.8% 0% 0% 0%)',
        }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: LOADING_TIMINGS_MS.barberDuration / 1000,
          delay: LOADING_TIMINGS_MS.barberStart / 1000,
          ease: EDITORIAL_EASE,
        }}
      >
        <img
          src={STUDIO_IMAGES.logo.src}
          srcSet={STUDIO_IMAGES.logo.srcSet}
          sizes={STUDIO_IMAGE_SIZES.logo}
          alt=""
          aria-hidden="true"
          width={1448}
          height={1086}
          decoding="async"
          fetchPriority="high"
          referrerPolicy="no-referrer"
          className="h-full w-full object-contain pointer-events-none"
        />
      </motion.div>
    </div>
  );
}
