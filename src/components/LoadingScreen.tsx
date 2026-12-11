import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { EDITORIAL_EASE, LOADING_TIMINGS_MS } from '../utils/loadingSequence';
import {
  STUDIO_IMAGES,
  STUDIO_IMAGE_SIZES,
  type ResponsiveImage,
} from '../utils/studioConfig';
import { BrandLogo } from './BrandLogo';

interface LoadingScreenProps {
  onExitStart: () => void;
  onComplete: () => void;
}

/** Espera a mesma versão da imagem que a página vai usar (mesmo srcset/sizes), sem baixar outra. */
function waitForImageReady(image: ResponsiveImage, sizes: string): Promise<void> {
  if (typeof Image === 'undefined') {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.sizes = sizes;
    img.srcset = image.srcSet;
    img.src = image.src;

    if (img.complete) {
      if (typeof img.decode === 'function') {
        img.decode().then(resolve, resolve);
      } else {
        resolve();
      }
      return;
    }

    const done = () => resolve();
    img.addEventListener('load', done, { once: true });
    img.addEventListener('error', done, { once: true });
  });
}

export function LoadingScreen({ onExitStart, onComplete }: LoadingScreenProps) {
  const [isExiting, setIsExiting] = useState(false);
  const completedRef = useRef(false);
  const exitStartedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    let dwellDone = false;
    let assetsDone = false;

    const triggerExit = () => {
      if (cancelled || exitStartedRef.current) return;
      exitStartedRef.current = true;
      setIsExiting(true);
      onExitStart();
    };

    const maybeExit = () => {
      if (dwellDone && assetsDone) {
        triggerExit();
      }
    };

    const exitTimer = window.setTimeout(() => {
      dwellDone = true;
      maybeExit();
    }, LOADING_TIMINGS_MS.curtainExitStart);

    const assetsReadyTimer = window.setTimeout(() => {
      assetsDone = true;
      maybeExit();
    }, LOADING_TIMINGS_MS.failsafeUnmount - 300);

    const fontsReady =
      typeof document !== 'undefined' && document.fonts?.ready
        ? document.fonts.ready.catch(() => undefined)
        : Promise.resolve();

    Promise.all([
      fontsReady,
      waitForImageReady(STUDIO_IMAGES.logo, STUDIO_IMAGE_SIZES.logo),
      waitForImageReady(STUDIO_IMAGES.portrait, STUDIO_IMAGE_SIZES.portrait),
    ]).then(() => {
      assetsDone = true;
      maybeExit();
    });

    const failsafeTimer = window.setTimeout(() => {
      if (!exitStartedRef.current) {
        exitStartedRef.current = true;
        onExitStart();
      }
      if (!completedRef.current) {
        completedRef.current = true;
        onComplete();
      }
    }, LOADING_TIMINGS_MS.failsafeUnmount);

    return () => {
      cancelled = true;
      window.clearTimeout(exitTimer);
      window.clearTimeout(assetsReadyTimer);
      window.clearTimeout(failsafeTimer);
    };
  }, [onComplete, onExitStart]);

  return (
    <motion.div
      data-testid="loading-screen"
      data-state={isExiting ? 'exiting' : 'assembling'}
      aria-label="Carregando Studio 7 Barber"
      aria-busy={!isExiting}
      className={`fixed inset-0 z-50 flex h-[100dvh] min-h-[100svh] w-full items-center justify-center bg-[var(--studio-cream)] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pl-[max(1.5rem,env(safe-area-inset-left))] pr-[max(1.5rem,env(safe-area-inset-right))] overflow-hidden will-change-transform ${
        isExiting ? 'pointer-events-none' : ''
      }`}
      initial={{ y: '0%' }}
      animate={isExiting ? { y: '-100%' } : { y: '0%' }}
      transition={{
        duration: LOADING_TIMINGS_MS.curtainExitDuration / 1000,
        ease: EDITORIAL_EASE,
      }}
      onAnimationComplete={() => {
        if (isExiting && !completedRef.current) {
          completedRef.current = true;
          onComplete();
        }
      }}
    >
      <div className="w-[260px] sm:w-[295px] md:w-[315px]">
        <BrandLogo variant="animated" className="w-full" />
      </div>
    </motion.div>
  );
}
