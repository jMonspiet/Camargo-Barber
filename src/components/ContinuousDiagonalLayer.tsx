import { useEffect, useState, type RefObject } from 'react';
import { computeContinuousDiagonalPath } from '../utils/loadingSequence';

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

  const path = computeContinuousDiagonalPath(metrics);
  const { width, totalHeight, section2Height, startX, bounceY, seamX, bottomX } =
    path;

  // Vetor perpendicular à diagonal inferior para um degradê contínuo de iluminação/profundidade
  const diagOriginX = path.bouncesInSection2 ? width : seamX;
  const diagOriginY = path.bouncesInSection2 ? bounceY : section2Height;
  const diagDx = bottomX - diagOriginX;
  const diagDy = Math.max(totalHeight - diagOriginY, 1);
  const diagLen = Math.hypot(diagDx, diagDy) || 1;
  // Normal unitária apontando para a direita/baixo (interior do plano escuro)
  const normalX = diagDy / diagLen;
  const normalY = -diagDx / diagLen;
  const featherDistance = Math.min(Math.max(width * 0.24, 220), 380);
  const gradX2 = diagOriginX + normalX * featherDistance;
  const gradY2 = diagOriginY + normalY * featherDistance;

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
        <defs>
          <radialGradient id="studio7-sec3-warmth" cx="32%" cy="56%" r="36%">
            <stop offset="0%" stopColor="#40342C" stopOpacity="0.44" />
            <stop offset="100%" stopColor="#40342C" stopOpacity="0" />
          </radialGradient>

          <linearGradient
            id="studio7-brown-diagonal-gradient"
            gradientUnits="userSpaceOnUse"
            x1={diagOriginX}
            y1={diagOriginY}
            x2={gradX2}
            y2={gradY2}
          >
            <stop offset="0%" stopColor="#29211D" stopOpacity="1" />
            <stop offset="35%" stopColor="#261E1A" stopOpacity="1" />
            <stop offset="70%" stopColor="#231B17" stopOpacity="1" />
            <stop offset="100%" stopColor="#211A16" stopOpacity="1" />
          </linearGradient>
        </defs>

        {/* Base da Seção 02 — Creme (#EFE8DC) */}
        <rect x={0} y={0} width={width} height={section2Height} fill="var(--studio-cream)" />

        {/* Base da Seção 03 — Espresso (#29211D) */}
        <rect
          x={0}
          y={section2Height}
          width={width}
          height={totalHeight - section2Height}
          fill="var(--studio-espresso)"
        />

        {/* Nuance sutil em Marrom Profundo contida no interior da Seção 03 */}
        <rect
          x={0}
          y={section2Height}
          width={width}
          height={totalHeight - section2Height}
          fill="url(#studio7-sec3-warmth)"
        />

        {path.bouncesInSection2 ? (
          <>
            {/* Continuação colinear exata da diagonal da Hero na Seção 02 */}
            <polygon
              points={`${startX},0 ${width},0 ${width},${bounceY}`}
              fill="var(--studio-espresso)"
            />
            {/* Plano arquitetônico contínuo com degradê natural entre os tons de marrom */}
            <polygon
              data-testid="continuous-diagonal-sec3-plane"
              points={`${width},${bounceY} ${width},${totalHeight} ${bottomX},${totalHeight}`}
              fill="url(#studio7-brown-diagonal-gradient)"
            />
          </>
        ) : (
          <>
            <polygon
              points={`${startX},0 ${width},0 ${width},${section2Height} ${seamX},${section2Height}`}
              fill="var(--studio-espresso)"
            />
            <polygon
              data-testid="continuous-diagonal-sec3-plane"
              points={`${seamX},${section2Height} ${width},${section2Height} ${width},${totalHeight} ${bottomX},${totalHeight}`}
              fill="url(#studio7-brown-diagonal-gradient)"
            />
          </>
        )}
      </svg>
    </div>
  );
}
