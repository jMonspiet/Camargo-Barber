export interface LocationVideoPolicyInput {
  isInViewport: boolean;
  userPaused: boolean;
  hasEnded: boolean;
  prefersReducedMotion: boolean;
}

/**
 * Determines whether the location video may automatically begin/resume muted playback
 * when entering the visible section area.
 * - Respects manual user pause choices.
 * - Does not endlessly restart after playback ends while the visitor remains in view.
 * - Disables automatic playback when prefers-reduced-motion is active.
 */
export function shouldAutoPlayLocationVideo({
  isInViewport,
  userPaused,
  hasEnded,
  prefersReducedMotion,
}: LocationVideoPolicyInput): boolean {
  if (!isInViewport) return false;
  if (prefersReducedMotion) return false;
  if (userPaused) return false;
  if (hasEnded) return false;
  return true;
}

export function isValidGoogleMapsDirectionsUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname.includes('google.com') &&
      parsed.pathname.startsWith('/maps/dir/') &&
      parsed.searchParams.get('api') === '1' &&
      Boolean(parsed.searchParams.get('destination')?.includes('Marechal Deodoro')) &&
      Boolean(parsed.searchParams.get('destination')?.includes('673')) &&
      Boolean(parsed.searchParams.get('destination')?.includes('Dom Pedrito'))
    );
  } catch {
    return false;
  }
}
