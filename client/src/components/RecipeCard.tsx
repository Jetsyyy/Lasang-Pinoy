import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { RecipeCard as RecipeCardData } from '@lasang-pinoy/shared';
import { pick, placeLabel } from '../lib/content';
import { DessertPhoto } from './immersive/DessertPhoto';
import { Tilt } from './immersive/Tilt';
import { useDuration } from './RecipeMeta';

/**
 * A dessert as a printed photograph that tilts toward the pointer; its name and province
 * float above the photo in 3D.
 */
export function RecipeCard({
  recipe,
  footer,
  sizes = '(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw',
}: {
  recipe: RecipeCardData;
  footer?: ReactNode;
  sizes?: string;
}) {
  const { t, i18n } = useTranslation();
  const duration = useDuration();
  const name = pick(i18n.language, recipe.nameEn, recipe.nameFil);

  return (
    <article className="group relative flex h-full flex-col gap-3">
      <Tilt>
        <div className="photo-frame aspect-[4/5]">
          <DessertPhoto
            slug={recipe.slug}
            name={name}
            decorative
            sizes={sizes}
            className="transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgb(15_9_6/0.92))]"
          />
          <span className="depth-1 absolute top-3 right-3 rounded-sm bg-gabi/75 px-2 py-1 text-[12px] font-semibold tracking-wide text-capiz backdrop-blur-sm">
            {duration(recipe.totalMinutes)}
          </span>
          <div className="depth-1 absolute inset-x-0 bottom-0 p-5 text-white">
            <p className="eyebrow text-mangga-200">
              {placeLabel(recipe) ?? t('recipe.nationwide')}
            </p>
            <h3 className="font-display mt-2 text-[clamp(1.7rem,2.6vw,2.2rem)]">
              <Link
                to={`/recipes/${recipe.slug}`}
                className="after:absolute after:inset-0 after:z-10 after:content-[''] focus-visible:outline-none"
              >
                {name}
              </Link>
            </h3>
            <p className="mt-2 text-[13px] text-capiz/85">
              {pick(i18n.language, recipe.category.nameEn, recipe.category.nameFil)}
              <span aria-hidden="true"> · </span>
              {t(`difficulty.${recipe.difficulty}`)}
              {recipe.isTested && (
                <>
                  <span aria-hidden="true"> · </span>
                  {t('recipe.tested')}
                </>
              )}
            </p>
          </div>
        </div>
      </Tilt>
      {/* Keyboard focus ring for the whole card (the link's own outline is hidden). */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-1.5 hidden rounded-md outline-3 outline-mangga group-has-[:focus-visible]:block"
      />
      {footer && <div className="relative z-20">{footer}</div>}
    </article>
  );
}
