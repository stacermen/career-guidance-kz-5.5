export function AboutPage() {
  return (
    <section className="container-page py-12">
      <div className="card p-8">
        <h1 className="text-4xl font-extrabold">О тесте</h1>
        <p className="mt-5 text-lg leading-8 text-slate-600 dark:text-slate-300">
          Платформа объединяет пять проверенных подходов к профориентации: модель профессиональных интересов Холланда RIASEC, личностные факторы Big Five, теорию множественного интеллекта Гарднера, ценности работы и когнитивный стиль. Результат не ставит диагноз и не заменяет консультацию специалиста, но помогает структурировать выбор профессии и университета.
        </p>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {[
            ['Научная основа', 'Вопросы адаптированы на русском языке для образовательного контекста и оценивают устойчивые предпочтения, а не случайные интересы.'],
            ['AI-анализ', 'Claude получает только обезличенные баллы и формирует объяснение, почему направления подходят вашему профилю.'],
            ['Казахстанский контекст', 'База содержит реальные университеты, города и коды направлений бакалавриата Республики Казахстан.'],
            ['Конфиденциальность', 'Результат доступен по уникальной ссылке сессии. Не указывайте персональные данные, которые не хотите сохранять.'],
          ].map(([title, text]) => (
            <div key={title} className="rounded-3xl bg-slate-50 p-6 dark:bg-white/5">
              <h2 className="text-xl font-bold">{title}</h2>
              <p className="mt-2 text-slate-600 dark:text-slate-300">{text}</p>
            </div>
          ))}
        </div>
        <h2 className="mt-10 text-2xl font-extrabold">FAQ</h2>
        <div className="mt-5 space-y-4">
          <details className="rounded-2xl border border-slate-200 p-4 dark:border-white/10">
            <summary className="cursor-pointer font-bold">Сколько времени занимает тест?</summary>
            <p className="mt-2 text-slate-600 dark:text-slate-300">Обычно 25–35 минут. Ответы автоматически сохраняются в браузере.</p>
          </details>
          <details className="rounded-2xl border border-slate-200 p-4 dark:border-white/10">
            <summary className="cursor-pointer font-bold">Можно ли фильтровать рекомендации по городу?</summary>
            <p className="mt-2 text-slate-600 dark:text-slate-300">Да, на странице результатов есть фильтры по Алматы, Астане, Шымкенту, Қарағанды и Павлодару.</p>
          </details>
        </div>
      </div>
    </section>
  )
}
