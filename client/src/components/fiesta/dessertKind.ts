/** Which drawing to use for a recipe: by slug, else by category. */
export type DessertKind =
  | 'flan'
  | 'halaya'
  | 'pie'
  | 'tarts'
  | 'pastillas'
  | 'espasol'
  | 'suman'
  | 'halohalo'
  | 'piaya'
  | 'napoleones'
  | 'barquillos'
  | 'calamay'
  | 'moron'
  | 'sansrival'
  | 'pastel'
  | 'puto'
  | 'inutak'
  | 'otap'
  | 'binagol'
  | 'panyalam';

const BY_SLUG: Record<string, DessertKind> = {
  'leche-flan': 'flan',
  'ube-halaya': 'halaya',
  'buko-pie': 'pie',
  'pili-tart': 'tarts',
  'pastillas-de-leche': 'pastillas',
  espasol: 'espasol',
  'suman-sa-antipolo': 'suman',
  'halo-halo': 'halohalo',
  piaya: 'piaya',
  napoleones: 'napoleones',
  barquillos: 'barquillos',
  calamay: 'calamay',
  moron: 'moron',
  'sans-rival': 'sansrival',
  'pastel-camiguin': 'pastel',
  'puto-calasiao': 'puto',
  inutak: 'inutak',
  otap: 'otap',
  binagol: 'binagol',
  panyalam: 'panyalam',
};

const BY_CATEGORY: Record<string, DessertKind> = {
  kakanin: 'suman',
  frozen: 'halohalo',
  baked: 'pie',
  minatamis: 'pastillas',
  steamed: 'puto',
  fried: 'panyalam',
};

export function dessertKind(slug: string, category?: string): DessertKind {
  return BY_SLUG[slug] ?? (category ? BY_CATEGORY[category] : undefined) ?? 'flan';
}
