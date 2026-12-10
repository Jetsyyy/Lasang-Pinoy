import { useTranslation } from 'react-i18next';

/** Absolute URLs are required for canonical and og: tags. */
const SITE_URL =
  (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, '') ??
  (typeof window === 'undefined' ? '' : window.location.origin);

/**
 * Per-page title, description and Open Graph tags.
 * React 19 hoists <title> and <meta> into <head> automatically.
 */
export function Seo({
  title,
  description,
  path,
  image = '/og-image.png',
  type = 'website',
}: {
  title?: string;
  description: string;
  path: string;
  image?: string;
  type?: 'website' | 'article';
}) {
  const { t, i18n } = useTranslation();
  const fullTitle = title
    ? `${title} · ${t('app.name')}`
    : `${t('app.name')} — ${t('app.tagline')}`;
  const url = `${SITE_URL}${path}`;
  const imageUrl = image.startsWith('http') ? image : `${SITE_URL}${image}`;
  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:site_name" content={t('app.name')} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={type} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:locale" content={i18n.language === 'fil' ? 'fil_PH' : 'en_PH'} />
      <meta name="twitter:card" content="summary_large_image" />
    </>
  );
}
