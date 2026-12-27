import { cacheLife, cacheTag } from 'next/cache';

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ??
  'http://localhost:3000';

export const siteConfig = {
  name: 'ClaveVault',
  shortName: 'ClaveVault',
  description:
    'Gestor de contraseñas local y seguro. Almacena, organiza y protege tus credenciales con cifrado en el navegador, sin enviar datos a servidores.',
  url: siteUrl,
  locale: 'es_ES',
  keywords: [
    'gestor de contraseñas',
    'contraseñas locales',
    'cifrado',
    'bóveda de credenciales',
    'offline',
    'privacidad',
  ],
} as const;

export async function getCachedSiteConfig() {
  'use cache';
  cacheLife('max');
  cacheTag('site-config');

  return siteConfig;
}

export async function getCachedSitemapEntries() {
  'use cache';
  cacheLife('days');
  cacheTag('sitemap', 'site-config');

  const config = await getCachedSiteConfig();
  const lastModified = new Date();

  return [
    {
      url: config.url,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 1,
    },
    {
      url: `${config.url}/offline`,
      lastModified,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    },
  ];
}
