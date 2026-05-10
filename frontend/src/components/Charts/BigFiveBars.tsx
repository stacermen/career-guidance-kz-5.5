const labels: Record<string, string> = {
  Openness: 'Открытость',
  Conscientiousness: 'Добросовестность',
  Extraversion: 'Экстраверсия',
  Agreeableness: 'Доброжелательность',
  Neuroticism: 'Нейротизм',
}

export function BigFiveBars({ scores }: { scores: Record<string, number> }) {
  return (
    <div className="space-y-4">
      {Object.entries(scores).map(([trait, score]) => (
        <div key={trait}>
          <div className="mb-2 flex justify-between text-sm font-semibold">
            <span>{labels[trait] || trait}</span>
            <span>{Math.round(score)}%</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
            <div className="h-full rounded-full bg-accent" style={{ width: `${score}%` }} />
          </div>
        </div>
      ))}
    </div>
  )
}
