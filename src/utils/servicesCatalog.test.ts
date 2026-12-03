import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SERVICE_ARC_PRESETS,
  STUDIO_SERVICES,
  computeServiceArcSlot,
  computeShortestArcOffset,
  resolveActiveServiceIndex,
  resolveServicesViewportProfile,
  splitServicePrice,
  type ServicesViewportProfile,
} from './servicesCatalog';
import {
  clampServiceProgress,
  computeDampedPosition,
  computeTargetScrollYForIndex,
  computeTrackHeightCss,
  easeInOutCubic,
  getNearestServiceIndex,
} from './servicesScroll';

test('STUDIO_SERVICES contains all 13 services with exact names, prices, and durations', () => {
  assert.equal(STUDIO_SERVICES.length, 13);

  const expected = [
    ['01', 'Corte Cabelo', 'R$ 35,00', '40 min'],
    ['02', 'Cabelo + barba', 'R$ 60,00', '1h'],
    ['03', 'Cabelo + barba + sobrancelha', 'R$ 65,00', '1h 10min'],
    ['04', 'Corte militar', 'R$ 25,00', '30 min'],
    ['05', 'Barba completa', 'R$ 30,00', '40 min'],
    ['06', 'Barba Expressa (só máquina)', 'R$ 25,00', '30 min'],
    ['07', 'Sobrancelha', 'R$ 10,00', '10 min'],
    ['08', 'Contorno', 'R$ 15,00', '10 min'],
    ['09', 'Corte + Sobrancelha', 'R$ 45,00', '45 min'],
    ['10', 'Depilação nasal', 'R$ 20,00', '15 min'],
    ['11', 'Barba + Contorno', 'R$ 45,00', '40 min'],
    ['12', 'Pigmentação Barba', 'R$ 20,00', '20 min'],
    ['13', 'Pigmentação Cabelo', 'R$ 25,00', '20 min'],
  ] as const;

  STUDIO_SERVICES.forEach((service, index) => {
    const [number, name, price, duration] = expected[index];
    assert.equal(service.number, number);
    assert.equal(service.name, name);
    assert.equal(service.price, price);
    assert.equal(service.duration, duration);
  });
});

test('splitServicePrice separates currency prefix and numeric amount cleanly', () => {
  assert.deepEqual(splitServicePrice('R$ 35,00'), {
    currency: 'R$',
    amount: '35,00',
  });
});

test('computeShortestArcOffset wraps indices around the 13-item ring when needed', () => {
  assert.equal(computeShortestArcOffset(0, 0, 13), 0);
  assert.equal(computeShortestArcOffset(1, 0, 13), 1);
  assert.equal(computeShortestArcOffset(12, 0, 13), -1);
  assert.equal(computeShortestArcOffset(11, 0, 13), -2);
  assert.equal(computeShortestArcOffset(0, 12, 13), 1);
});

test('resolveServicesViewportProfile maps 390, 768, 1024, 1280, and 1440px to dedicated profiles', () => {
  assert.equal(resolveServicesViewportProfile(390), 'mobile');
  assert.equal(resolveServicesViewportProfile(639), 'mobile');
  assert.equal(resolveServicesViewportProfile(640), 'tabletPortrait');
  assert.equal(resolveServicesViewportProfile(768), 'tabletPortrait');
  assert.equal(resolveServicesViewportProfile(1023), 'tabletPortrait');
  assert.equal(resolveServicesViewportProfile(1024), 'tabletLandscape');
  assert.equal(resolveServicesViewportProfile(1199), 'tabletLandscape');
  assert.equal(resolveServicesViewportProfile(1200), 'laptop');
  assert.equal(resolveServicesViewportProfile(1280), 'laptop');
  assert.equal(resolveServicesViewportProfile(1400), 'desktopWide');
  assert.equal(resolveServicesViewportProfile(1440), 'desktopWide');
});

test('all 5 breakpoint arc presets preserve safe top, bottom, and left clearances without clipping', () => {
  const profiles: ServicesViewportProfile[] = [
    'mobile',
    'tabletPortrait',
    'tabletLandscape',
    'laptop',
    'desktopWide',
  ];

  for (const profile of profiles) {
    const preset = SERVICE_ARC_PRESETS[profile];
    const centerY = preset.stageHeightPx / 2;

    const upperSlot = computeServiceArcSlot({
      itemIndex: 7,
      activeProgress: 5,
      totalItems: 13,
      preset,
    });
    const lowerSlot = computeServiceArcSlot({
      itemIndex: 3,
      activeProgress: 5,
      totalItems: 13,
      preset,
    });

    // At ±2 steps, text center must sit >= 30px away from top/bottom stage edges and inside left edge
    assert.ok(
      centerY + upperSlot.yPx >= 30,
      `${profile} top clearance too small: ${centerY + upperSlot.yPx}`,
    );
    assert.ok(
      centerY + lowerSlot.yPx <= preset.stageHeightPx - 30,
      `${profile} bottom clearance too small`,
    );
    assert.ok(
      preset.arcFocalX + upperSlot.xPx >= 0,
      `${profile} tick clipped on left edge`,
    );

    const arcEndRad = (preset.arcHalfSpanDeg * Math.PI) / 180;
    const arcDropX = preset.radiusPx * (1 - Math.cos(arcEndRad));
    assert.ok(
      preset.arcFocalX - arcDropX >= 0,
      `${profile} decorative arc clipped on left edge`,
    );
  }
});

test('computeServiceArcSlot follows left-hub ArcCardCarousel geometry from 1st to 13th without infinite wrapping', () => {
  const firstAtStart = computeServiceArcSlot({
    itemIndex: 0,
    activeProgress: 0,
    totalItems: 13,
    preset: SERVICE_ARC_PRESETS.desktopWide,
  });
  assert.equal(firstAtStart.isActive, true);
  assert.equal(firstAtStart.xPx, 0);
  assert.equal(firstAtStart.yPx, 0);
  assert.equal(firstAtStart.tiltDeg, 0);
  assert.equal(firstAtStart.opacity, 1);
  assert.equal(firstAtStart.scale, 1);

  const secondAtStart = computeServiceArcSlot({
    itemIndex: 1,
    activeProgress: 0,
    totalItems: 13,
    preset: SERVICE_ARC_PRESETS.desktopWide,
  });
  assert.equal(secondAtStart.isActive, false);
  assert.ok(secondAtStart.yPx < 0);
  assert.ok(secondAtStart.xPx < 0);
  assert.ok(secondAtStart.tiltDeg < 0);
  assert.equal(secondAtStart.isVisible, true);

  const lastAtStart = computeServiceArcSlot({
    itemIndex: 12,
    activeProgress: 0,
    totalItems: 13,
    preset: SERVICE_ARC_PRESETS.desktopWide,
  });
  assert.equal(lastAtStart.isVisible, false);
  assert.equal(lastAtStart.opacity, 0);

  const fifthAtSix = computeServiceArcSlot({
    itemIndex: 4,
    activeProgress: 5,
    totalItems: 13,
    preset: SERVICE_ARC_PRESETS.desktopWide,
  });
  assert.equal(fifthAtSix.offset, -1);
  assert.ok(fifthAtSix.yPx > 0);
  assert.ok(fifthAtSix.xPx < 0);
  assert.ok(fifthAtSix.tiltDeg > 0);

  const lastAtEnd = computeServiceArcSlot({
    itemIndex: 12,
    activeProgress: 12,
    totalItems: 13,
    preset: SERVICE_ARC_PRESETS.desktopWide,
  });
  assert.equal(lastAtEnd.isActive, true);
  assert.equal(lastAtEnd.xPx, 0);
  assert.equal(lastAtEnd.yPx, 0);
  assert.equal(lastAtEnd.opacity, 1);
});

test('single active index always matches exactly one arc item and correct catalog record across all fractional steps', () => {
  for (let step = 0; step <= 120; step++) {
    const progress = step / 10;
    const activeIndex = resolveActiveServiceIndex(
      progress,
      STUDIO_SERVICES.length,
    );
    const activeSlots = STUDIO_SERVICES.map((_, itemIndex) =>
      computeServiceArcSlot({
        itemIndex,
        activeProgress: progress,
        totalItems: STUDIO_SERVICES.length,
        preset: SERVICE_ARC_PRESETS.tabletPortrait,
      }),
    );

    const activeIndexes = activeSlots
      .map((slot, idx) => (slot.isActive ? idx : -1))
      .filter((idx) => idx !== -1);

    assert.deepEqual(activeIndexes, [activeIndex]);
  }

  assert.equal(
    STUDIO_SERVICES[resolveActiveServiceIndex(10)].name,
    'Barba + Contorno',
  );
  assert.equal(
    STUDIO_SERVICES[resolveActiveServiceIndex(10)].price,
    'R$ 45,00',
  );
  assert.equal(
    STUDIO_SERVICES[resolveActiveServiceIndex(10)].duration,
    '40 min',
  );

  assert.equal(
    STUDIO_SERVICES[resolveActiveServiceIndex(11)].name,
    'Pigmentação Barba',
  );
  assert.equal(
    STUDIO_SERVICES[resolveActiveServiceIndex(11)].price,
    'R$ 20,00',
  );
  assert.equal(
    STUDIO_SERVICES[resolveActiveServiceIndex(11)].duration,
    '20 min',
  );

  assert.equal(
    STUDIO_SERVICES[resolveActiveServiceIndex(12)].name,
    'Pigmentação Cabelo',
  );
  assert.equal(
    STUDIO_SERVICES[resolveActiveServiceIndex(12)].price,
    'R$ 25,00',
  );
  assert.equal(
    STUDIO_SERVICES[resolveActiveServiceIndex(12)].duration,
    '20 min',
  );
});

test('services scroll math clamps progress, snaps nearest index, damps motion, and computes track geometry across viewports', () => {
  assert.equal(clampServiceProgress(-0.5, 13), 0);
  assert.equal(clampServiceProgress(6.4, 13), 6.4);
  assert.equal(clampServiceProgress(15, 13), 12);

  assert.equal(getNearestServiceIndex(0.49, 13), 0);
  assert.equal(getNearestServiceIndex(0.51, 13), 1);
  assert.equal(getNearestServiceIndex(11.6, 13), 12);

  const damped = computeDampedPosition(0, 4, 16.67, 48);
  assert.ok(damped > 0 && damped < 4);
  assert.equal(computeDampedPosition(3.9995, 4, 16.67, 48), 4);

  assert.equal(computeTrackHeightCss(13, 'mobile'), 'calc(100svh + 180svh)');
  assert.equal(
    computeTrackHeightCss(13, 'tabletPortrait'),
    'calc(100svh + 180svh)',
  );
  assert.equal(
    computeTrackHeightCss(13, 'tabletLandscape'),
    'calc(100svh + 204svh)',
  );
  assert.equal(computeTrackHeightCss(13, 'laptop'), 'calc(100svh + 216svh)');
  assert.equal(
    computeTrackHeightCss(13, 'desktopWide'),
    'calc(100svh + 216svh)',
  );

  assert.equal(
    computeTargetScrollYForIndex({
      targetIndex: 6,
      totalItems: 13,
      trackTopDocumentY: 1000,
      scrollableDistancePx: 2400,
    }),
    2200,
  );

  assert.equal(easeInOutCubic(0), 0);
  assert.equal(easeInOutCubic(0.5), 0.5);
  assert.equal(easeInOutCubic(1), 1);
});

test('bidirectional scroll down and return up produce deterministic symmetric arc states and target scroll positions', () => {
  const downSequence = Array.from({ length: 13 }, (_, idx) => idx);
  const upSequence = [...downSequence].reverse();

  // Simulating down then up damping convergence: same scroll position must converge to identical index & coordinates
  for (const targetIndex of upSequence) {
    let posDown = 0;
    let posUp = 12;

    for (let frame = 0; frame < 60; frame++) {
      posDown = computeDampedPosition(posDown, targetIndex, 16.67);
      posUp = computeDampedPosition(posUp, targetIndex, 16.67);
    }

    assert.equal(resolveActiveServiceIndex(posDown, 13), targetIndex);
    assert.equal(resolveActiveServiceIndex(posUp, 13), targetIndex);

    const slotDown = computeServiceArcSlot({
      itemIndex: targetIndex,
      activeProgress: posDown,
      totalItems: 13,
      preset: SERVICE_ARC_PRESETS.mobile,
    });
    const slotUp = computeServiceArcSlot({
      itemIndex: targetIndex,
      activeProgress: posUp,
      totalItems: 13,
      preset: SERVICE_ARC_PRESETS.mobile,
    });

    assert.equal(slotDown.isActive, true);
    assert.equal(slotUp.isActive, true);
    assert.equal(slotDown.xPx, slotUp.xPx);
    assert.equal(slotDown.yPx, slotUp.yPx);
  }
});
