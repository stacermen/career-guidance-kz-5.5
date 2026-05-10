import { motion } from 'framer-motion'
import { Brain, GraduationCap, MapPin, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'

export function LandingPage() {
  return (
    <div className="overflow-hidden">
      <section className="container-page grid gap-12 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex rounded-full bg-amber-100 px-4 py-2 text-sm font-bold text-amber-700 dark:bg-amber-950 dark:text-amber-300"
          >
            Claude AI + психометрия + вузы Казахстана
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-6 max-w-4xl text-5xl font-extrabold leading-tight tracking-tight sm:text-6xl"
          >
            Найдите специальность, которая подходит вашему характеру, мышлению и ценностям.
          </motion.h1>
          <p className="mt-6 max-w-2xl text-lg text-slate-600 dark:text-slate-300">
            Пройдите 5 модулей оценки и получите персональный психологический портрет, код Холланда, сильные стороны и рекомендации по университетам Казахстана.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link to="/onboarding" className="btn-primary">
              Пройти тест
            </Link>
            <Link to="/about" className="btn-secondary">
              Как это работает
            </Link>
          </div>
        </div>
        <motion.div
          className="card relative min-h-[420px] overflow-hidden p-8"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-indigo-200 blur-3xl dark:bg-indigo-900" />
          <div className="absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-amber-200 blur-3xl dark:bg-amber-900" />
          <div className="relative float-animation rounded-[2rem] bg-gradient-to-br from-primary to-indigo-800 p-8 text-white shadow-glow">
            <Brain size={52} />
            <h2 className="mt-6 text-3xl font-extrabold">Ваш карьерный профиль</h2>
            <p className="mt-3 text-white/80">120 вопросов · 5 модулей · топ-12 рекомендаций</p>
            <div className="mt-8 grid grid-cols-3 gap-3">
              {['RIASEC', 'Big Five', 'AI'].map((item) => (
                <div key={item} className="rounded-2xl bg-white/15 p-4 text-center font-bold">
                  {item}
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      <section className="container-page py-14">
        <h2 className="text-3xl font-extrabold">Почему этот тест отличается</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            ['Психометрия', 'Сочетает RIASEC, Big Five, множественный интеллект, ценности и когнитивный стиль.', Brain],
            ['Контекст Казахстана', 'Рекомендации строятся по реальным университетам и направлениям в Алматы, Астане, Шымкенте, Қарағанды и Павлодаре.', MapPin],
            ['Глубокий AI-анализ', 'Claude объясняет, почему профессии подходят именно вашему профилю, а не просто показывает список.', Sparkles],
          ].map(([title, text, Icon]) => (
            <div key={String(title)} className="card p-6">
              <Icon className="text-primary" />
              <h3 className="mt-4 text-xl font-bold">{title as string}</h3>
              <p className="mt-2 text-slate-600 dark:text-slate-300">{text as string}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page py-14">
        <div className="card bg-slate-950 p-8 text-white dark:bg-white dark:text-slate-950">
          <h2 className="text-3xl font-extrabold">Как это работает</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              ['1', 'Расскажите о себе', 'Имя, возраст и текущий уровень обучения.'],
              ['2', 'Пройдите 5 модулей', 'Вопросы идут страницами по 8–10 с автосохранением.'],
              ['3', 'Получите рекомендации', 'Профиль, графики, университеты и чат с AI-консультантом.'],
            ].map(([step, title, text]) => (
              <div key={step} className="rounded-3xl bg-white/10 p-6">
                <div className="grid h-12 w-12 place-items-center rounded-full bg-accent font-extrabold">{step}</div>
                <h3 className="mt-5 text-xl font-bold">{title}</h3>
                <p className="mt-2 opacity-80">{text}</p>
              </div>
            ))}
          </div>
          <Link to="/onboarding" className="btn-primary mt-8 bg-accent hover:bg-amber-600">
            Начать бесплатно <GraduationCap className="ml-2" />
          </Link>
        </div>
      </section>
    </div>
  )
}
