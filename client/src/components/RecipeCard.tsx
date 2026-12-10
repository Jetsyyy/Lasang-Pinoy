import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { RecipeCard as RecipeCardData } from '@lasang-pinoy/shared';
import { pick, placeLabel } from '../lib/content';
import { Badge } from './Badge';
import { LeafEdge } from './Card';
import { DessertIllustration } from './fiesta/DessertIllustration';
import { useDuration } from './RecipeMeta';

export function RecipeCard({
  recipe,
  footer,
}: {
  recipe: RecipeCardData;
  footer?: React.ReactNode;
}) {
  const { t, i18n } = useTranslation();
  const duration = useDuration();
  const name = pick(i18n.language, recipe.nameEn, recipe.nameFil);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] bg-niyog-50 shadow-[var(--shadow-card)] ring-1 ring-niyog-300 transition-[translate,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      {/* The dessert served on a bilao, on a wooden table. */}
      <div className="bg-kahoy relative flex h-48 items-center justify-center overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_45%,rgb(255_210_130/0.35),transparent_70%)]"
        />
        <DessertIllustration
          slug={recipe.slug}
          category={recipe.category.slug}
          className="relative h-[92%] w-auto drop-shadow-[0_10px_12px_rgb(0_0_0/0.45)] transition-transform duration-300 group-hover:rotate-6 motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
        />
        <span className="absolute top-3 left-3 rounded-full bg-kape/80 px-2.5 py-1 text-[13px] font-semibold text-white">
          {duration(recipe.totalMinutes)}
        </span>
      </div>
      <LeafEdge className="-mt-px text-pandan" />
      <div className="flex flex-1 flex-col gap-2 p-5 pt-3">
        <div className="flex flex-wrap gap-1.5">
          <Badge tone="ube">{placeLabel(recipe) ?? t('recipe.nationwide')}</Badge>
          {recipe.isTested && <Badge tone="pandan">{t('recipe.tested')}</Badge>}
        </div>
        <h3 className="font-script text-[28px] leading-tight font-normal">
          <Link
            to={`/recipes/${recipe.slug}`}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none group-has-[:focus-visible]:underline"
          >
            {name}
          </Link>
        </h3>
        <p className="text-sm text-kape-muted">
          {pick(i18n.language, recipe.category.nameEn, recipe.category.nameFil)} ·{' '}
          {t(`difficulty.${recipe.difficulty}`)}
        </p>
        {footer}
      </div>
    </article>
  );
}
