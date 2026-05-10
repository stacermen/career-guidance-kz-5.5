import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer } from 'recharts'

const names: Record<string, string> = {
  Realistic: 'R',
  Investigative: 'I',
  Artistic: 'A',
  Social: 'S',
  Enterprising: 'E',
  Conventional: 'C',
}

export function HollandRadar({ scores }: { scores: Record<string, number> }) {
  const data = Object.entries(scores).map(([trait, score]) => ({ trait: names[trait] || trait, score }))
  return (
    <div className="h-72 w-full" aria-label="Радарная диаграмма Holland Code">
      <ResponsiveContainer>
        <RadarChart data={data}>
          <PolarGrid />
          <PolarAngleAxis dataKey="trait" />
          <PolarRadiusAxis angle={90} domain={[0, 100]} />
          <Radar dataKey="score" stroke="#3730a3" fill="#3730a3" fillOpacity={0.35} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  )
}
