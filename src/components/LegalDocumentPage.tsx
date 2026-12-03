import type { MouseEvent } from 'react';
import { ArrowLeft } from 'lucide-react';
import {
  PRIVACY_POLICY_DOCUMENT,
  SITE_ROUTES,
  TERMS_OF_USE_DOCUMENT,
  type SiteRoute,
} from '../utils/siteRoutes';
import { STUDIO_COPY } from '../utils/studioConfig';
import { BrandLogo } from './BrandLogo';
import { FooterSection } from './FooterSection';

interface LegalDocumentPageProps {
  route: Exclude<SiteRoute, '/'>;
  onNavigate: (route: SiteRoute) => void;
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

export function LegalDocumentPage({
  route,
  onNavigate,
}: LegalDocumentPageProps) {
  const documentData =
    route === SITE_ROUTES.privacy
      ? PRIVACY_POLICY_DOCUMENT
      : TERMS_OF_USE_DOCUMENT;

  const handleGoHome = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!isPlainLeftClick(event)) {
      return;
    }
    event.preventDefault();
    onNavigate(SITE_ROUTES.home);
  };

  return (
    <div
      data-testid={`legal-page-${route === SITE_ROUTES.privacy ? 'privacy' : 'terms'}`}
      className="flex min-h-[100dvh] flex-col bg-[var(--studio-cream)] text-[var(--studio-ink)]"
    >
      {/* Cabeçalho compartilhando o mesmo logotipo e identidade da marca */}
      <header className="w-full border-b border-[#29211D]/10">
        <div className="mx-auto flex w-full max-w-[1140px] items-center justify-between gap-4 px-5 py-4 min-[360px]:px-6 sm:px-10 sm:py-5 lg:px-12">
          <a
            href={SITE_ROUTES.home}
            onClick={handleGoHome}
            aria-label="Studio 7 Barber — Voltar para a página inicial"
            className="inline-flex min-w-0 items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A805D] sm:gap-3.5"
          >
            <BrandLogo
              variant="static"
              className="w-[44px] shrink-0 min-[360px]:w-[50px] sm:w-[58px]"
            />
            <span
              aria-hidden="true"
              className="h-7 w-px shrink-0 bg-[#29211D]/20 sm:h-9"
            />
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="font-sans text-[13.5px] font-medium leading-[1.18] tracking-[-0.01em] text-[#171715] whitespace-nowrap sm:text-[15px]">
                {STUDIO_COPY.brandName}
              </span>
              <span className="font-sans text-[11.5px] font-normal leading-[1.3] text-[#40342C]/80 whitespace-nowrap sm:text-[13px]">
                {STUDIO_COPY.location}
              </span>
            </div>
          </a>

          <a
            href={SITE_ROUTES.home}
            data-testid="legal-back-to-site"
            onClick={handleGoHome}
            className="group inline-flex min-h-[44px] shrink-0 items-center gap-2 font-sans text-[13.5px] font-medium text-[#29211D] whitespace-nowrap transition-colors duration-200 hover:text-[#171715] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A805D] sm:text-[14px]"
          >
            <ArrowLeft
              aria-hidden="true"
              strokeWidth={1.75}
              className="h-4 w-4 shrink-0 text-[#9A805D] transition-transform duration-200 group-hover:-translate-x-0.5 group-hover:text-[#29211D]"
            />
            <span>Voltar ao site</span>
          </a>
        </div>
      </header>

      {/* Conteúdo editorial legível */}
      <main className="mx-auto w-full max-w-[1140px] flex-1 px-5 py-12 min-[360px]:px-6 sm:px-10 sm:py-16 lg:px-12 lg:py-20">
        <article className="max-w-[68ch]">
          <p className="font-sans text-[12px] font-medium tracking-[0.08em] text-[#40342C]/80 sm:text-[13px]">
            {documentData.eyebrow}
          </p>

          <h1 className="mt-3 font-serif text-[clamp(2rem,6.5vw,3.1rem)] font-semibold leading-[1.06] tracking-[-0.02em] text-[#171715] text-balance">
            {documentData.title}
          </h1>

          <p className="mt-5 font-sans text-[16px] font-normal leading-[1.68] text-[#40342C] sm:text-[17px]">
            {documentData.subtitle}
          </p>

          <div className="mt-10 space-y-8 border-t border-[#9A805D]/28 pt-8 sm:mt-12 sm:space-y-9 sm:pt-10">
            {documentData.sections.map((section) => (
              <section key={section.id} aria-labelledby={section.id}>
                <h2
                  id={section.id}
                  className="font-serif text-[1.25rem] font-semibold leading-[1.25] tracking-[-0.015em] text-[#171715] sm:text-[1.4rem]"
                >
                  {section.heading}
                </h2>
                <div className="mt-3 space-y-3">
                  {section.paragraphs.map((paragraph, pIndex) => (
                    <p
                      key={`${section.id}-p-${pIndex}`}
                      className="font-sans text-[15.5px] font-normal leading-[1.7] text-[#40342C] sm:text-[16px]"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-12 border-t border-[#9A805D]/22 pt-7">
            <a
              href={SITE_ROUTES.home}
              data-testid="legal-bottom-back-link"
              onClick={handleGoHome}
              className="group inline-flex min-h-[44px] items-center gap-2 font-sans text-[14.5px] font-medium text-[#29211D] transition-colors duration-200 hover:text-[#171715] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A805D]"
            >
              <ArrowLeft
                aria-hidden="true"
                strokeWidth={1.75}
                className="h-4 w-4 shrink-0 text-[#9A805D] transition-transform duration-200 group-hover:-translate-x-0.5 group-hover:text-[#29211D]"
              />
              <span className="border-b border-[#9A805D]/45 transition-colors duration-200 group-hover:border-[#29211D]">
                Retornar à página principal
              </span>
            </a>
          </div>
        </article>
      </main>

      <FooterSection onNavigate={onNavigate} currentRoute={route} />
    </div>
  );
}
