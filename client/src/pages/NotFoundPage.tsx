import { useTranslation } from 'react-i18next';
import { ButtonLink } from '../components/Button';
import { Seo } from '../components/Seo';

export default function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <section className="on-dark grain bg-gabi-glow relative overflow-hidden text-capiz">
      <Seo title="404" description={t('notFound.body')} path="/404" />
      <meta name="robots" content="noindex" />
      <div className="relative mx-auto flex min-h-[70svh] max-w-4xl flex-col items-start justify-center gap-6 px-4 pt-36 pb-24 sm:px-8">
        <p
          aria-hidden="true"
          className="font-display text-[clamp(7rem,24vw,16rem)] leading-[0.8] tracking-tighter text-capiz/10"
        >
          404
        </p>
        <h1 className="-mt-10 font-script text-[clamp(2.25rem,6vw,4rem)] leading-tight">
          {t('notFound.title')}
        </h1>
        <p className="max-w-xl text-lg text-capiz/80">{t('notFound.body')}</p>
        <ButtonLink to="/" size="lg" variant="accent">
          {t('notFound.home')}
        </ButtonLink>
      </div>
    </section>
  );
}
