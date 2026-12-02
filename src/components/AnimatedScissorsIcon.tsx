import { useEffect, useRef } from 'react';
import { useAnimate, type AnimationPlaybackControls } from 'motion/react';
import { EDITORIAL_EASE } from '../utils/loadingSequence';

export type ScissorsAnimationMode = 'idle' | 'hover' | 'snip';

interface AnimatedScissorsIconProps {
  mode: ScissorsAnimationMode;
  snipKey: number;
  prefersReducedMotion: boolean;
  size?: number;
  className?: string;
}

const BLADE_OPEN_DEG = 13; // ~26° abertura total entre as lâminas (referência 20–30°)

/**
 * Ícone SVG de tesoura baseado na geometria do Lucide `scissors`,
 * com as duas lâminas articuladas independentemente no pivô (12, 12)
 * enquanto os cabos permanecem visualmente estáveis.
 */
export function AnimatedScissorsIcon({
  mode,
  snipKey,
  prefersReducedMotion,
  size = 38,
  className = '',
}: AnimatedScissorsIconProps) {
  const [scope, animate] = useAnimate();
  const controlsRef = useRef<AnimationPlaybackControls[]>([]);

  useEffect(() => {
    controlsRef.current.forEach((control) => control.stop());
    controlsRef.current = [];

    const upperSelector = '[data-testid="scissors-blade-upper"]';
    const lowerSelector = '[data-testid="scissors-blade-lower"]';

    if (prefersReducedMotion || mode === 'idle') {
      const dur = prefersReducedMotion ? 0 : 0.2;
      controlsRef.current = [
        animate(upperSelector, { rotate: 0 }, { duration: dur, ease: EDITORIAL_EASE }),
        animate(lowerSelector, { rotate: 0 }, { duration: dur, ease: EDITORIAL_EASE }),
      ];
      return;
    }

    if (mode === 'hover') {
      controlsRef.current = [
        animate(
          upperSelector,
          { rotate: [0, -BLADE_OPEN_DEG, 0] },
          {
            duration: 0.44,
            times: [0, 0.5, 1],
            ease: EDITORIAL_EASE,
            repeat: Infinity,
            repeatDelay: 0.08,
          },
        ),
        animate(
          lowerSelector,
          { rotate: [0, BLADE_OPEN_DEG, 0] },
          {
            duration: 0.44,
            times: [0, 0.5, 1],
            ease: EDITORIAL_EASE,
            repeat: Infinity,
            repeatDelay: 0.08,
          },
        ),
      ];
      return;
    }

    if (mode === 'snip') {
      controlsRef.current = [
        animate(
          upperSelector,
          { rotate: [0, -BLADE_OPEN_DEG, 0] },
          {
            duration: 0.44,
            times: [0, 0.5, 1],
            ease: EDITORIAL_EASE,
          },
        ),
        animate(
          lowerSelector,
          { rotate: [0, BLADE_OPEN_DEG, 0] },
          {
            duration: 0.44,
            times: [0, 0.5, 1],
            ease: EDITORIAL_EASE,
          },
        ),
      ];
    }

    return () => {
      controlsRef.current.forEach((control) => control.stop());
      controlsRef.current = [];
    };
  }, [animate, mode, prefersReducedMotion, snipKey]);

  return (
    <svg
      ref={scope}
      data-testid="hero-mobile-scissors-icon"
      data-scissors-mode={prefersReducedMotion ? 'reduced' : mode}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {/* Cabos visualmente estáveis */}
      <g data-testid="scissors-handles">
        <circle cx="6" cy="6" r="3" />
        <path d="M8.12 8.12 12 12" />
        <circle cx="6" cy="18" r="3" />
        <path d="M8.12 15.88 12 12" />
      </g>

      {/* Lâmina superior articulada no pivô (12, 12) */}
      <g
        data-testid="scissors-blade-upper"
        style={{ transformBox: 'view-box', transformOrigin: '12px 12px' }}
      >
        <path d="M12 12 20 4" />
      </g>

      {/* Lâmina inferior articulada no pivô (12, 12) */}
      <g
        data-testid="scissors-blade-lower"
        style={{ transformBox: 'view-box', transformOrigin: '12px 12px' }}
      >
        <path d="M14.2 14.2 20 20" />
      </g>
    </svg>
  );
}
