import { motion } from 'motion/react';
import { EDITORIAL_EASE } from '../utils/loadingSequence';
import { useServicesViewport } from '../utils/useServicesViewport';
import { BookingEditorialLink } from './HeroButtons';
import { ServicesHeader } from './ServicesHeader';
import { ServicesRingCarousel } from './ServicesRingCarousel';

interface ServicesPricingSectionProps {
  prefersReducedMotion: boolean;
}

export function ServicesPricingSection({
  prefersReducedMotion,
}: ServicesPricingSectionProps) {
  const viewportProfile = useServicesViewport();

  return (
    <section
      id="servicos-e-precos"
      data-testid="services-pricing-section"
      data-viewport-profile={viewportProfile}
      aria-label="Serviços e preços do Studio 7 Barber"
      className="relative isolate w-full overflow-x-clip bg-[var(--studio-espresso)] text-[var(--studio-off-white)]"
    >
      {/* Desktop (>= 1024px): divisor geométrico sólido conectando a borda da Hero (72% Creme / 28% Espresso) ao fundo Espresso sólido */}
      <div
        data-testid="services-desktop-top-divider"
        aria-hidden="true"
        className="pointer-events-none relative hidden h-14 w-full overflow-hidden bg-[var(--studio-cream)] lg:block xl:h-16"
      >
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="block h-full w-full"
        >
          <polygon
            points="-1,101 72,-1 101,-1 101,101"
            fill="var(--studio-espresso)"
          />
        </svg>
      </div>

      <div className="relative mx-auto w-full max-w-[1240px] pt-12 pb-14 sm:pt-16 sm:pb-16 lg:pt-10 lg:pb-12">
        {/* Profundidade sutil atrás do anel, a mesma linguagem das outras superfícies Espresso */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 opacity-60"
          style={{
            background:
              'radial-gradient(ellipse 60% 45% at 50% 62%, #40342C 0%, transparent 70%)',
          }}
        />

        <div className="px-5 min-[400px]:px-6 sm:px-8">
          <ServicesHeader
            prefersReducedMotion={prefersReducedMotion}
            viewportProfile={viewportProfile}
          />
        </div>

        <motion.div
          className="mt-6 sm:mt-8"
          initial={
            prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 1.1,
            delay: prefersReducedMotion ? 0 : 0.15,
            ease: EDITORIAL_EASE,
          }}
        >
          <ServicesRingCarousel prefersReducedMotion={prefersReducedMotion} />
        </motion.div>

        <div className="mt-8 flex flex-col items-center gap-1 px-5 text-center">
          <p className="font-serif text-[17px] italic text-[#F5EFE6]/70 sm:text-[18px]">
            Já escolheu o seu?
          </p>
          <BookingEditorialLink tone="on-espresso" label="Vem marcar seu horário" />
        </div>
      </div>

      {/* Limite inferior exato da seção (Mobile/Tablet < 1024px): polígono Espresso sobre base Creme */}
      <div
        data-testid="services-mobile-bottom-divider"
        aria-hidden="true"
        className="pointer-events-none relative z-10 -mt-px h-7 w-full overflow-hidden bg-[linear-gradient(to_bottom,var(--studio-espresso)_0,var(--studio-espresso)_2px,var(--studio-cream)_2px)] sm:h-9 lg:hidden"
      >
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 100 32"
          preserveAspectRatio="none"
          className="block h-full w-full"
        >
          <polygon
            points="-1,-1 101,-1 101,28 -1,4"
            fill="var(--studio-espresso)"
          />
        </svg>
      </div>

      {/* Limite inferior exato da seção (Desktop >= 1024px): polígono Espresso sobre base Creme */}
      <div
        data-testid="services-desktop-bottom-divider"
        aria-hidden="true"
        className="pointer-events-none relative -mt-px hidden h-20 w-full overflow-hidden bg-[linear-gradient(to_bottom,var(--studio-espresso)_0,var(--studio-espresso)_2px,var(--studio-cream)_2px)] lg:block xl:h-24"
      >
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="block h-full w-full"
        >
          <polygon
            points="-1,-1 101,-1 101,98 -1,0"
            fill="var(--studio-espresso)"
          />
        </svg>
      </div>
    </section>
  );
}
