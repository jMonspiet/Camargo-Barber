/**
 * Montagem escalonada das seções abaixo da dobra.
 *
 * Montar a página inteira no primeiro quadro custava ~2 s de estilo + layout num celular
 * intermediário (tudo de uma vez, travando a abertura). Aqui cada seção entra numa fila e é
 * montada sozinha num momento ocioso do navegador, uma por vez, logo depois da primeira pintura.
 * Nada é removido: as seções só deixam de chegar todas no mesmo quadro.
 */

type Task = () => void;

const queue: Task[] = [];
const releaseListeners = new Set<Task>();
let pumpScheduled = false;
let firstPaintPassed = false;
let releasedAll = false;

const IDLE_TIMEOUT_MS = 500;
const FALLBACK_DELAY_MS = 90;

function scheduleIdle(callback: () => void) {
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(callback, { timeout: IDLE_TIMEOUT_MS });
  } else {
    window.setTimeout(callback, FALLBACK_DELAY_MS);
  }
}

function pump() {
  pumpScheduled = false;
  const next = queue.shift();
  next?.();
  // Uma seção por vez: a próxima só depois do quadro em que esta foi montada.
  if (queue.length > 0) {
    window.requestAnimationFrame(() => schedulePump());
  }
}

function schedulePump() {
  if (pumpScheduled || queue.length === 0) return;
  if (!firstPaintPassed) {
    pumpScheduled = true;
    // Espera a primeira pintura (rAF + tarefa seguinte) antes de começar.
    window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        firstPaintPassed = true;
        pumpScheduled = false;
        schedulePump();
      }, 0);
    });
    return;
  }
  pumpScheduled = true;
  scheduleIdle(pump);
}

/** Coloca a montagem de uma seção na fila. Devolve a função que a retira da fila. */
export function enqueueDeferredMount(task: Task): () => void {
  if (typeof window === 'undefined') {
    task();
    return () => {};
  }
  queue.push(task);
  schedulePump();
  return () => {
    const index = queue.indexOf(task);
    if (index >= 0) queue.splice(index, 1);
  };
}

export function isDeferredReleased(): boolean {
  return releasedAll;
}

export function subscribeDeferredRelease(listener: Task): () => void {
  releaseListeners.add(listener);
  return () => releaseListeners.delete(listener);
}

/** Monta já todas as seções que ainda estão na fila (ex.: antes de pular para uma âncora). */
export function releaseAllDeferredSections() {
  if (releasedAll) return;
  releasedAll = true;
  queue.length = 0;
  releaseListeners.forEach((listener) => listener());
  releaseListeners.clear();
}

const ANCHOR_TOLERANCE_PX = 4;
const MAX_ANCHOR_CORRECTIONS = 3;

/**
 * Corrige o destino ao fim da rolagem: as seções no caminho (content-visibility, montagem
 * escalonada, imagens) só ganham a altura real quando aparecem, o que desloca o alvo.
 */
function correctAnchorAfterScroll(target: HTMLElement, corrections = 0) {
  const settle = () => {
    const offset = target.getBoundingClientRect().top;
    if (Math.abs(offset) > ANCHOR_TOLERANCE_PX && corrections < MAX_ANCHOR_CORRECTIONS) {
      target.scrollIntoView({ behavior: 'instant', block: 'start' });
      window.requestAnimationFrame(() => correctAnchorAfterScroll(target, corrections + 1));
    }
  };
  // Safari antigo não tem 'scrollend': confere depois de um tempo fixo.
  const supportsScrollEnd = typeof (window as Window).onscrollend !== 'undefined';
  if (supportsScrollEnd) {
    window.addEventListener('scrollend', settle, { once: true });
  } else {
    globalThis.setTimeout(settle, 900);
  }
}

/**
 * Rola até uma âncora mesmo que a seção dela ainda não tenha sido montada:
 * libera as seções pendentes, espera o elemento aparecer (no máximo ~1 s) e acerta o destino.
 */
export function scrollToDeferredAnchor(id: string, behavior: ScrollBehavior = 'smooth') {
  releaseAllDeferredSections();
  let attempts = 0;
  const tryScroll = () => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior, block: 'start' });
      correctAnchorAfterScroll(target);
    } else if (attempts++ < 60) {
      window.requestAnimationFrame(tryScroll);
    }
  };
  tryScroll();
}
