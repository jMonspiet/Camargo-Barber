import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidGoogleMapsDirectionsUrl,
  shouldAutoPlayLocationVideo,
} from './locationVideo';
import { STUDIO_ASSETS, STUDIO_COPY, STUDIO_LINKS } from './studioConfig';

test('location video autoplays only when visible, not manually paused, not ended, and reduced-motion is off', () => {
  assert.equal(
    shouldAutoPlayLocationVideo({
      isInViewport: true,
      userPaused: false,
      hasEnded: false,
      prefersReducedMotion: false,
    }),
    true,
  );

  assert.equal(
    shouldAutoPlayLocationVideo({
      isInViewport: false,
      userPaused: false,
      hasEnded: false,
      prefersReducedMotion: false,
    }),
    false,
  );

  assert.equal(
    shouldAutoPlayLocationVideo({
      isInViewport: true,
      userPaused: true,
      hasEnded: false,
      prefersReducedMotion: false,
    }),
    false,
  );

  assert.equal(
    shouldAutoPlayLocationVideo({
      isInViewport: true,
      userPaused: false,
      hasEnded: true,
      prefersReducedMotion: false,
    }),
    false,
  );

  assert.equal(
    shouldAutoPlayLocationVideo({
      isInViewport: true,
      userPaused: false,
      hasEnded: false,
      prefersReducedMotion: true,
    }),
    false,
  );
});

test('location section preserves exact address, directions link, and attached video/poster assets', () => {
  assert.equal(isValidGoogleMapsDirectionsUrl(STUDIO_LINKS.directions), true);
  assert.equal(
    STUDIO_ASSETS.locationVideo,
    '/assets/aistudio/snapinsta-1796144267493_da2ce888.mp4',
  );
  assert.equal(
    STUDIO_ASSETS.locationPoster,
    '/assets/aistudio/studio7_location_poster.jpg',
  );
  assert.equal(STUDIO_COPY.locationSection.addressLine1, 'Marechal Deodoro, 673');
  assert.equal(STUDIO_COPY.locationSection.addressLine2, 'Dom Pedrito — RS');
  assert.equal(STUDIO_COPY.locationSection.postalCode, 'CEP 96450-000');
});
