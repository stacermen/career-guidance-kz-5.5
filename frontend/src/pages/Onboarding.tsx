import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { careerApi } from '../api/client'
import { useTestStore } from '../stores/testStore'

const levels = ['8–9 класс', '10–11 класс', 'Колледж', 'Бакалавриат', 'Гап-йер / выбираю заново']

export function OnboardingPage() {
  const navigate = useNavigate()
  const setSession = useTestStore((state) => state.setSession)
  const [name, setName] = useState('')
  const [age, setAge] = useState('')
  const [educationLevel, setEducationLevel] = useState(levels[1])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!name.trim()) {
      setError('Укажите имя, чтобы персонализировать результаты.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const session = await careerApi.createSession({
        name,
        age: age ? Number(age) : undefined,
        education_level: educationLevel,
      })
      setSession(session.session_id, { name, age: age ? Number(age) : undefined, education_level: educationLevel })
      navigate('/test')
    } catch {
      setError('Не удалось создать сессию. Попробуйте ещё раз.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="container-page grid min-h-[75vh] place-items-center py-16">
      <form onSubmit={submit} className="card w-full max-w-2xl p-8">
        <p className="font-bold text-accent">Шаг 1 из 3</p>
        <h1 className="mt-3 text-4xl font-extrabold">Расскажите немного о себе</h1>
        <p className="mt-3 text-slate-600 dark:text-slate-300">
          Эти данные нужны только для персонализации текста результатов и ссылки на вашу сессию.
        </p>
        <div className="mt-8 grid gap-5">
          <label className="grid gap-2 font-semibold">
            Имя
            <input className="input" value={name} onChange={(event) => setName(event.target.value)} placeholder="Например, Аружан" />
          </label>
          <label className="grid gap-2 font-semibold">
            Возраст (необязательно)
            <input className="input" type="number" min="10" max="80" value={age} onChange={(event) => setAge(event.target.value)} placeholder="16" />
          </label>
          <label className="grid gap-2 font-semibold">
            Текущий уровень обучения
            <select className="input" value={educationLevel} onChange={(event) => setEducationLevel(event.target.value)}>
              {levels.map((level) => (
                <option key={level}>{level}</option>
              ))}
            </select>
          </label>
        </div>
        {error && <p className="mt-4 rounded-2xl bg-red-50 p-3 text-red-700 dark:bg-red-950 dark:text-red-200">{error}</p>}
        <button type="submit" disabled={loading} className="btn-primary mt-8 w-full">
          {loading ? 'Создаём сессию...' : 'Перейти к тесту'}
        </button>
      </form>
    </section>
  )
}
