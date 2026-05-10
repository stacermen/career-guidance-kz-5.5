import { Download, Share2, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { BigFiveBars } from '../components/Charts/BigFiveBars'
import { HollandRadar } from '../components/Charts/HollandRadar'
import { ChatWidget } from '../components/ChatWidget'
import { RecommendationCard } from '../components/RecommendationCard'
import { useResults } from '../hooks/useResults'
import { useTestStore } from '../stores/testStore'

const cities = ['All', 'Алматы', 'Астана', 'Шымкент', 'Қарағанды', 'Павлодар']
const categories = ['All', 'IT', 'Engineering', 'Medicine', 'Economics', 'Law', 'Pedagogy', 'Arts']

export function ResultsPage() {
  const { sessionId } = useParams()
  const { data, loading, error } = useResults(sessionId)
  const profile = useTestStore((state) => state.profile)
  const [city, setCity] = useState('All')
  const [category, setCategory] = useState('All')
  const [sort, setSort] = useState('score')
  const [showAll, setShowAll] = useState(false)

  const recommendations = useMemo(() => {
    const items = data?.recommendations || []
    return items
      .filter((item) => city === 'All' || item.specialization.university?.city === city)
      .filter((item) => category === 'All' || item.specialization.category === category)
      .sort((a, b) => (sort === 'grant' ? Number(b.specialization.grant_available) - Number(a.specialization.grant_available) : b.match_score - a.match_score))
  }, [category, city, data, sort])

  if (loading) return <section className="container-page py-16"><div className="card h-96 animate-pulse" /></section>
  if (error || !data) return <section className="container-page py-16"><div className="card p-8 text-red-600">{error || 'Результат не найден'}</div></section>

  const holland = data.raw_scores['holland'] as Record<string, number>
  const bigFive = data.raw_scores['big-five'] as Record<string, number>
  const visible = showAll ? recommendations : recommendations.slice(0, 12)

  return (
    <div className="container-page py-10">
      <section className="card overflow-hidden p-8">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <div className="flex items-center gap-4">
              <div className="grid h-20 w-20 place-items-center rounded-3xl bg-primary text-3xl font-extrabold text-white">
                {(profile?.name || 'У').slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p className="text-slate-500">{profile?.name || 'Ваш профиль'}</p>
                <h1 className="text-4xl font-extrabold">Ваш психологический портрет</h1>
              </div>
            </div>
            <div className="mt-6 rounded-3xl bg-indigo-50 p-5 dark:bg-indigo-950">
              <p className="text-sm font-bold text-primary">Код Холланда</p>
              <p className="mt-1 text-6xl font-extrabold">{data.raw_scores.holland_code as string}</p>
            </div>
            <p className="mt-6 text-lg leading-8 text-slate-700 dark:text-slate-300">{data.ai_analysis.personality_summary}</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="card p-4">
              <h2 className="font-bold">RIASEC</h2>
              <HollandRadar scores={holland} />
            </div>
            <div className="card p-4">
              <h2 className="mb-5 font-bold">Big Five</h2>
              <BigFiveBars scores={bigFive} />
            </div>
          </div>
        </div>
      </section>

      <section className="py-12">
        <h2 className="text-3xl font-extrabold">Ваши сильные стороны</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-5">
          {data.ai_analysis.strengths.map((strength) => (
            <div key={strength} className="card p-5">
              <Sparkles className="text-accent" />
              <h3 className="mt-4 font-bold">{strength}</h3>
            </div>
          ))}
        </div>
      </section>

      <section className="py-6">
        <h2 className="text-3xl font-extrabold">Университеты и специальности для вас</h2>
        <div className="sticky top-16 z-20 mt-6 grid gap-3 rounded-3xl border border-slate-200 bg-white/90 p-4 backdrop-blur dark:border-white/10 dark:bg-slate-950/90 md:grid-cols-3">
          <select className="input" value={city} onChange={(event) => setCity(event.target.value)} aria-label="Фильтр города">
            {cities.map((item) => <option key={item} value={item}>{item === 'All' ? 'Все города' : item}</option>)}
          </select>
          <select className="input" value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Фильтр направления">
            {categories.map((item) => <option key={item} value={item}>{item === 'All' ? 'Все направления' : item}</option>)}
          </select>
          <select className="input" value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Сортировка">
            <option value="score">По совпадению</option>
            <option value="grant">По наличию грантов</option>
          </select>
        </div>
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {visible.map((recommendation) => <RecommendationCard key={recommendation.id} recommendation={recommendation} />)}
        </div>
        {!showAll && recommendations.length > 12 && (
          <button className="btn-secondary mx-auto mt-8 flex" onClick={() => setShowAll(true)}>Показать ещё</button>
        )}
      </section>

      <section className="grid gap-6 py-10 md:grid-cols-2">
        <div className="card p-6">
          <h2 className="text-2xl font-extrabold">Советы по обучению</h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300">{data.ai_analysis.study_tips}</p>
        </div>
        <div className="card p-6">
          <h2 className="text-2xl font-extrabold">Сохранить результат</h2>
          <div className="mt-5 flex flex-wrap gap-3">
            <a className="btn-primary" href={`${import.meta.env.VITE_API_URL || 'http://localhost:8000/api'}/results/${sessionId}/pdf`}>
              <Download className="mr-2" /> Скачать результаты
            </a>
            <button className="btn-secondary" onClick={() => navigator.clipboard.writeText(window.location.href)}>
              <Share2 className="mr-2" /> Поделиться
            </button>
          </div>
        </div>
      </section>
      {sessionId && <ChatWidget sessionId={sessionId} />}
    </div>
  )
}
