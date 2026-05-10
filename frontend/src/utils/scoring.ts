import type { TestModule } from '../api/client'

export const hollandLetters: Record<string, string> = {
  Realistic: 'R',
  Investigative: 'I',
  Artistic: 'A',
  Social: 'S',
  Enterprising: 'E',
  Conventional: 'C',
}

export function localScore(tests: TestModule[], answers: Record<number, unknown>) {
  const totals: Record<string, Record<string, number>> = {}
  const counts: Record<string, Record<string, number>> = {}

  tests.forEach((test) => {
    totals[test.slug] = {}
    counts[test.slug] = {}
    test.questions.forEach((question) => {
      const value = answers[question.id]
      if (value === undefined) return
      if (question.question_type === 'scale' && question.options.trait) {
        const trait = question.options.trait
        const numeric = Number(value)
        const scored = question.options.reverse ? 6 - numeric : numeric
        totals[test.slug][trait] = (totals[test.slug][trait] || 0) + scored
        counts[test.slug][trait] = (counts[test.slug][trait] || 0) + 1
      }
      if (question.question_type === 'choice' && typeof value === 'string') {
        totals[test.slug][value] = (totals[test.slug][value] || 0) + 5
        counts[test.slug][value] = (counts[test.slug][value] || 0) + 1
      }
      if (question.question_type === 'ranking' && Array.isArray(value)) {
        value.forEach((trait, index) => {
          if (typeof trait !== 'string') return
          totals[test.slug][trait] = (totals[test.slug][trait] || 0) + Math.max(1, 5 - index)
          counts[test.slug][trait] = (counts[test.slug][trait] || 0) + 1
        })
      }
    })
  })

  return Object.fromEntries(
    Object.entries(totals).map(([slug, traits]) => [
      slug,
      Object.fromEntries(
        Object.entries(traits).map(([trait, total]) => [
          trait,
          Math.round((total / ((counts[slug][trait] || 1) * 5)) * 100),
        ]),
      ),
    ]),
  )
}

export function hollandCode(holland: Record<string, number>) {
  return Object.entries(holland)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([trait]) => hollandLetters[trait] || trait[0])
    .join('')
}
