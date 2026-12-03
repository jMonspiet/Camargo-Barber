import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PRIVACY_POLICY_DOCUMENT,
  SITE_ROUTES,
  TERMS_OF_USE_DOCUMENT,
  formatCopyrightNotice,
  getRouteDocumentTitle,
  resolveSiteRoute,
} from './siteRoutes';
import { EXTERNAL_LINK_ATTRS, STUDIO_LINKS } from './studioConfig';

test('resolveSiteRoute maps home, /privacidade, and /termos accurately including trailing slashes', () => {
  assert.equal(resolveSiteRoute('/'), SITE_ROUTES.home);
  assert.equal(resolveSiteRoute(''), SITE_ROUTES.home);
  assert.equal(resolveSiteRoute('/privacidade'), SITE_ROUTES.privacy);
  assert.equal(resolveSiteRoute('/privacidade/'), SITE_ROUTES.privacy);
  assert.equal(resolveSiteRoute('/termos'), SITE_ROUTES.terms);
  assert.equal(resolveSiteRoute('/termos/'), SITE_ROUTES.terms);
  assert.equal(resolveSiteRoute('/rota-desconhecida'), SITE_ROUTES.home);
});

test('getRouteDocumentTitle returns distinct descriptive titles per route', () => {
  assert.match(getRouteDocumentTitle('/'), /Studio 7 Barber/);
  assert.match(getRouteDocumentTitle('/privacidade'), /Privacidade/);
  assert.match(getRouteDocumentTitle('/termos'), /Termos de Uso/);
});

test('formatCopyrightNotice dynamically reflects the active year', () => {
  const currentYear = new Date().getFullYear();
  assert.equal(
    formatCopyrightNotice(),
    `© ${currentYear} Studio 7 Barber. Todos os direitos reservados.`,
  );
  assert.equal(
    formatCopyrightNotice(2028),
    '© 2028 Studio 7 Barber. Todos os direitos reservados.',
  );
});

test('footer external channels preserve official URLs and safe new-tab attributes', () => {
  assert.equal(
    STUDIO_LINKS.instagram,
    'https://www.instagram.com/_studio7barber/',
  );
  assert.equal(
    STUDIO_LINKS.booking,
    'https://chat.inbarberapp.com/Studio7barber',
  );
  assert.equal(EXTERNAL_LINK_ATTRS.target, '_blank');
  assert.equal(EXTERNAL_LINK_ATTRS.rel, 'noopener noreferrer');
});

test('legal documents cover LGPD principles, external booking disclosure, intellectual property, and service updates without fabricated claims', () => {
  const privacyText = PRIVACY_POLICY_DOCUMENT.sections
    .flatMap((section) => [section.heading, ...section.paragraphs])
    .join(' ');
  const termsText = TERMS_OF_USE_DOCUMENT.sections
    .flatMap((section) => [section.heading, ...section.paragraphs])
    .join(' ');

  assert.match(privacyText, /13\.709\/2018/);
  assert.match(privacyText, /InBarber/i);
  assert.match(privacyText, /políticas de privacidade/i);
  assert.doesNotMatch(privacyText, /cookie/i);

  assert.match(termsText, /informativa/i);
  assert.match(termsText, /Propriedade intelectual/i);
  assert.match(termsText, /atualizados/i);
});
