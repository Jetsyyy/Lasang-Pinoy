import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Seo } from '../components/Seo';
import { DessertPhoto } from '../components/immersive/DessertPhoto';
import { allPhotos } from '../features/photos/photos';
import { CUTOUTS } from '../features/showcase/cutouts.generated';

/** Attribution for every photo, as the Creative Commons licenses require. */
export default function CreditsPage() {
  const { t } = useTranslation();
  const photos = allPhotos();
  return (
    <div className="bg-niyog px-4 pt-36 pb-20 sm:px-8">
      <Seo title={t('credits.title')} description={t('credits.intro')} path="/credits" />
      <div className="mx-auto max-w-5xl">
        <p className="eyebrow text-latik-700">{t('nav.credits')}</p>
        <h1 className="font-display mt-3 text-[clamp(3rem,7vw,5.5rem)]">{t('credits.title')}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-kape-muted">
          {t('credits.intro')}
        </p>
        <ul className="mt-14 divide-y divide-niyog-300 border-y border-niyog-300">
          {photos.map(([slug, p]) => (
            <li key={slug} className="flex items-center gap-5 py-4">
              <div className="photo-frame size-20 flex-none">
                <DessertPhoto slug={slug} name={p.title} decorative sizes="80px" />
              </div>
              <div className="min-w-0 text-[15px] leading-relaxed">
                <p>
                  <Link
                    to={`/recipes/${slug}`}
                    className="font-semibold underline-offset-4 hover:underline"
                  >
                    {p.title}
                  </Link>{' '}
                  <span className="text-kape-muted">{t('credits.by', { author: p.author })}</span>
                </p>
                <p className="text-kape-muted">
                  {p.licenseUrl ? (
                    <a
                      href={p.licenseUrl}
                      className="underline underline-offset-4"
                      rel="license noopener"
                    >
                      {p.license}
                    </a>
                  ) : (
                    p.license
                  )}
                  {p.modified && ` · ${t('credits.modified')}`}
                  {CUTOUTS[slug] && ` · ${t('credits.cutout')}`}
                  {' · '}
                  <a href={p.source} className="underline underline-offset-4" rel="noopener">
                    {t('credits.source')}
                  </a>
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
