import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { EDITORIAL_EASE, LOADING_TIMINGS_MS } from '../utils/loadingSequence';
import { BrandLogo } from './BrandLogo';

interface LoadingScreenProps {
  onExitStart: () => void;
  onComplete: () => void;
}

export function LoadingScreen({ onExitStart, onComplete }: LoadingScreenProps) {
  const [isExiting, setIsExiting] = useState(false);
  const completedRef = useRef(false);
  const exitStartedRef = useRef(false);

  useEffect(() => {
    const exitTimer = window.setTimeout(() => {
      if (!exitStartedRef.current) {
        exitStartedRef.current = true;
        setIsExiting(true);
        onExitStart();
      }
    }, LOADING_TIMINGS_MS.curtainExitStart);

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
      window.clearTimeout(exitTimer);
      window.clearTimeout(failsafeTimer);
    };
  }, [onComplete, onExitStart]);

  return (
    <motion.div
      data-testid="loading-screen"
      data-state={isExiting ? 'exiting' : 'assembling'}
      aria-label="Carregando Studio 7 Barber"
      aria-busy={!isExiting}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#EFE8DC] px-6 overflow-hidden will-change-transform ${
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
      <div className="w-[230px] sm:w-[275px] md:w-[310px]">
        <BrandLogo variant="animated" className="w-full" />
      </div>
    </motion.div>
  );
}
