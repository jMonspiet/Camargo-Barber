import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import { ChevronLeft, ChevronRight, Clock3, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { EDITORIAL_EASE } from '../utils/loadingSequence';
import { splitServicePrice, type StudioService } from '../utils/servicesCatalog';
import {
  computeRingLayout,
  matchesServiceQuery,
  resolveRingServices,
  type RingLayout,
} from '../utils/servicesRing';
import { useServicesRingEngine } from '../utils/useServicesRingEngine';

interface ServicesRingCarouselProps {
  prefersReducedMotion: boolean;
}

/** Opacidade dos cards que não batem com a busca. */
const DIMMED_OPACITY = '0.16';

// ── Card ─────────────────────────────────────────────────────────────────────

interface RingCardProps {
  service: StudioService;
  index: number;
  cardWidth: number;
  cardHeight: number;
  registerRef: (index: number, el: HTMLElement | null) => void;
}

/**
 * Um card do anel. Memorizado: só re-renderiza quando o tamanho do anel muda.
 * Posição e opacidade vêm da Web Animation criada pelo motor (no compositor).
 * Não recebe toque direto (pointer-events-none): o palco descobre qual card foi tocado,
 * assim os cards quase apagados nunca roubam o clique do CTA logo abaixo.
 */
const RingCard = memo(function RingCard({
  service,
  index,
  cardWidth,
  cardHeight,
  registerRef,
}: RingCardProps) {
  const { currency, amount } = splitServicePrice(service.price);
  const position = String(index + 1).padStart(2, '0');
  const nameFontPx = Math.round(cardWidth * 0.108 * 10) / 10;
  const priceFontPx = Math.round(cardWidth * 0.19);
  const numberFontPx = Math.round(cardWidth * 0.46);

  return (
    <article
      ref={(el) => registerRef(index, el)}
      data-testid="services-ring-card"
      data-service-id={service.id}
      data-active="false"
      className="group/card pointer-events-none absolute left-0 top-0 origin-center opacity-0 will-change-transform"
      style={{ width: cardWidth, height: cardHeight }}
    >
      {/* Sombra fixa (pintada uma vez); o destaque do card ativo é só uma borda que aparece por opacity. */}
      <div
        data-ring-card-body
        className="relative h-full w-full overflow-hidden rounded-[18px] bg-[#EFE8DC] text-[#171715] shadow-[0_20px_44px_-22px_rgba(0,0,0,0.85)] ring-1 ring-black/5 transition-opacity duration-300"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[18px] opacity-0 shadow-[inset_0_0_0_1.5px_#C4A87E] transition-opacity duration-500 group-data-[active=true]/card:opacity-100"
        />

        {/* Número grande ao fundo, como nos cards de referência */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-1 -top-2 font-serif font-semibold leading-none tracking-[-0.04em] text-[#29211D]/[0.045]"
          style={{ fontSize: numberFontPx }}
        >
          {position}
        </span>

        <div
          className="relative flex h-full flex-col justify-between"
          style={{ padding: Math.round(cardWidth * 0.09) }}
        >
          <div>
            <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9A805D]">
              Nº {position}
            </p>
            <h3
              className="mt-2 font-serif font-semibold leading-[1.12] tracking-[-0.015em] text-[#171715] text-balance"
              style={{ fontSize: nameFontPx }}
            >
              {service.name}
            </h3>
          </div>

          <div>
            <span aria-hidden="true" className="block h-px w-full bg-[#29211D]/12" />
            <p className="mt-3 flex items-baseline gap-1 font-serif font-semibold leading-none tracking-[-0.03em] text-[#29211D] tabular-nums">
              {currency && (
                <span className="font-sans text-[11px] font-semibold tracking-[0.02em] text-[#9A805D]">
                  {currency}
                </span>
              )}
              <span style={{ fontSize: priceFontPx }}>{amount}</span>
            </p>
            <p className="mt-2 flex items-center gap-1.5 font-sans text-[12.5px] font-medium text-[#40342C]/85 tabular-nums">
              <Clock3 aria-hidden="true" className="h-3.5 w-3.5 text-[#9A805D]" strokeWidth={1.8} />
              {service.duration}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
});

// ── Anel ─────────────────────────────────────────────────────────────────────

/**
 * Anel de cards de serviços: gira devagar sozinho e pode ser arrastado para os dois lados
 * (com inércia e encaixe no card mais próximo). Também responde às setas, ao teclado,
 * ao toque em um card e à busca. O movimento fica todo em `useServicesRingEngine`.
 */
export function ServicesRingCarousel({ prefersReducedMotion }: ServicesRingCarouselProps) {
  const services = useMemo(() => resolveRingServices(), []);
  const total = services.length;

  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const registerCardRef = useCallback((index: number, el: HTMLElement | null) => {
    cardRefs.current[index] = el;
  }, []);

  const [layout, setLayout] = useState<RingLayout>(() =>
    computeRingLayout(typeof window === 'undefined' ? 1024 : window.innerWidth),
  );

  // Só o ResizeObserver mede (entrega a largura depois do layout, sem forçar nada).
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => {
      const next = computeRingLayout(entry?.contentRect.width || window.innerWidth);
      setLayout((prev) =>
        prev.cardWidth === next.cardWidth &&
        prev.radius === next.radius &&
        prev.stageHeight === next.stageHeight
          ? prev
          : next,
      );
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const engine = useServicesRingEngine({
    total,
    layout,
    prefersReducedMotion,
    stageRef,
    cardRefs,
  });
  const { activeIndex, goToIndex, goBy, getActiveIndex, setPaused } = engine;

  // ── Busca ──────────────────────────────────────────────────────────────────
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchToggleRef = useRef<HTMLButtonElement>(null);
  const hasQuery = query.trim().length > 0;
  const matchingIndexes = useMemo(
    () =>
      services
        .map((service, index) => (matchesServiceQuery(service, query) ? index : -1))
        .filter((index) => index >= 0),
    [services, query],
  );

  useEffect(() => {
    setPaused('search', isSearchOpen);
  }, [isSearchOpen, setPaused]);

  // Apaga os cards fora da busca (no corpo do card, para não brigar com a animação do anel)
  // e leva o anel até o primeiro encontrado.
  useEffect(() => {
    const matchSet = hasQuery ? new Set(matchingIndexes) : null;
    cardRefs.current.forEach((card, index) => {
      const body = card?.querySelector<HTMLElement>('[data-ring-card-body]');
      if (body) body.style.opacity = !matchSet || matchSet.has(index) ? '' : DIMMED_OPACITY;
    });
    if (matchSet && matchingIndexes.length > 0 && !matchSet.has(getActiveIndex())) {
      goToIndex(matchingIndexes[0]);
    }
  }, [getActiveIndex, goToIndex, hasQuery, layout, matchingIndexes]);

  const closeSearch = useCallback(() => {
    setIsSearchOpen(false);
    setQuery('');
    searchToggleRef.current?.focus();
  }, []);

  // Com busca ativa, as setas passam só pelos procedimentos encontrados.
  const goByFiltered = useCallback(
    (delta: number) => {
      if (!hasQuery || matchingIndexes.length === 0) {
        goBy(delta);
        return;
      }
      const current = getActiveIndex();
      const position = matchingIndexes.indexOf(current);
      let nextIndex: number;
      if (position >= 0) {
        const count = matchingIndexes.length;
        nextIndex = matchingIndexes[(position + delta + count) % count];
      } else {
        // Card atual fora do filtro: vai para o próximo encontrado naquela direção.
        const ahead = (index: number) => ((((index - current) * delta) % total) + total) % total;
        nextIndex = [...matchingIndexes].sort((a, b) => ahead(a) - ahead(b))[0];
      }
      goToIndex(nextIndex);
    },
    [getActiveIndex, goBy, goToIndex, hasQuery, matchingIndexes, total],
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goByFiltered(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goByFiltered(1);
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  const { cardWidth, cardHeight, topPadding, stageHeight } = layout;

  // Os 13 cards só são recriados quando o tamanho muda.
  const cardList = useMemo(
    () => (
      <div
        aria-hidden="true"
        className="absolute left-1/2"
        // preserve-3d: a GPU ordena os cards pela profundidade da animação (o do topo por cima).
        style={{ top: topPadding, width: 0, height: 0, transformStyle: 'preserve-3d' }}
      >
        {services.map((service, index) => (
          <RingCard
            key={service.id}
            service={service}
            index={index}
            cardWidth={cardWidth}
            cardHeight={cardHeight}
            registerRef={registerCardRef}
          />
        ))}
      </div>
    ),
    [cardHeight, cardWidth, registerCardRef, services, topPadding],
  );

  const activeService = services[activeIndex] ?? services[0];
  const filteredPosition = matchingIndexes.indexOf(activeIndex);
  const isFiltering = hasQuery && matchingIndexes.length > 0;
  const counterCurrent = isFiltering ? Math.max(filteredPosition, 0) + 1 : activeIndex + 1;
  const counterTotal = isFiltering ? matchingIndexes.length : total;

  return (
    <div data-testid="services-ring">
      <div
        ref={stageRef}
        data-testid="services-ring-stage"
        role="group"
        aria-roledescription="carrossel"
        aria-label="Serviços e preços — arraste para os lados ou use as setas"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        // Pausa só para quem navega pelo teclado; um toque/clique também foca o palco
        // e não pode deixar o anel parado para sempre.
        onFocus={(event) => {
          if (event.currentTarget.matches(':focus-visible')) setPaused('focus', true);
        }}
        onBlur={() => setPaused('focus', false)}
        onMouseEnter={() => setPaused('hover', true)}
        onMouseLeave={() => setPaused('hover', false)}
        {...engine.pointerHandlers}
        onDragStart={(event) => event.preventDefault()}
        // Corta só na horizontal: os cards somem por opacidade antes de sair por baixo.
        className="relative w-full cursor-grab select-none focus-visible:outline-offset-[-2px] data-[dragging=true]:cursor-grabbing"
        style={{
          height: stageHeight,
          touchAction: 'pan-y',
          overflowX: 'clip',
          overflowY: 'visible',
        }}
      >
        {cardList}
      </div>

      {/* Controles: anterior / contador / próximo + busca */}
      <div className="relative z-[210] -mt-10 flex justify-center sm:-mt-12">
        <div className="relative flex items-center gap-5">
          <button
            type="button"
            aria-label="Serviço anterior"
            onClick={() => goByFiltered(-1)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#F5EFE6]/20 text-[#F5EFE6] transition-colors duration-300 hover:border-[#F5EFE6] hover:bg-[#F5EFE6] hover:text-[#29211D]"
          >
            <ChevronLeft aria-hidden="true" className="h-5 w-5" />
          </button>

          <p className="min-w-[72px] text-center font-sans text-[13px] font-medium tracking-[0.08em] text-[#F5EFE6]/70 tabular-nums">
            <span className="text-[#F5EFE6]">{String(counterCurrent).padStart(2, '0')}</span>
            <span className="mx-1.5 text-[#9A805D]">/</span>
            {String(counterTotal).padStart(2, '0')}
          </p>

          <button
            type="button"
            aria-label="Próximo serviço"
            onClick={() => goByFiltered(1)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#F5EFE6]/20 text-[#F5EFE6] transition-colors duration-300 hover:border-[#F5EFE6] hover:bg-[#F5EFE6] hover:text-[#29211D]"
          >
            <ChevronRight aria-hidden="true" className="h-5 w-5" />
          </button>

          {/* Busca discreta, fora do eixo central para não deslocar as setas */}
          <div className="absolute left-full top-1/2 ml-3 flex -translate-y-1/2 items-center gap-3 min-[400px]:ml-4">
            <span aria-hidden="true" className="h-5 w-px bg-[#F5EFE6]/15" />
            <button
              ref={searchToggleRef}
              type="button"
              aria-label={isSearchOpen ? 'Fechar busca de procedimentos' : 'Buscar procedimento'}
              aria-expanded={isSearchOpen}
              aria-controls="services-ring-search"
              onClick={() => (isSearchOpen ? closeSearch() : setIsSearchOpen(true))}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-300 ${
                isSearchOpen || hasQuery
                  ? 'bg-[#C4A87E]/15 text-[#C4A87E]'
                  : 'text-[#F5EFE6]/55 hover:bg-[#F5EFE6]/8 hover:text-[#F5EFE6]'
              }`}
            >
              {isSearchOpen ? (
                <X aria-hidden="true" className="h-4 w-4" strokeWidth={1.8} />
              ) : (
                <Search aria-hidden="true" className="h-4 w-4" strokeWidth={1.8} />
              )}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence initial={false} mode="popLayout">
        {isSearchOpen ? (
          <motion.div
            key="search"
            id="services-ring-search"
            initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
            className="mx-auto mt-4 w-full max-w-[420px] px-5"
          >
            <label className="flex items-center gap-2.5 border-b border-[#F5EFE6]/25 pb-2 transition-colors duration-300 focus-within:border-[#C4A87E]">
              <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-[#9A805D]" strokeWidth={1.8} />
              <span className="sr-only">Buscar procedimento</span>
              <input
                ref={searchInputRef}
                autoFocus
                type="search"
                inputMode="search"
                enterKeyHint="search"
                autoComplete="off"
                value={query}
                placeholder="Barba, sobrancelha, pigmentação…"
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') {
                    event.preventDefault();
                    closeSearch();
                  } else if (event.key === 'Enter' && matchingIndexes.length > 0) {
                    event.preventDefault();
                    goToIndex(matchingIndexes[0]);
                    searchInputRef.current?.blur();
                  }
                }}
                className="w-full appearance-none bg-transparent font-sans text-[16px] text-[#F5EFE6] placeholder:text-[#F5EFE6]/35 focus:outline-none sm:text-[15px] [&::-webkit-search-cancel-button]:hidden"
              />
            </label>

            {hasQuery && (
              <div className="mt-3 flex flex-wrap justify-center gap-2" aria-label="Procedimentos encontrados">
                {matchingIndexes.length === 0 ? (
                  <p className="font-sans text-[13px] text-[#F5EFE6]/55">
                    Nenhum procedimento com esse nome.
                  </p>
                ) : (
                  matchingIndexes.map((index) => {
                    const service = services[index];
                    const isCurrent = index === activeIndex;
                    return (
                      <button
                        key={service.id}
                        type="button"
                        onClick={() => goToIndex(index)}
                        aria-pressed={isCurrent}
                        className={`rounded-full border px-3 py-1.5 font-sans text-[12.5px] transition-colors duration-300 ${
                          isCurrent
                            ? 'border-[#C4A87E] bg-[#C4A87E]/15 text-[#F5EFE6]'
                            : 'border-[#F5EFE6]/15 text-[#F5EFE6]/70 hover:border-[#F5EFE6]/40 hover:text-[#F5EFE6]'
                        }`}
                      >
                        {service.name}
                        <span className="ml-1.5 text-[#C4A87E] tabular-nums">{service.price}</span>
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </motion.div>
        ) : (
          <motion.p
            key="hint"
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="mt-3 text-center font-sans text-[12px] tracking-[0.04em] text-[#F5EFE6]/45"
          >
            Arraste para os lados ou toque na lupa para buscar
          </motion.p>
        )}
      </AnimatePresence>

      {/* Anúncio para leitores de tela + lista completa acessível */}
      <p aria-live="polite" className="sr-only">
        {`${activeService.name}, ${activeService.price}, duração ${activeService.duration}`}
      </p>
      <ul className="sr-only">
        {services.map((service) => (
          <li key={service.id}>
            {`${service.name}: ${service.price}, duração estimada ${service.duration}`}
          </li>
        ))}
      </ul>
    </div>
  );
}
