import { Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { careerApi, type University } from '../api/client'

const cities = ['All', 'Алматы', 'Астана', 'Шымкент', 'Қарағанды', 'Павлодар']
const categories = ['All', 'IT', 'Engineering', 'Medicine', 'Economics', 'Law', 'Pedagogy', 'Arts']

export function UniversitiesPage() {
  const [universities, setUniversities] = useState<University[]>([])
  const [city, setCity] = useState('All')
  const [category, setCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    careerApi.getUniversities({ city, category, search }).then(setUniversities).finally(() => setLoading(false))
  }, [category, city, search])

  return (
    <section className="container-page py-12">
      <h1 className="text-4xl font-extrabold">Университеты Казахстана</h1>
      <p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-300">Просмотрите университеты по городам и направлениям подготовки.</p>
      <div className="mt-8 grid gap-3 md:grid-cols-[1fr_220px_220px]">
        <label className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input className="input pl-11" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Поиск университета" aria-label="Поиск университета" />
        </label>
        <select className="input" value={city} onChange={(event) => setCity(event.target.value)} aria-label="Город">
          {cities.map((item) => <option key={item}>{item}</option>)}
        </select>
        <select className="input" value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Категория">
          {categories.map((item) => <option key={item}>{item}</option>)}
        </select>
      </div>
      {loading ? (
        <div className="mt-8 grid gap-5 md:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="card h-48 animate-pulse" />)}</div>
      ) : (
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {universities.map((university) => (
            <article key={university.id} className="card p-6">
              <img src={university.logo_url} alt="" className="h-14 w-14 rounded-2xl" />
              <h2 className="mt-5 text-xl font-bold">{university.name_ru}</h2>
              <p className="mt-2 text-slate-500">{university.city} · {university.specialization_count} программ</p>
              <a className="btn-secondary mt-5 px-4 py-2" href={university.website} target="_blank" rel="noreferrer">Сайт университета</a>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
