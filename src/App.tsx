import { useCallback, useEffect, useRef, useState } from 'react';
import { CertificatesCarouselSection } from './components/CertificatesCarouselSection';
import { ContinuousDiagonalLayer } from './components/ContinuousDiagonalLayer';
import { DeferredSection } from './components/DeferredSection';
import { FooterSection } from './components/FooterSection';
import { HeroSection } from './components/HeroSection';
import { LegalDocumentPage } from './components/LegalDocumentPage';
import { LoadingScreen } from './components/LoadingScreen';
import { LocationSection } from './components/LocationSection';
import {
  MobileDiagonalSeam,
  MobileHeroTransitionBand,
} from './components/MobileEditorialTransitions';
import { ServiceEditorialSection } from './components/ServiceEditorialSection';
import { ServicesPricingSection } from './components/ServicesPricingSection';
import { shouldSkipLoadingIntro } from './utils/loadingSequence';
import {
  SITE_ROUTES,
  getRouteDocumentTitle,
  resolveSiteRoute,
  type SiteRoute,
} from './utils/siteRoutes';
import { STUDIO_COPY, STUDIO_IMAGES } from './utils/studioConfig';

function readPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function readInitialRoute(): SiteRoute {
  if (typeof window === 'undefined') {
    return SITE_ROUTES.home;
  }
  return resolveSiteRoute(window.location.pathname);
}

export default function App() {
  const serviceWrapperRef = useRef<HTMLDivElement>(null);

  const [route, setRoute] = useState<SiteRoute>(() => readInitialRoute());

  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    readPrefersReducedMotion(),
  );

  const [showLoading, setShowLoading] = useState<boolean>(() => {
    if (typeof window === 'undefined') {
      return false;
    }
    if (readInitialRoute() !== SITE_ROUTES.home) {
      return false;
    }
    return !shouldSkipLoadingIntro({
      prefersReducedMotion: readPrefersReducedMotion(),
      search: window.location.search,
    });
  });

  const [heroRevealed, setHeroRevealed] = useState<boolean>(() => !showLoading);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = getRouteDocumentTitle(route);
    }
  }, [route]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const handlePopState = () => {
      const nextRoute = resolveSiteRoute(window.location.pathname);
      setRoute(nextRoute);
      if (nextRoute !== SITE_ROUTES.home) {
        setShowLoading(false);
        setHeroRevealed(true);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = useCallback((nextRoute: SiteRoute) => {
    if (typeof window === 'undefined') {
      return;
    }
    if (window.location.pathname !== nextRoute) {
      window.history.pushState({}, '', nextRoute);
    }
    setRoute(nextRoute);
    setShowLoading(false);
    setHeroRevealed(true);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return;
    }
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
      if (event.matches) {
        setShowLoading(false);
        setHeroRevealed(true);
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const handleCurtainExitStart = useCallback(() => {
    setHeroRevealed(true);
  }, []);

  const handleLoadingComplete = useCallback(() => {
    setShowLoading(false);
    setHeroRevealed(true);
  }, []);

  if (route !== SITE_ROUTES.home) {
    return <LegalDocumentPage route={route} onNavigate={navigateTo} />;
  }

  return (
    <div className="relative min-h-[100dvh] bg-[var(--studio-cream)] text-[var(--studio-ink)]">
      <HeroSection
        isRevealed={heroRevealed}
        prefersReducedMotion={prefersReducedMotion}
      />

      {/* Faixa editorial de assinatura + corte diagonal conectando Hero à seção seguinte (apenas mobile) */}
      <MobileHeroTransitionBand
        isRevealed={heroRevealed}
        prefersReducedMotion={prefersReducedMotion}
      />

      {/* Seção 02 — Serviços e Preços */}
      <ServicesPricingSection
        prefersReducedMotion={prefersReducedMotion}
      />

      {/*
        Daqui para baixo as seções montam uma por vez, em momentos ociosos logo após a
        primeira pintura (ou na hora, se o visitante rolar até perto). Assim a abertura
        não precisa montar e medir a página inteira num quadro só.
      */}

      {/* Continuidade arquitetônica diagonal envolvendo Cuidado em cada detalhe e Precisão no acabamento */}
      <DeferredSection placeholderMinHeight="200svh" placeholderClassName="bg-[var(--studio-cream)]">
      <div ref={serviceWrapperRef} className="studio7-deferred-section relative w-full">
        <ContinuousDiagonalLayer containerRef={serviceWrapperRef} />

        {/* Seção 02 — Cuidado em cada detalhe */}
        <ServiceEditorialSection
          id="cuidado-em-cada-detalhe"
          testId="service-care-section"
          surface="cream"
          photoPosition="left"
          showMobileBottomSeam
          label={STUDIO_COPY.serviceCare.label}
          headlineLead={STUDIO_COPY.serviceCare.headlineLead}
          headlineAccent={STUDIO_COPY.serviceCare.headlineAccent}
          description={STUDIO_COPY.serviceCare.description}
          photoSrc={STUDIO_IMAGES.serviceCare.src}
          photoSrcSet={STUDIO_IMAGES.serviceCare.srcSet}
          photoAlt={STUDIO_COPY.serviceCare.photoAlt}
          photoWidth={1085}
          photoHeight={1450}
          objectPositionClass="object-[50%_40%]"
          prefersReducedMotion={prefersReducedMotion}
        />

        {/* Seção 03 — Precisão no acabamento */}
        <ServiceEditorialSection
          id="precisao-no-acabamento"
          testId="service-precision-section"
          surface="espresso"
          photoPosition="right"
          label={STUDIO_COPY.servicePrecision.label}
          headlineLead={STUDIO_COPY.servicePrecision.headlineLead}
          headlineAccent={STUDIO_COPY.servicePrecision.headlineAccent}
          description={STUDIO_COPY.servicePrecision.description}
          photoSrc={STUDIO_IMAGES.servicePrecision.src}
          photoSrcSet={STUDIO_IMAGES.servicePrecision.srcSet}
          photoAlt={STUDIO_COPY.servicePrecision.photoAlt}
          photoWidth={1064}
          photoHeight={1478}
          objectPositionClass="object-[50%_38%]"
          prefersReducedMotion={prefersReducedMotion}
        />
      </div>
      </DeferredSection>

      <DeferredSection placeholderMinHeight="120svh" placeholderClassName="bg-[var(--studio-cream)]">
        {/* Transição diagonal Espresso -> Cream para Formação e Certificados (apenas mobile) */}
        <MobileDiagonalSeam
          fromSurface="espresso"
          toSurface="cream"
          direction="down-right"
          prefersReducedMotion={prefersReducedMotion}
        />

        {/* Seção 04 — Formação e Certificados (carrossel editorial com foco central) */}
        <CertificatesCarouselSection
          prefersReducedMotion={prefersReducedMotion}
        />
      </DeferredSection>

      <DeferredSection placeholderMinHeight="120svh" placeholderClassName="bg-[#29211D]">
        {/* Transição diagonal Cream -> Espresso para Como Chegar (apenas mobile) */}
        <MobileDiagonalSeam
          fromSurface="cream"
          toSurface="espresso"
          direction="up-right"
          prefersReducedMotion={prefersReducedMotion}
        />

        {/* Seção 05 — Como Chegar (localização e vídeo do percurso até o pátio) */}
        <LocationSection prefersReducedMotion={prefersReducedMotion} />
      </DeferredSection>

      {/* Seção 06 — Rodapé institucional, canais oficiais e documentos legais */}
      <DeferredSection placeholderMinHeight="60svh" placeholderClassName="bg-[#29211D]">
        <FooterSection onNavigate={navigateTo} currentRoute={route} />
      </DeferredSection>

      {showLoading && (
        <LoadingScreen
          onExitStart={handleCurtainExitStart}
          onComplete={handleLoadingComplete}
        />
      )}
    </div>
  );
}
