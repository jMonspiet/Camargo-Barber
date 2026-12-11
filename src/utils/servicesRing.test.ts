import test from 'node:test';
import assert from 'node:assert/strict';
import { STUDIO_SERVICES } from './servicesCatalog';
import {
  computeRingLayout,
  buildRingKeyframes,
  computeRingEdgeFade,
  hitTestRingCard,
  ringRotationFromFraction,
  ringTimeFraction,
  computeRingSlot,
  matchesServiceQuery,
  normalizeAngleDeg,
  resolveRingActiveIndex,
  resolveRingServices,
  ringStepDeg,
  rotationForIndex,
} from './servicesRing';

test('ring keeps every existing service exactly once, starting with cabelo → cabelo + barba → cabelo + barba + sobrancelha', () => {
  const ring = resolveRingServices();
  assert.equal(ring.length, STUDIO_SERVICES.length);
  assert.equal(new Set(ring.map((s) => s.id)).size, STUDIO_SERVICES.length);
  assert.deepEqual(
    ring.slice(0, 3).map((s) => s.name),
    ['Corte Cabelo', 'Cabelo + barba', 'Cabelo + barba + sobrancelha'],
  );
  // Preços e durações vêm do catálogo, sem alteração.
  for (const service of ring) {
    const original = STUDIO_SERVICES.find((s) => s.id === service.id);
    assert.ok(original);
    assert.equal(service.price, original.price);
    assert.equal(service.duration, original.duration);
  }
});

test('services missing from the ring order are appended, never dropped', () => {
  const ring = resolveRingServices(STUDIO_SERVICES, ['cabelo-barba']);
  assert.equal(ring.length, STUDIO_SERVICES.length);
  assert.equal(ring[0].id, 'cabelo-barba');
});

test('angle helpers normalize, pick the top card, and take the short way around', () => {
  assert.equal(normalizeAngleDeg(190), -170);
  assert.equal(normalizeAngleDeg(-190), 170);
  const step = ringStepDeg(13);
  assert.equal(resolveRingActiveIndex(0, 13), 0);
  assert.equal(resolveRingActiveIndex(step * 0.49, 13), 0);
  assert.equal(resolveRingActiveIndex(step * 0.51, 13), 1);
  assert.equal(resolveRingActiveIndex(-step, 13), 12);
  assert.equal(resolveRingActiveIndex(360 + step * 2, 13), 2);

  // Do card 0 para o 12: um passo para trás, não doze para frente.
  assert.ok(Math.abs(rotationForIndex(12, 0, 13) - -step) < 1e-9);
  assert.ok(Math.abs(rotationForIndex(1, 360, 13) - (360 + step)) < 1e-9);
});

test('ring slots: top card is centered and full size, neighbours mirror each other, back of the ring is hidden', () => {
  const radius = 500;
  const step = ringStepDeg(13);
  const top = computeRingSlot({ index: 0, total: 13, rotationDeg: 0, radius });
  assert.equal(top.x, 0);
  assert.equal(top.y, 0);
  assert.equal(top.scale, 1);
  assert.equal(top.opacity, 1);

  const right = computeRingSlot({ index: 1, total: 13, rotationDeg: 0, radius });
  const left = computeRingSlot({ index: 12, total: 13, rotationDeg: 0, radius });
  assert.ok(Math.abs(right.x + left.x) < 0.02);
  assert.equal(right.y, left.y);
  assert.ok(Math.abs(right.angleDeg - step) < 1e-9);
  assert.ok(right.zIndex < top.zIndex);

  const back = computeRingSlot({ index: 6, total: 13, rotationDeg: 0, radius });
  assert.equal(back.isVisible, false);
  assert.equal(back.opacity, 0);
});

test('ring layout grows with the stage and keeps the stage taller than one card', () => {
  const phone = computeRingLayout(375);
  const tablet = computeRingLayout(768);
  const desktop = computeRingLayout(1280);
  assert.ok(phone.cardWidth < tablet.cardWidth);
  assert.ok(tablet.cardWidth < desktop.cardWidth);
  for (const layout of [phone, tablet, desktop]) {
    assert.ok(layout.stageHeight > layout.cardHeight + layout.topPadding);
  }
});

test('search matches service names ignoring accents, case and word order', () => {
  const ring = resolveRingServices();
  const find = (q: string) => ring.filter((s) => matchesServiceQuery(s, q)).map((s) => s.id);
  assert.equal(find('').length, ring.length);
  assert.ok(find('pigmentacao').includes('pigmentacao-barba'));
  assert.ok(find('PIGMENTAÇÃO').includes('pigmentacao-cabelo'));
  assert.ok(find('sobrancelha barba').includes('cabelo-barba-sobrancelha'));
  assert.ok(!find('sobrancelha barba').includes('barba-completa'));
  assert.deepEqual(find('xyz'), []);
});

test('edge fade keeps the cards near the top whole and hides them before they reach the stage bottom', () => {
  for (const width of [320, 375, 768, 1024, 1440]) {
    const layout = computeRingLayout(width);
    const top = computeRingSlot({ index: 0, total: 13, rotationDeg: 0, radius: layout.radius });
    const neighbor = computeRingSlot({ index: 1, total: 13, rotationDeg: 0, radius: layout.radius });
    assert.equal(computeRingEdgeFade(top.y, layout), 1);
    assert.ok(computeRingEdgeFade(neighbor.y, layout) > 0.8, `neighbor visible at ${width}px`);
    // topo do card na base do palco => totalmente apagado
    assert.equal(computeRingEdgeFade(layout.stageHeight - layout.topPadding, layout), 0);
    // monotônico conforme desce
    let previous = 1;
    for (let y = 0; y <= layout.stageHeight; y += 10) {
      const fade = computeRingEdgeFade(y, layout);
      assert.ok(fade <= previous + 1e-9);
      previous = fade;
    }
  }
});

test('animation fraction and rotation convert back and forth for every card', () => {
  for (const rotation of [0, 13.8, 27.69, 100, -45, 179]) {
    for (let index = 0; index < 13; index++) {
      const fraction = ringTimeFraction(index, 13, rotation);
      assert.ok(fraction >= 0 && fraction < 1);
    }
    const back = ringRotationFromFraction(ringTimeFraction(0, 13, rotation));
    assert.ok(Math.abs(normalizeAngleDeg(back - rotation)) < 1e-6, `rotation ${rotation}`);
  }
  // card no topo => metade da animação
  assert.ok(Math.abs(ringTimeFraction(3, 13, 3 * (360 / 13)) - 0.5) < 1e-9);
});

test('keyframes trace the same path as the per-frame slots', () => {
  const layout = computeRingLayout(375);
  const frames = buildRingKeyframes(layout, 13, 120);
  assert.equal(frames.length, 121);
  assert.equal(frames[0].offset, 0);
  assert.equal(frames[120].offset, 1);
  const top = frames[60]; // fração 0.5 = topo
  assert.match(top.transform, /translate3d\(-\d+(\.\d+)?px, 0\.00px, -?0\.0px\) rotate\(0\.000deg\) scale\(1\)/);
  assert.equal(top.opacity, 1);
  // pontas (fundo do anel) invisíveis
  assert.equal(frames[0].opacity, 0);
  assert.equal(frames[120].opacity, 0);
  // vizinho do topo igual ao slot calculado a cada quadro
  const step = 360 / 13;
  const neighbor = computeRingSlot({ index: 1, total: 13, rotationDeg: 0, radius: layout.radius });
  const sampleIndex = Math.round((0.5 - step / 360) * 120);
  const sampleAngle = 180 - (sampleIndex / 120) * 360;
  assert.ok(Math.abs(sampleAngle - neighbor.angleDeg) < 3.01);
});

test('tapping a card finds it, tapping the faded edge or empty space finds nothing', () => {
  const layout = computeRingLayout(375);
  const rotation = 0;
  // centro do card do topo
  assert.equal(hitTestRingCard({ point: { x: 0, y: layout.cardHeight / 2 }, total: 13, rotationDeg: rotation, layout }), 0);
  // centro do vizinho da direita
  const right = computeRingSlot({ index: 1, total: 13, rotationDeg: rotation, radius: layout.radius });
  assert.equal(hitTestRingCard({ point: { x: right.x, y: right.y + layout.cardHeight / 2 }, total: 13, rotationDeg: rotation, layout }), 1);
  // bem abaixo do palco (onde ficam o CTA e os controles): nada
  assert.equal(hitTestRingCard({ point: { x: 0, y: layout.stageHeight + 80 }, total: 13, rotationDeg: rotation, layout }), null);
});