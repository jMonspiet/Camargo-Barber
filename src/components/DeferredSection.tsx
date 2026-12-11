import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  enqueueDeferredMount,
  isDeferredReleased,
  subscribeDeferredRelease,
} from '../utils/deferredMount';

interface DeferredSectionProps {
  children: ReactNode;
  /** Altura reservada até a seção montar (evita a página "pular" durante a rolagem). */
  placeholderMinHeight: string;
  /** Cor do espaço reservado, para combinar com a seção que vai entrar. */
  placeholderClassName?: string;
}

/** Distância antes da tela em que a seção monta na hora, mesmo fora da fila. */
const NEAR_VIEWPORT_MARGIN = '700px 0px';

/**
 * Monta a seção num momento ocioso logo após a primeira pintura (veja `deferredMount`),
 * ou imediatamente se o visitante rolar até perto dela antes disso.
 */
export function DeferredSection({
  children,
  placeholderMinHeight,
  placeholderClassName = '',
}: DeferredSectionProps) {
  const [isMounted, setIsMounted] = useState(
    () => typeof window === 'undefined' || isDeferredReleased(),
  );
  const placeholderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isMounted) return;
    const mount = () => setIsMounted(true);
    const leaveQueue = enqueueDeferredMount(mount);
    const unsubscribe = subscribeDeferredRelease(mount);

    let observer: IntersectionObserver | null = null;
    const placeholder = placeholderRef.current;
    if (placeholder && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) mount();
        },
        { rootMargin: NEAR_VIEWPORT_MARGIN },
      );
      observer.observe(placeholder);
    }

    return () => {
      leaveQueue();
      unsubscribe();
      observer?.disconnect();
    };
  }, [isMounted]);

  if (isMounted) return <>{children}</>;
  return (
    <div
      ref={placeholderRef}
      aria-hidden="true"
      className={placeholderClassName}
      style={{ minHeight: placeholderMinHeight }}
    />
  );
}
