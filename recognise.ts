// A small text classifier, trained by train.mjs and bundled with the page. Nothing is sent out.
// Each term holds one character per class: weight = code - 80, in twentieths.
export type Model = { digest: string; classes: string[]; terms: Record<string, string> }
// Single characters and neighbouring pairs, so no word segmentation is needed.
export function grams(text: string): string[] {
  const runs = text.match(/\p{Script=Han}+/gu) ?? []
  const out = new Set<string>()
  for (const run of runs)
    for (let i = 0; i < run.length; i++) {
      out.add(run[i]!)
      if (i + 1 < run.length) out.add(run.slice(i, i + 2))
    }
  return [...out]
}
// Classes with their probability, most likely first.
export function load({ classes, terms }: Pick<Model, 'classes' | 'terms'>) {
  return (text: string): [string, number][] => {
    const found = grams(text)
    const norm = (found.length || 1) ** -0.5 / 20
    const rows = ['', ...found].map((g) => (Object.hasOwn(terms, g) ? terms[g]! : ''))
    const score = classes.map(
      (_, k) => rows.reduce((n, row) => n + (row ? row.charCodeAt(k) - 80 : 0), 0) * norm,
    )
    const top = Math.max(...score)
    const e = score.map((x) => Math.exp(x - top))
    const sum = e.reduce((a, b) => a + b)
    return classes.map((c, k): [string, number] => [c, e[k]! / sum]).sort((a, b) => b[1] - a[1])
  }
}
