import { useTranslation } from 'react-i18next';
import { ButtonLink } from '../components/Button';
import { Seo } from '../components/Seo';
import { BilaoTray, LeafLiner } from '../components/fiesta/Bilao';

export default function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center gap-5 px-4 py-24 text-center">
      <Seo title="404" description={t('notFound.body')} path="/404" />
      <meta name="robots" content="noindex" />
      {/* An empty bilao: everything's been eaten. */}
      <svg viewBox="0 0 200 200" className="size-44" aria-hidden="true">
        <BilaoTray>
          <LeafLiner rotate={-8} />
          <circle cx="82" cy="90" r="3" fill="#E8C688" />
          <circle cx="118" cy="112" r="2.5" fill="#E8C688" />
          <circle cx="104" cy="80" r="2" fill="#E8C688" />
        </BilaoTray>
      </svg>
      <h1 className="text-3xl font-black sm:text-4xl">{t('notFound.title')}</h1>
      <p className="text-lg text-kape-muted">{t('notFound.body')}</p>
      <ButtonLink to="/" size="lg">
        {t('notFound.home')}
      </ButtonLink>
    </section>
  );
}
