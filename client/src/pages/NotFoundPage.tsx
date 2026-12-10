import { useTranslation } from 'react-i18next';
import { ButtonLink } from '../components/Button';
import { Seo } from '../components/Seo';

export default function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center gap-5 px-4 py-24 text-center">
      <Seo title="404" description={t('notFound.body')} path="/404" />
      <meta name="robots" content="noindex" />
      <svg viewBox="0 0 120 120" className="size-32" aria-hidden="true">
        <circle cx="60" cy="60" r="54" fill="#E9D6B4" stroke="#A47148" strokeWidth="5" />
        <circle
          cx="60"
          cy="60"
          r="44"
          fill="none"
          stroke="#C9A97A"
          strokeWidth="1.5"
          strokeDasharray="4 5"
        />
        <circle cx="44" cy="52" r="3" fill="#C9A97A" />
        <circle cx="70" cy="70" r="2.5" fill="#C9A97A" />
      </svg>
      <h1 className="text-3xl font-black sm:text-4xl">{t('notFound.title')}</h1>
      <p className="text-lg text-kape-muted">{t('notFound.body')}</p>
      <ButtonLink to="/" size="lg">
        {t('notFound.home')}
      </ButtonLink>
    </section>
  );
}
