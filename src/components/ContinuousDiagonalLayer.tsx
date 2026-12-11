import { useEffect, useState, type RefObject } from 'react';
import { useIsDesktop } from '../utils/useIsDesktop';

interface ContinuousDiagonalLayerProps {
  containerRef: RefObject<HTMLDivElement | null>;
  section2Selector?: string;
  section3Selector?: string;
}

interface LayoutMetrics {
  width: number;
  section2Height: number;
  section3Height: number;
}

function borderBoxHeight(entry: ResizeObserverEntry): number {
  const box = entry.borderBoxSize?.[0];
  return box ? box.blockSize : entry.contentRect.height;
}

/**
 * Fundo diagonal contínuo das seções "Cuidado" e "Precisão" (só desktop >= 1024px).
 * As medidas vêm do ResizeObserver: nada de getBoundingClientRect nem de ouvir window.resize,
 * que forçavam o layout da página inteira a cada resize (inclusive no celular, onde a camada nem aparece).
 */
export function ContinuousDiagonalLayer({
  containerRef,
  section2Selector = '[data-testid="service-care-section"]',
  section3Selector = '[data-testid="service-precision-section"]',
}: ContinuousDiagonalLayerProps) {
  const isDesktop = useIsDesktop();
  const [metrics, setMetrics] = useState<LayoutMetrics>(() => ({
    width: 1440,
    section2Height: 900,
    section3Height: 900,
  }));

  useEffect(() => {
    const container = containerRef.current;
    if (!isDesktop || !container || typeof ResizeObserver === 'undefined') {
      return;
    }

    const sec2El = container.querySelector<HTMLElement>(section2Selector);
    const sec3El = container.querySelector<HTMLElement>(section3Selector);

    const observer = new ResizeObserver((entries) => {
      setMetrics((prev) => {
        let { width, section2Height, section3Height } = prev;
        for (const entry of entries) {
          if (entry.target === container) width = entry.contentRect.width || width;
          else if (entry.target === sec2El) section2Height = borderBoxHeight(entry) || section2Height;
          else if (entry.target === sec3El) section3Height = borderBoxHeight(entry) || section3Height;
        }
        if (
          Math.abs(prev.width - width) < 0.5 &&
          Math.abs(prev.section2Height - section2Height) < 0.5 &&
          Math.abs(prev.section3Height - section3Height) < 0.5
        ) {
          return prev;
        }
        return { width, section2Height, section3Height };
      });
    });

    observer.observe(container);
    if (sec2El) observer.observe(sec2El);
    if (sec3El) observer.observe(sec3El);

    return () => observer.disconnect();
  }, [containerRef, isDesktop, section2Selector, section3Selector]);

  if (!isDesktop) {
    return null;
  }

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
