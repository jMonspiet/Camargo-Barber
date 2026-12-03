import {
  forwardRef,
  memo,
  useCallback,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
} from 'react';
import {
  SERVICE_ARC_PRESETS,
  computeServiceArcSlot,
  type ServicesViewportProfile,
  type StudioService,
} from '../utils/servicesCatalog';

export interface ServicesCircularStageHandle {
  updatePosition: (progress: number) => void;
}

interface ServicesCircularStageProps {
  services: readonly StudioService[];
  viewportProfile: ServicesViewportProfile;
  initialProgress?: number;
}

const SERVICE_NAME_CLASS: Record<ServicesViewportProfile, string> = {
  mobile: 'text-[clamp(1.22rem,5.2vw,1.52rem)] leading-[1.08]',
  tabletPortrait: 'text-[1.82rem] leading-[1.06]',
  tabletLandscape: 'text-[2.05rem] leading-[1.05]',
  laptop: 'text-[2.35rem] leading-[1.05]',
  desktopWide: 'text-[2.65rem] leading-[1.04]',
};

export const ServicesCircularStage = memo(
  forwardRef<ServicesCircularStageHandle, ServicesCircularStageProps>(
    function ServicesCircularStage(
      { services, viewportProfile, initialProgress = 0 },
      ref,
    ) {
  const preset = SERVICE_ARC_PRESETS[viewportProfile];

  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const tickRefs = useRef<(SVGCircleElement | null)[]>([]);
  const latestProgressRef = useRef<number>(initialProgress);

  const {
    radiusPx,
    stageHeightPx,
    arcFocalX,
    textGapPx,
    arcHalfSpanDeg,
    innerArcOffsetPx,
    pointerLengthPx,
  } = preset;
  const centerY = stageHeightPx / 2;
  const arcCenterX = arcFocalX - radiusPx;
  const textBaseLeft = arcFocalX + textGapPx;

  const startAngleRad = (-arcHalfSpanDeg * Math.PI) / 180;
  const endAngleRad = (arcHalfSpanDeg * Math.PI) / 180;
  const arcStartX = arcCenterX + radiusPx * Math.cos(startAngleRad);
  const arcStartY = centerY + radiusPx * Math.sin(startAngleRad);
  const arcEndX = arcCenterX + radiusPx * Math.cos(endAngleRad);
  const arcEndY = centerY + radiusPx * Math.sin(endAngleRad);

  const innerRadius = radiusPx - innerArcOffsetPx;
  const innerStartX = arcCenterX + innerRadius * Math.cos(startAngleRad);
  const innerStartY = centerY + innerRadius * Math.sin(startAngleRad);
  const innerEndX = arcCenterX + innerRadius * Math.cos(endAngleRad);
  const innerEndY = centerY + innerRadius * Math.sin(endAngleRad);

  const pointerStartX = Math.max(0, arcFocalX - pointerLengthPx);
  const isCompactStage = viewportProfile === 'mobile';

  const applyPosition = useCallback(
    (progress: number) => {
      latestProgressRef.current = progress;
      const totalItems = services.length;

      for (let index = 0; index < totalItems; index++) {
        const slot = computeServiceArcSlot({
          itemIndex: index,
          activeProgress: progress,
          totalItems,
          preset,
        });

        const itemEl = itemRefs.current[index];
        if (itemEl) {
          itemEl.style.transform = `translate3d(${slot.xPx}px, calc(-50% + ${slot.yPx}px), 0) rotate(${slot.tiltDeg}deg) scale(${slot.scale})`;
          itemEl.style.opacity = String(slot.opacity);
          itemEl.style.zIndex = slot.isActive
            ? '20'
            : String(Math.max(1, 15 - Math.round(slot.absOffset * 3)));
          itemEl.dataset.active = slot.isActive ? 'true' : 'false';
          itemEl.setAttribute('aria-hidden', slot.isVisible ? 'false' : 'true');
        }

        const tickEl = tickRefs.current[index];
        if (tickEl) {
          const tickOpacity =
            slot.isVisible && !slot.isActive
              ? Math.max(0.18, slot.opacity * 0.9)
              : 0;
          tickEl.setAttribute('cx', String(arcFocalX + slot.xPx));
          tickEl.setAttribute('cy', String(centerY + slot.yPx));
          tickEl.setAttribute('fill-opacity', String(tickOpacity));
        }
      }
    },
    [arcFocalX, centerY, preset, services.length],
  );

  useImperativeHandle(
    ref,
    () => ({
      updatePosition: applyPosition,
    }),
    [applyPosition],
  );

  useLayoutEffect(() => {
    applyPosition(latestProgressRef.current);
  }, [applyPosition]);

  return (
    <div
      data-testid="services-circular-stage"
      data-viewport-profile={viewportProfile}
      className="relative w-full overflow-hidden select-none"
      style={{ height: `${stageHeightPx}px` }}
    >
      {/* Guia geométrica da trajetória em arco ajustada por breakpoint */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <path
          d={`M ${arcStartX} ${arcStartY} A ${radiusPx} ${radiusPx} 0 0 1 ${arcEndX} ${arcEndY}`}
          fill="none"
          stroke="#9A805D"
          strokeOpacity="0.28"
          strokeWidth="1"
        />

        <path
          d={`M ${innerStartX} ${innerStartY} A ${innerRadius} ${innerRadius} 0 0 1 ${innerEndX} ${innerEndY}`}
          fill="none"
          stroke="#F5EFE6"
          strokeOpacity="0.07"
          strokeWidth="1"
        />

        <line
          x1={pointerStartX}
          y1={centerY}
          x2={arcFocalX - 6}
          y2={centerY}
          stroke="#9A805D"
          strokeOpacity="0.4"
          strokeWidth="1"
        />
        <circle
          cx={arcFocalX}
          cy={centerY}
          r={isCompactStage ? 4 : 5}
          fill="#29211D"
          stroke="#C4A87E"
          strokeWidth="1.5"
        />
        <circle
          cx={arcFocalX}
          cy={centerY}
          r={isCompactStage ? 1.5 : 2}
          fill="#C4A87E"
        />

        {services.map((service, index) => {
          const initialSlot = computeServiceArcSlot({
            itemIndex: index,
            activeProgress: latestProgressRef.current,
            totalItems: services.length,
            preset,
          });
          const initialTickOpacity =
            initialSlot.isVisible && !initialSlot.isActive
              ? Math.max(0.18, initialSlot.opacity * 0.9)
              : 0;

          return (
            <circle
              key={`tick-${service.id}`}
              ref={(el) => {
                tickRefs.current[index] = el;
              }}
              cx={arcFocalX + initialSlot.xPx}
              cy={centerY + initialSlot.yPx}
              r={isCompactStage ? 1.75 : 2.25}
              fill="#9A805D"
              fillOpacity={initialTickOpacity}
            />
          );
        })}
      </svg>

      {/* Camada de posicionamento contínuo dos 13 procedimentos ao longo do arco */}
      <div
        data-testid="services-arc-track"
        className="relative h-full w-full"
      >
        {services.map((service, index) => {
          const initialSlot = computeServiceArcSlot({
            itemIndex: index,
            activeProgress: latestProgressRef.current,
            totalItems: services.length,
            preset,
          });

          return (
            <article
              key={service.id}
              ref={(el) => {
                itemRefs.current[index] = el;
              }}
              data-testid={`service-arc-item-${service.number}`}
              data-service-id={service.id}
              data-service-number={service.number}
              data-service-name={service.name}
              data-service-price={service.price}
              data-service-duration={service.duration}
              data-active={initialSlot.isActive ? 'true' : 'false'}
              aria-hidden={!initialSlot.isVisible}
              className="pointer-events-none absolute right-0 top-1/2 will-change-transform"
              style={{
                left: `${textBaseLeft}px`,
                opacity: initialSlot.opacity,
                zIndex: initialSlot.isActive ? 20 : 10,
                transform: `translate3d(${initialSlot.xPx}px, calc(-50% + ${initialSlot.yPx}px), 0) rotate(${initialSlot.tiltDeg}deg) scale(${initialSlot.scale})`,
                transformOrigin: 'left center',
              }}
            >
              <h3
                className={`pr-1 font-serif font-semibold tracking-[-0.02em] text-[#F5EFE6] text-balance ${SERVICE_NAME_CLASS[viewportProfile]}`}
              >
                {service.name}
              </h3>
            </article>
          );
        })}
      </div>
    </div>
  );
  }),
);
