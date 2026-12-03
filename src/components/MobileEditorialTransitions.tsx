import { motion } from 'motion/react';
import { EDITORIAL_EASE } from '../utils/loadingSequence';

interface HeroMobileBaseProps {
  isRevealed: boolean;
  prefersReducedMotion: boolean;
}

/**
 * Base arquitetônica diagonal exclusiva do mobile (< 1024px).
 * Dá conclusão intencional ao recorte do retrato na Hero e prepara a transição
 * contínua para a faixa diagonal em Espresso (#29211D), sem linhas divisórias.
 */
export function HeroMobileBasePlane({
  isRevealed,
  prefersReducedMotion,
}: HeroMobileBaseProps) {
  const initialState = prefersReducedMotion
    ? { opacity: 1, y: 0 }
    : { opacity: 0, y: 12 };
  const targetState = isRevealed ? { opacity: 1, y: 0 } : initialState;

  return (
    <motion.div
      data-testid="hero-mobile-base-plane"
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[34px] sm:h-[42px] lg:hidden will-change-transform"
      initial={initialState}
      animate={targetState}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.65,
        delay: prefersReducedMotion ? 0 : 0.32,
        ease: EDITORIAL_EASE,
      }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
        className="block h-full w-full"
      >
        <polygon points="0,28 100,0 100,40 0,40" fill="var(--studio-espresso)" />
      </svg>
    </motion.div>
  );
}

/**
 * Transição diagonal contínua entre a Hero e a seção "Cuidado e atenção" (mobile).
 * Reduz o intervalo vazio e conecta a faixa espresso diretamente à composição editorial seguinte.
 */
export function MobileHeroTransitionBand(_props: HeroMobileBaseProps) {
  return (
    <div
      data-testid="mobile-hero-transition-band"
      aria-hidden="true"
      className="pointer-events-none relative z-10 -mt-px h-4 w-full bg-[var(--studio-espresso)] sm:h-5 lg:hidden"
    />
  );
}

interface MobileDiagonalSeamProps {
  fromSurface: 'cream' | 'espresso';
  toSurface: 'cream' | 'espresso';
  direction: 'up-right' | 'down-right';
  prefersReducedMotion?: boolean;
}

const SURFACE_COLOR = {
  cream: 'var(--studio-cream)',
  espresso: 'var(--studio-espresso)',
} as const;

/**
 * Transição diagonal contínua entre seções exclusivamente no mobile (< 1024px),
 * sem linhas divisórias nem bordas horizontais nas junções.
 */
export function MobileDiagonalSeam({
  fromSurface,
  toSurface,
  direction,
}: MobileDiagonalSeamProps) {
  const fromColor = SURFACE_COLOR[fromSurface];
  const toColor = SURFACE_COLOR[toSurface];

  const isUpRight = direction === 'up-right';
  const polygonPoints = isUpRight
    ? '100,2 100,32 0,32'
    : '0,4 100,30 100,32 0,32';

  return (
    <div
      data-testid={`mobile-diagonal-seam-${fromSurface}-to-${toSurface}`}
      aria-hidden="true"
      className="pointer-events-none relative z-10 -mt-px w-full overflow-hidden lg:hidden"
      style={{ backgroundColor: fromColor }}
    >
      <div className="h-7 w-full sm:h-9">
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 100 32"
          preserveAspectRatio="none"
          className="block h-full w-full"
        >
          <polygon points={polygonPoints} fill={toColor} />
        </svg>
      </div>
    </div>
  );
}
