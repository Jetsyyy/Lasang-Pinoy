import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import type { RecipeCard as RecipeCardData } from '@lasang-pinoy/shared';
import { pick, placeLabel } from '../lib/content';
import { Badge } from './Badge';
import { LeafEdge } from './Card';
import { DessertArt } from './DessertArt';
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
  const reduce = useReducedMotion();
  const name = pick(i18n.language, recipe.nameEn, recipe.nameFil);

  return (
    <motion.article
      whileHover={reduce ? undefined : { y: -4 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      className="group relative flex flex-col overflow-hidden rounded-[var(--radius-card)] bg-niyog-50 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-lift)]"
    >
      <LeafEdge className="text-pandan" />
      <DessertArt category={recipe.category.slug} className="h-44" />
      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex flex-wrap gap-1.5">
          <Badge tone="ube">{placeLabel(recipe) ?? t('recipe.nationwide')}</Badge>
          {recipe.isTested && <Badge tone="pandan">{t('recipe.tested')}</Badge>}
        </div>
        <h3 className="font-serif text-[22px] leading-tight font-bold">
          <Link
            to={`/recipes/${recipe.slug}`}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none group-has-[:focus-visible]:underline"
          >
            {name}
          </Link>
        </h3>
        <p className="text-sm text-kape-muted">
          {pick(i18n.language, recipe.category.nameEn, recipe.category.nameFil)} ·{' '}
          {duration(recipe.totalMinutes)} · {t(`difficulty.${recipe.difficulty}`)}
        </p>
        {footer}
      </div>
    </motion.article>
  );
}
