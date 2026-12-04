import type { PymeTenant, SystemRole } from '../types/erp';
import { slugifyText } from './formatters';

function setMetaTag(selector: string, attribute: string, value: string) {
  const el = document.querySelector(selector);
  if (el) {
    el.setAttribute(attribute, value);
  }
}

/**
 * Actualiza dinámicamente Título, Meta Descripción, URL Canónica, Open Graph y JSON-LD
 * en cada cambio de tienda o vista clave para máximo posicionamiento SEO.
 */
export function syncDynamicSeo(pyme: PymeTenant, role: SystemRole, isNotFound = false): void {
  if (typeof document === 'undefined') return;

  if (isNotFound) {
    document.title = 'Página no encontrada (404) | NexoPyME Chile';
    setMetaTag(
      'meta[name="description"]',
      'content',
      'La dirección solicitada no existe o fue movida. Vuelve al catálogo principal de PyMEs verificadas.'
    );
    return;
  }

  if (role === 'SUPER_ADMIN') {
    document.title = 'Consola Maestra & Gobernanza KYB | NexoPyME Chile';
    setMetaTag(
      'meta[name="description"]',
      'content',
      'Panel administrativo global de verificación KYB, respaldos, analítica y seguridad multi-tenant.'
    );
    return;
  }

  if (role === 'PYME_ADMIN') {
    document.title = `Panel Privado — ${pyme.businessName} | NexoPyME`;
    setMetaTag(
      'meta[name="description"]',
      'content',
      `Gestión comercial aislada de inventario, boletas/facturas SII e identidad de marca para ${pyme.businessName}.`
    );
    return;
  }

  const slug = slugifyText(pyme.businessName);
  const canonicalUrl = `${window.location.origin}/tienda/${slug}`;
  const title = `${pyme.businessName} en ${pyme.city} — Catálogo Oficial y Precios | NexoPyME`;
  const description = `${pyme.businessName} (${pyme.rubro} en ${pyme.city}). Compra con stock real, precios IVA incluido, Boleta o Factura SII y Garantía Legal 6 Meses.`;

  document.title = title;
  setMetaTag('meta[name="description"]', 'content', description);
  setMetaTag('meta[property="og:title"]', 'content', title);
  setMetaTag('meta[property="og:description"]', 'content', description);
  setMetaTag('meta[property="og:url"]', 'content', canonicalUrl);
  setMetaTag('meta[name="theme-color"]', 'content', pyme.accentColor || '#0f172a');

  const canonicalEl = document.getElementById('canonical-link');
  if (canonicalEl) {
    canonicalEl.setAttribute('href', canonicalUrl);
  }

  const schemaEl = document.getElementById('schema-jsonld');
  if (schemaEl) {
    schemaEl.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: pyme.businessName,
      legalName: pyme.razonSocial,
      taxID: pyme.rutEmpresa,
      description: pyme.rubro,
      telephone: pyme.branchManagerPhone,
      email: pyme.ownerEmail,
      url: canonicalUrl,
      priceRange: '$$',
      address: {
        '@type': 'PostalAddress',
        streetAddress: pyme.address,
        addressLocality: pyme.city,
        addressCountry: 'CL',
      },
    });
  }
}
