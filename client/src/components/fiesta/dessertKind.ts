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
  | 'panyalam'
  | 'bibingka'
  | 'putobumbong'
  | 'kutsinta'
  | 'sapinsapin'
  | 'biko'
  | 'palitaw'
  | 'maisconyelo'
  | 'bukopandan'
  | 'mangofloat'
  | 'sorbetes'
  | 'taho'
  | 'turon'
  | 'bananacue'
  | 'ensaymada'
  | 'silvanas'
  | 'brazo'
  | 'polvoron'
  | 'yema';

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
  bibingka: 'bibingka',
  'puto-bumbong': 'putobumbong',
  kutsinta: 'kutsinta',
  'sapin-sapin': 'sapinsapin',
  biko: 'biko',
  palitaw: 'palitaw',
  'mais-con-yelo': 'maisconyelo',
  'buko-pandan': 'bukopandan',
  'mango-float': 'mangofloat',
  sorbetes: 'sorbetes',
  taho: 'taho',
  turon: 'turon',
  'banana-cue': 'bananacue',
  ensaymada: 'ensaymada',
  silvanas: 'silvanas',
  'brazo-de-mercedes': 'brazo',
  polvoron: 'polvoron',
  yema: 'yema',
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
