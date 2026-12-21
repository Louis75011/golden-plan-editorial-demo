const STOPWORDS = new Set(
  'le la les un une des du de d l à au aux et ou en pour par sur avec sans dans est sont vous votre vos nous notre je j me mon ma mes que qui quoi quel quelle quels quelles ce cet cette ces il elle on y a as avez ai pas ne plus moins se sa son ses leur leurs comme est-ce combien comment'.split(
    ' ',
  ),
)

/** Lowercase, strip accents and punctuation, drop stopwords. */
export function normalize(term: string): string | null {
  const t = term
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]/g, '')
  if (t.length < 2 || STOPWORDS.has(t)) return null
  // Light French stemming: plural "s" / "x".
  return t.length > 4 ? t.replace(/(s|x)$/, '') : t
}
