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
      className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[40px] sm:h-[48px] lg:hidden will-change-transform"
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
        <polygon points="0,30 100,0 100,40 0,40" fill="#29211D" />
      </svg>
    </motion.div>
  );
}

/**
 * Faixa diagonal limpa entre a Hero e a seção "Cuidado e atenção" (mobile).
 * Preserva integralmente a superfície Espresso, altura, formato e inclinação
 * sem textos nem linhas decorativas.
 */
export function MobileHeroTransitionBand(_props: HeroMobileBaseProps) {
  return (
    <div
      data-testid="mobile-hero-transition-band"
      aria-hidden="true"
      className="pointer-events-none relative z-20 -mt-px w-full overflow-hidden bg-[#29211D] lg:hidden"
    >
      <div className="h-[36px] w-full bg-[#29211D] sm:h-[38px]" />

      {/* Corte diagonal descendente que abre espaço à esquerda para "CUIDADO E ATENÇÃO" */}
      <div className="h-6 w-full bg-[#29211D] sm:h-7">
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 100 28"
          preserveAspectRatio="none"
          className="block h-full w-full"
        >
          <polygon points="0,4 100,26 100,28 0,28" fill="#EFE8DC" />
        </svg>
      </div>
    </div>
  );
}

interface MobileDiagonalSeamProps {
  fromSurface: 'cream' | 'espresso';
  toSurface: 'cream' | 'espresso';
  direction: 'up-right' | 'down-right';
  prefersReducedMotion?: boolean;
}

const SURFACE_HEX = {
  cream: '#EFE8DC',
  espresso: '#29211D',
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
  const fromHex = SURFACE_HEX[fromSurface];
  const toHex = SURFACE_HEX[toSurface];

  const isUpRight = direction === 'up-right';
  const polygonPoints = isUpRight
    ? '100,2 100,32 0,32'
    : '0,4 100,30 100,32 0,32';

  return (
    <div
      data-testid={`mobile-diagonal-seam-${fromSurface}-to-${toSurface}`}
      aria-hidden="true"
      className="pointer-events-none relative z-10 -mt-px w-full overflow-hidden lg:hidden"
      style={{ backgroundColor: fromHex }}
    >
      <div className="h-7 w-full sm:h-9">
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 100 32"
          preserveAspectRatio="none"
          className="block h-full w-full"
        >
          <polygon points={polygonPoints} fill={toHex} />
        </svg>
      </div>
    </div>
  );
}
