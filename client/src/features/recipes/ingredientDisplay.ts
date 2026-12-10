import type { TFunction } from 'i18next';
import type { RecipeIngredient, UnitSystem } from '@lasang-pinoy/shared';
import { pick } from '../../lib/content';
import { formatDecimal, formatQuantity, scale } from '../../lib/units';

export interface DisplayIngredient {
  id: number;
  slug: string;
  amount: string;
  name: string;
  note: string | null;
  conversionNote: string | null;
}

export interface IngredientGroup {
  label: string | null;
  items: DisplayIngredient[];
}

/** Turns stored base quantities into what the reader sees, for their units and servings. */
export function displayIngredients(
  items: RecipeIngredient[],
  opts: { system: UnitSystem; baseServings: number; servings: number; lang: string; t: TFunction },
): IngredientGroup[] {
  const { system, baseServings, servings, lang, t } = opts;
  const groups: IngredientGroup[] = [];

  for (const item of items) {
    const label = pick(lang, item.groupLabelEn, item.groupLabelFil);
    let group = groups.at(-1);
    if (!group || group.label !== label) {
      group = { label, items: [] };
      groups.push(group);
    }

    const ing = item.ingredient;
    const baseName = pick(lang, ing.nameEn, ing.nameFil);
    const name =
      ing.localName && !baseName.toLowerCase().includes(ing.localName.toLowerCase())
        ? `${baseName} (${ing.localName})`
        : baseName;

    let amount: string;
    let conversionNote: string | null = null;
    if (item.quantityBase === null) {
      amount = t('recipe.toTaste');
    } else {
      const q = formatQuantity(
        scale(item.quantityBase, baseServings, servings),
        item.baseUnit,
        system,
        ing.densityGPerMl,
      );
      const count = q.unit === 'piece' || q.unit === 'cup' ? q.exactValue : 1;
      const unit = t(`units.${q.unit}`, { count: count > 1 ? 2 : 1 });
      amount = q.notes.includes('pinch') ? t('recipe.pinch') : `${q.amount} ${unit}`;
      if (q.notes.includes('piece-rounded')) {
        conversionNote = t('recipe.notes.piece-rounded', { exact: formatDecimal(q.exactValue) });
      } else if (q.notes.includes('no-density')) {
        conversionNote = t('recipe.notes.no-density');
      }
    }

    group.items.push({
      id: item.id,
      slug: ing.slug,
      amount,
      name,
      note: pick(lang, item.note, item.noteFil),
      conversionNote,
    });
  }
  return groups;
}
