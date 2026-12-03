import { useEffect, useState, type RefObject } from 'react';

interface ContinuousDiagonalLayerProps {
  containerRef: RefObject<HTMLDivElement | null>;
  section2Selector?: string;
  section3Selector?: string;
}

interface LayoutMetrics {
  width: number;
  heroHeight: number;
  section2Height: number;
  section3Height: number;
}

export function ContinuousDiagonalLayer({
  containerRef,
  section2Selector = '[data-testid="service-care-section"]',
  section3Selector = '[data-testid="service-precision-section"]',
}: ContinuousDiagonalLayerProps) {
  const [metrics, setMetrics] = useState<LayoutMetrics>(() => ({
    width: 1440,
    heroHeight: 900,
    section2Height: 900,
    section3Height: 900,
  }));

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === 'undefined') {
      return;
    }

    const measure = () => {
      const heroEl = document.getElementById('hero-studio7');
      const sec2El = container.querySelector<HTMLElement>(section2Selector);
      const sec3El = container.querySelector<HTMLElement>(section3Selector);

      const width = container.clientWidth || window.innerWidth || 1440;
      const heroHeight =
        heroEl?.getBoundingClientRect().height || window.innerHeight || 900;
      const section2Height =
        sec2El?.getBoundingClientRect().height || 900;
      const section3Height =
        sec3El?.getBoundingClientRect().height || 900;

      setMetrics((prev) => {
        if (
          Math.abs(prev.width - width) < 0.5 &&
          Math.abs(prev.heroHeight - heroHeight) < 0.5 &&
          Math.abs(prev.section2Height - section2Height) < 0.5 &&
          Math.abs(prev.section3Height - section3Height) < 0.5
        ) {
          return prev;
        }
        return { width, heroHeight, section2Height, section3Height };
      });
    };

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(container);
    const heroEl = document.getElementById('hero-studio7');
    if (heroEl) observer.observe(heroEl);
    const sec2El = container.querySelector(section2Selector);
    if (sec2El) observer.observe(sec2El);
    const sec3El = container.querySelector(section3Selector);
    if (sec3El) observer.observe(sec3El);

    window.addEventListener('resize', measure);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [containerRef, section2Selector, section3Selector]);

  const width = Math.max(metrics.width, 1);
  const section2Height = Math.max(metrics.section2Height, 1);
  const section3Height = Math.max(metrics.section3Height, 1);
  const totalHeight = section2Height + section3Height;
  const seamHeight = Math.min(Math.max(Math.round(width * 0.065), 72), 96);
  const seamStartY = Math.max(section2Height - seamHeight, 0);

  return (
    <div
      data-testid="continuous-diagonal-layer"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 hidden overflow-hidden lg:block"
    >
      <svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${width} ${totalHeight}`}
        preserveAspectRatio="none"
        className="block h-full w-full"
      >
        {/* Base da seção Cuidado em cada detalhe — Creme sólido (#EFE8DC) */}
        <rect x={0} y={0} width={width} height={section2Height} fill="var(--studio-cream)" />

        {/* Base da seção Precisão no acabamento — Espresso sólido (#29211D) */}
        <rect
          x={0}
          y={section2Height}
          width={width}
          height={totalHeight - section2Height}
          fill="var(--studio-espresso)"
        />

        {/* Divisor diagonal sólido exclusivamente na junção inferior entre Cuidado (Creme) e Precisão (Espresso) */}
        <polygon
          data-testid="continuous-diagonal-sec3-plane"
          points={`0,${section2Height} ${width},${seamStartY} ${width},${section2Height + 2} 0,${section2Height + 2}`}
          fill="var(--studio-espresso)"
        />
      </svg>
    </div>
  );
}
