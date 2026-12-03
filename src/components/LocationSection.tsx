import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { motion } from 'motion/react';
import { EDITORIAL_EASE, SCROLL_REVEAL_PARAMS } from '../utils/loadingSequence';
import { shouldAutoPlayLocationVideo } from '../utils/locationVideo';
import {
  EXTERNAL_LINK_ATTRS,
  STUDIO_ASSETS,
  STUDIO_COPY,
  STUDIO_LINKS,
} from '../utils/studioConfig';

interface LocationSectionProps {
  prefersReducedMotion: boolean;
}

export function LocationSection({
  prefersReducedMotion,
}: LocationSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoFrameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [shouldLoadVideo, setShouldLoadVideo] = useState<boolean>(false);
  const [isInViewport, setIsInViewport] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [userPaused, setUserPaused] = useState<boolean>(false);
  const [hasEnded, setHasEnded] = useState<boolean>(false);

  // Carregamento adiado até se aproximar da área visível + controle de pausa fora da viewport
  useEffect(() => {
    const frameEl = videoFrameRef.current;
    if (!frameEl || typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      setShouldLoadVideo(true);
      return;
    }

    const preloadObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoadVideo(true);
          preloadObserver.disconnect();
        }
      },
      { rootMargin: '320px 0px', threshold: 0.01 },
    );

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const visible = entry.isIntersecting && entry.intersectionRatio >= 0.4;
        setIsInViewport(visible);
        if (visible) {
          setShouldLoadVideo(true);
        }
      },
      { threshold: [0, 0.4, 0.75] },
    );

    preloadObserver.observe(frameEl);
    visibilityObserver.observe(frameEl);

    return () => {
      preloadObserver.disconnect();
      visibilityObserver.disconnect();
    };
  }, []);

  // Sincroniza play/pause automático respeitando pausa manual, fim do vídeo e visibilidade
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !shouldLoadVideo) return;

    const wantsAutoPlay = shouldAutoPlayLocationVideo({
      isInViewport,
      userPaused,
      hasEnded,
      prefersReducedMotion,
    });

    if (wantsAutoPlay) {
      video.muted = isMuted;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          setIsPlaying(false);
        });
      }
    } else if (!isInViewport && !video.paused) {
      video.pause();
    }
  }, [
    hasEnded,
    isInViewport,
    isMuted,
    prefersReducedMotion,
    shouldLoadVideo,
    userPaused,
  ]);

  // Pausa ao ocultar a aba do navegador para economizar recursos
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleVisibilityChange = () => {
      const video = videoRef.current;
      if (document.hidden && video && !video.paused) {
        video.pause();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const handleTogglePlay = useCallback(() => {
    setShouldLoadVideo(true);
    const video = videoRef.current;

    if (!video) return;

    if (!video.paused && !video.ended) {
      setUserPaused(true);
      video.pause();
      return;
    }

    setUserPaused(false);
    if (video.ended || hasEnded) {
      video.currentTime = 0;
      setHasEnded(false);
    }

    video.muted = isMuted;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        setIsPlaying(false);
      });
    }
  }, [hasEnded, isMuted]);

  const handleToggleMute = useCallback(() => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
  }, [isMuted]);

  const viewportConfig = { once: true, amount: 0.2 } as const;

  const playButtonLabel = isPlaying
    ? 'Pausar vídeo de localização'
    : hasEnded
      ? 'Reproduzir novamente vídeo de localização'
      : 'Reproduzir vídeo de localização';

  return (
    <section
      ref={sectionRef}
      id="como-chegar"
      data-testid="location-section"
      aria-label="Como chegar ao Studio 7 Barber"
      data-video-loaded={shouldLoadVideo ? 'true' : 'false'}
      data-video-playing={isPlaying ? 'true' : 'false'}
      data-video-muted={isMuted ? 'true' : 'false'}
      data-video-user-paused={userPaused ? 'true' : 'false'}
      className="relative w-full overflow-x-clip bg-[var(--studio-espresso)] pt-3 pb-14 text-[var(--studio-off-white)] sm:pt-5 sm:pb-16 lg:py-28 xl:py-32"
    >
      {/* Nuance sutil em Marrom Profundo harmonizando com a identidade da página */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            'radial-gradient(circle at 64% 48%, #40342C 0%, transparent 56%)',
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-[1140px] px-5 min-[360px]:px-6 sm:px-10 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-y-8 sm:gap-y-10 lg:grid-cols-[minmax(0,500px)_auto] lg:justify-center lg:gap-x-14 lg:gap-y-0 xl:grid-cols-[minmax(0,530px)_auto] xl:gap-x-20">
          {/* Coluna Esquerda — Informações e endereço */}
          <div
            data-testid="location-info-column"
            className="max-w-[530px]"
          >
            <motion.p
              className="font-sans text-[clamp(0.8125rem,0.9vw,0.875rem)] font-medium tracking-[0.06em] text-[#C4A87E] will-change-transform"
              initial={
                prefersReducedMotion
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: SCROLL_REVEAL_PARAMS.labelOffsetY }
              }
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportConfig}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.75,
                delay: prefersReducedMotion
                  ? 0
                  : SCROLL_REVEAL_PARAMS.labelDelayS,
                ease: EDITORIAL_EASE,
              }}
            >
              {STUDIO_COPY.locationSection.label}
            </motion.p>

            <motion.h2
              className="mt-3.5 font-serif text-[clamp(1.85rem,7.8vw,2.45rem)] font-semibold leading-[1.05] tracking-[-0.02em] text-[#F5EFE6] text-balance will-change-transform lg:mt-4 lg:text-[clamp(2.2rem,3.6vw,3.65rem)] lg:leading-[1.03]"
              initial={
                prefersReducedMotion
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: SCROLL_REVEAL_PARAMS.headlineOffsetY }
              }
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportConfig}
              transition={{
                duration: prefersReducedMotion ? 0 : SCROLL_REVEAL_PARAMS.durationS,
                delay: prefersReducedMotion
                  ? 0
                  : SCROLL_REVEAL_PARAMS.headlineDelayS,
                ease: EDITORIAL_EASE,
              }}
            >
              {STUDIO_COPY.locationSection.headlineLead}{' '}
              <span className="font-semibold italic text-[#EFE8DC]">
                {STUDIO_COPY.locationSection.headlineAccent}
              </span>
            </motion.h2>

            <motion.p
              className="mt-4 max-w-[46ch] font-sans text-[15.5px] font-normal leading-[1.64] text-[#F5EFE6]/82 will-change-transform sm:text-[16.5px] lg:mt-6 lg:text-[clamp(1rem,1.2vw,1.15rem)] lg:leading-[1.68]"
              initial={
                prefersReducedMotion
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: SCROLL_REVEAL_PARAMS.descriptionOffsetY }
              }
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportConfig}
              transition={{
                duration: prefersReducedMotion ? 0 : SCROLL_REVEAL_PARAMS.durationS,
                delay: prefersReducedMotion
                  ? 0
                  : SCROLL_REVEAL_PARAMS.descriptionDelayS,
                ease: EDITORIAL_EASE,
              }}
            >
              {STUDIO_COPY.locationSection.description}
            </motion.p>

            {/* Bloco editorial de endereço */}
            <address
              data-testid="location-address"
              className="mt-8 not-italic border-t border-[#9A805D]/30 pt-6"
            >
              <p className="font-sans text-[17px] font-medium leading-[1.45] text-[#F5EFE6]">
                {STUDIO_COPY.locationSection.addressLine1}
              </p>
              <p className="mt-1 font-sans text-[15px] font-normal leading-[1.5] text-[#F5EFE6]/78">
                {STUDIO_COPY.locationSection.addressLine2}
              </p>
              <p className="mt-1 font-sans text-[14px] font-normal tracking-[0.02em] text-[#C4A87E] tabular-nums">
                {STUDIO_COPY.locationSection.postalCode}
              </p>
            </address>

            {/* Ação principal — Abrir rota universal Google Maps */}
            <div className="mt-7">
              <a
                href={STUDIO_LINKS.directions}
                data-testid="location-directions-link"
                aria-label="Abrir rota até Marechal Deodoro, 673, Dom Pedrito - RS no Google Maps"
                {...EXTERNAL_LINK_ATTRS}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-3 rounded-[10px] bg-[#EFE8DC] px-5 py-3 font-sans text-[14px] font-medium tracking-[0.01em] text-[#171715] transition-colors duration-200 hover:bg-[#F5EFE6] sm:w-auto whitespace-nowrap"
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                  className="h-6 w-6 shrink-0 rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.18)]"
                >
                  <defs>
                    <clipPath id="google-maps-tile-clip">
                      <rect x="0.5" y="0.5" width="23" height="23" rx="5.5" />
                    </clipPath>
                  </defs>
                  <g clipPath="url(#google-maps-tile-clip)">
                    {/* Base clara de mapa */}
                    <rect x="0" y="0" width="24" height="24" fill="#F1F3F4" />
                    {/* Área verde superior esquerda */}
                    <path d="M0 0H14L9.5 11.5L0 15V0Z" fill="#34A853" />
                    {/* Área verde clara inferior direita */}
                    <path d="M12.5 14L24 9.5V24H9.5L12.5 14Z" fill="#81C995" />
                    {/* Via principal amarela diagonal */}
                    <path d="M-1 18L25 7" stroke="#FBBC04" strokeWidth="3.2" />
                    {/* Via transversal clara */}
                    <path d="M5 -1L16.5 25" stroke="#FFFFFF" strokeWidth="2.8" />
                    {/* Rota azul */}
                    <path d="M10.8 11.8L25 22.5" stroke="#4285F4" strokeWidth="3" />
                    {/* Bloco azul canto inferior esquerdo */}
                    <path d="M0 16.5L9.2 13L5.6 24H0V16.5Z" fill="#4285F4" />
                  </g>
                  {/* Contorno sutil do ícone quadrado arredondado */}
                  <rect
                    x="0.5"
                    y="0.5"
                    width="23"
                    height="23"
                    rx="5.5"
                    stroke="rgba(23,23,21,0.14)"
                    strokeWidth="1"
                  />
                  {/* Pin vermelho clássico do Google Maps */}
                  <path
                    d="M12 4.2C9.24 4.2 7 6.38 7 9.08C7 12.66 12 18.6 12 18.6C12 18.6 17 12.66 17 9.08C17 6.38 14.76 4.2 12 4.2Z"
                    fill="#EA4335"
                    stroke="#FFFFFF"
                    strokeWidth="0.9"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M12 4.2C14.76 4.2 17 6.38 17 9.08C17 12.66 12 18.6 12 18.6V4.2Z"
                    fill="#D93025"
                    opacity="0.35"
                  />
                  <circle cx="12" cy="9.1" r="2.05" fill="#FFFFFF" />
                </svg>
                <span>{STUDIO_COPY.locationSection.cta}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#40342C]" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Coluna Direita — Vídeo vertical 9:16 original incorporado */}
          <div className="flex justify-center">
            <div
              ref={videoFrameRef}
              data-testid="location-video-frame"
              className="relative aspect-[9/16] w-full max-w-[280px] overflow-hidden rounded-[14px] bg-[#1C1613] ring-1 ring-[#F5EFE6]/12 min-[360px]:max-w-[330px] sm:max-w-[350px] lg:w-[320px] xl:w-[356px]"
              style={{
                boxShadow:
                  '0 28px 56px -18px rgba(8, 5, 4, 0.56), 0 12px 24px -12px rgba(0, 0, 0, 0.34)',
              }}
            >
              <video
                ref={videoRef}
                data-testid="location-video"
                src={shouldLoadVideo ? STUDIO_ASSETS.locationVideo : undefined}
                poster={STUDIO_ASSETS.locationPoster}
                muted={isMuted}
                playsInline
                preload={shouldLoadVideo ? 'metadata' : 'none'}
                aria-label={STUDIO_COPY.locationSection.videoAriaLabel}
                onClick={handleTogglePlay}
                onPlay={() => {
                  setIsPlaying(true);
                  setHasEnded(false);
                }}
                onPause={() => setIsPlaying(false)}
                onEnded={() => {
                  setIsPlaying(false);
                  setHasEnded(true);
                }}
                className="h-full w-full cursor-pointer object-contain"
              />

              {/* Indicador central discreto apenas quando pausado ou concluído */}
              {!isPlaying && (
                <button
                  type="button"
                  aria-label={playButtonLabel}
                  onClick={handleTogglePlay}
                  className="absolute inset-0 z-10 flex cursor-pointer items-center justify-center bg-black/15 transition-colors duration-200 hover:bg-black/25"
                >
                  <span className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-[#F5EFE6]/30 bg-[#29211D]/85 text-[#F5EFE6] shadow-lg backdrop-blur-sm">
                    {hasEnded ? (
                      <RotateCcw className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Play className="ml-0.5 h-5 w-5" aria-hidden="true" />
                    )}
                  </span>
                </button>
              )}

              {/* Controles integrados discretos de reprodução e áudio */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-center justify-between gap-2 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-3.5 pt-10 pb-3.5">
                <button
                  type="button"
                  data-testid="location-video-play-toggle"
                  aria-label={playButtonLabel}
                  onClick={handleTogglePlay}
                  className="pointer-events-auto inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#F5EFE6]/20 bg-[#29211D]/80 px-3.5 font-sans text-[12px] font-medium tracking-[0.02em] text-[#F5EFE6] backdrop-blur-sm transition-colors hover:border-[#F5EFE6]/45 hover:bg-[#29211D]"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Pausar</span>
                    </>
                  ) : hasEnded ? (
                    <>
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Rever</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reproduzir</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  data-testid="location-video-mute-toggle"
                  aria-label={
                    isMuted
                      ? 'Ativar áudio do vídeo de localização'
                      : 'Silenciar áudio do vídeo de localização'
                  }
                  onClick={handleToggleMute}
                  className="pointer-events-auto inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full border border-[#F5EFE6]/20 bg-[#29211D]/80 px-3 font-sans text-[12px] font-medium text-[#F5EFE6] backdrop-blur-sm transition-colors hover:border-[#F5EFE6]/45 hover:bg-[#29211D]"
                >
                  {isMuted ? (
                    <>
                      <VolumeX className="h-4 w-4" aria-hidden="true" />
                      <span className="sr-only sm:not-sr-only">Sem som</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4 text-[#C4A87E]" aria-hidden="true" />
                      <span className="sr-only sm:not-sr-only">Com som</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
