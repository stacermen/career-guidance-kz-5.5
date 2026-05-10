import { motion } from 'framer-motion'

const phrases = [
  'Сопоставляем интересы с направлениями вузов...',
  'Анализируем когнитивный стиль и ценности...',
  'Ищем сильные профессиональные сценарии...',
  'Подбираем университеты Казахстана...',
  'Формируем персональные рекомендации...',
]

export function LoadingAnalysis() {
  return (
    <div className="container-page grid min-h-[70vh] place-items-center py-20">
      <div className="card max-w-xl p-10 text-center">
        <motion.svg
          viewBox="0 0 200 160"
          className="mx-auto h-36 w-44 text-primary"
          animate={{ scale: [1, 1.05, 1], rotate: [0, 1, -1, 0] }}
          transition={{ repeat: Infinity, duration: 3 }}
          aria-hidden="true"
        >
          <path d="M74 32c-22 0-39 17-39 39 0 8 2 15 6 21-10 6-16 17-16 30 0 19 15 34 34 34h76c22 0 40-18 40-40 0-17-11-32-27-38 0-25-20-46-46-46-9 0-19 3-28 0z" fill="currentColor" opacity=".12" />
          <path d="M59 83h28l18-27 18 62 15-35h24" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="59" cy="83" r="6" fill="#f59e0b" />
          <circle cx="162" cy="83" r="6" fill="#f59e0b" />
        </motion.svg>
        <h1 className="mt-6 text-3xl font-extrabold">ИИ анализирует ваши ответы...</h1>
        <div className="mt-6 h-8 overflow-hidden text-slate-600 dark:text-slate-300">
          <motion.div animate={{ y: phrases.map((_, index) => -index * 32) }} transition={{ repeat: Infinity, duration: 8 }}>
            {phrases.map((phrase) => (
              <p key={phrase} className="h-8">
                {phrase}
              </p>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  )
}
