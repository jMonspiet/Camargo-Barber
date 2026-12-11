import type { MouseEvent } from 'react';
import { CalendarDays, Instagram } from 'lucide-react';
import {
  SITE_ROUTES,
  formatCopyrightNotice,
  type SiteRoute,
} from '../utils/siteRoutes';
import { EXTERNAL_LINK_ATTRS, STUDIO_LINKS } from '../utils/studioConfig';
import { BrandLogo } from './BrandLogo';

interface FooterSectionProps {
  onNavigate: (route: SiteRoute) => void;
  currentRoute?: SiteRoute;
}

function isPlainLeftClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return (
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

export function FooterSection({
  onNavigate,
  currentRoute = SITE_ROUTES.home,
}: FooterSectionProps) {
  const copyrightText = formatCopyrightNotice();

  const handleInternalNavigation =
    (route: SiteRoute) => (event: MouseEvent<HTMLAnchorElement>) => {
      if (!isPlainLeftClick(event)) {
        return;
      }
      event.preventDefault();
      onNavigate(route);
    };

  return (
    <footer
      id="rodape-studio7"
      data-testid="site-footer"
      aria-label="Rodapé institucional do Studio 7 Barber"
      className="studio7-deferred-section relative w-full bg-[var(--studio-espresso)] text-[var(--studio-off-white)]"
    >
      <div className="mx-auto w-full max-w-[1140px] px-5 pt-2 pb-[max(2.5rem,env(safe-area-inset-bottom))] min-[360px]:px-6 sm:px-10 md:pt-4 md:pb-11 lg:px-12">
        <div className="border-t border-[#9A805D]/18 pt-9 md:pt-11">
          {/* Área superior — Logo original e localização à esquerda; Instagram e agendamento à direita */}
          <div className="flex flex-col gap-7 md:flex-row md:items-center md:justify-between md:gap-10">
            {/* Identidade oficial (logo original reutilizada) + localização discreta */}
            <div
              data-testid="footer-identity"
              className="flex flex-col items-start gap-2.5 sm:flex-row sm:items-center sm:gap-5"
            >
              <BrandLogo
                variant="static"
                className="w-[74px] shrink-0 sm:w-[82px] md:w-[88px] [&_img]:[filter:brightness(0)_invert(0.95)_sepia(0.1)_saturate(0.75)] [&_span]:text-[#F5EFE6]"
              />

              <span
                aria-hidden="true"
                className="hidden h-8 w-px shrink-0 bg-[#9A805D]/30 sm:block"
              />

              <p className="font-sans text-[13.5px] font-normal leading-[1.5] tracking-[0.01em] text-[#F5EFE6]/72 sm:text-[14px]">
                Dom Pedrito — RS
              </p>
            </div>

            {/* Direcionamentos principais */}
            <nav
              aria-label="Canais oficiais do Studio 7 Barber"
              className="flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-5 md:gap-6"
            >
              <a
                href={STUDIO_LINKS.instagram}
                data-testid="footer-instagram-link"
                aria-label="Instagram oficial do Studio 7 Barber (abre em nova aba)"
                {...EXTERNAL_LINK_ATTRS}
                className="group inline-flex min-h-[44px] items-center gap-2.5 font-serif text-[15px] font-medium tracking-[-0.01em] text-[#F5EFE6]/90 whitespace-nowrap transition-colors duration-200 hover:text-[#F5EFE6] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A805D]"
              >
                <Instagram
                  aria-hidden="true"
                  strokeWidth={1.6}
                  className="h-[17px] w-[17px] shrink-0 text-[#C4A87E] transition-colors duration-200 group-hover:text-[#F5EFE6]"
                />
                <span className="border-b border-transparent transition-colors duration-200 group-hover:border-[#C4A87E]/55">
                  Instagram
                </span>
              </a>

              <span
                aria-hidden="true"
                className="hidden h-4 w-px shrink-0 bg-[#9A805D]/25 sm:block"
              />

              <a
                href={STUDIO_LINKS.booking}
                data-testid="footer-booking-link"
                aria-label="Agendar horário no Studio 7 Barber (abre em nova aba)"
                {...EXTERNAL_LINK_ATTRS}
                className="group inline-flex min-h-[44px] items-center gap-2.5 font-serif text-[15px] font-medium tracking-[-0.01em] text-[#F5EFE6]/90 whitespace-nowrap transition-colors duration-200 hover:text-[#F5EFE6] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A805D]"
              >
                <CalendarDays
                  aria-hidden="true"
                  strokeWidth={1.6}
                  className="h-[17px] w-[17px] shrink-0 text-[#C4A87E] transition-colors duration-200 group-hover:text-[#F5EFE6]"
                />
                <span className="border-b border-transparent transition-colors duration-200 group-hover:border-[#C4A87E]/55">
                  Agendar horário
                </span>
              </a>
            </nav>
          </div>

          {/* Divisão inferior sutil e informações legais */}
          <div className="mt-8 flex flex-col gap-3 border-t border-[#9A805D]/16 pt-6 md:mt-10 md:flex-row md:items-center md:justify-between md:gap-8 md:pt-7">
            <p
              data-testid="footer-copyright"
              className="font-sans text-[13px] font-normal leading-[1.55] text-[#F5EFE6]/64 tabular-nums"
            >
              {copyrightText}
            </p>

            <nav
              aria-label="Documentos legais"
              className="flex flex-wrap items-center gap-x-4 gap-y-1 sm:gap-x-5"
            >
              <a
                href={SITE_ROUTES.privacy}
                data-testid="footer-privacy-link"
                aria-current={
                  currentRoute === SITE_ROUTES.privacy ? 'page' : undefined
                }
                onClick={handleInternalNavigation(SITE_ROUTES.privacy)}
                className={`inline-flex min-h-[44px] items-center font-sans text-[13px] font-normal whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A805D] ${
                  currentRoute === SITE_ROUTES.privacy
                    ? 'text-[#F5EFE6] underline decoration-[#C4A87E]/70 underline-offset-4'
                    : 'text-[#F5EFE6]/72 hover:text-[#F5EFE6]'
                }`}
              >
                Política de Privacidade
              </a>

              <span
                aria-hidden="true"
                className="h-3 w-px shrink-0 bg-[#9A805D]/25"
              />

              <a
                href={SITE_ROUTES.terms}
                data-testid="footer-terms-link"
                aria-current={
                  currentRoute === SITE_ROUTES.terms ? 'page' : undefined
                }
                onClick={handleInternalNavigation(SITE_ROUTES.terms)}
                className={`inline-flex min-h-[44px] items-center font-sans text-[13px] font-normal whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A805D] ${
                  currentRoute === SITE_ROUTES.terms
                    ? 'text-[#F5EFE6] underline decoration-[#C4A87E]/70 underline-offset-4'
                    : 'text-[#F5EFE6]/72 hover:text-[#F5EFE6]'
                }`}
              >
                Termos de Uso
              </a>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
}
