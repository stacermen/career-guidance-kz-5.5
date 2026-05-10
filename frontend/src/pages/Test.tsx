import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { careerApi, type TestModule } from '../api/client'
import { LoadingAnalysis } from '../components/LoadingAnalysis'
import { ProgressBar } from '../components/ProgressBar'
import { TestQuestion } from '../components/TestQuestion'
import { useTestStore } from '../stores/testStore'

const pageSize = 8

export function TestPage() {
  const navigate = useNavigate()
  const { sessionId, answers, setAnswer } = useTestStore()
  const [tests, setTests] = useState<TestModule[]>([])
  const [moduleIndex, setModuleIndex] = useState(0)
  const [pageIndex, setPageIndex] = useState(0)
  const [intro, setIntro] = useState(true)
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!sessionId) {
      navigate('/onboarding')
      return
    }
    careerApi.getTests().then(setTests).catch(() => setError('Не удалось загрузить вопросы. Обновите страницу.'))
  }, [navigate, sessionId])

  const currentModule = tests[moduleIndex]
  const currentQuestions = currentModule?.questions || []
  const pageQuestions = currentQuestions.slice(pageIndex * pageSize, pageIndex * pageSize + pageSize)
  const modulePages = Math.ceil(currentQuestions.length / pageSize)
  const allQuestions = useMemo(() => tests.flatMap((test) => test.questions), [tests])
  const answeredCount = allQuestions.filter((question) => answers[question.id] !== undefined).length
  const progress = allQuestions.length ? (answeredCount / allQuestions.length) * 100 : 0
  const pageComplete = pageQuestions.every((question) => answers[question.id] !== undefined)

  const saveCurrentAnswers = async () => {
    if (!sessionId) return
    const payload = Object.entries(answers).map(([question_id, value]) => ({ question_id: Number(question_id), value }))
    await careerApi.saveAnswers(sessionId, payload)
  }

  const next = async () => {
    await saveCurrentAnswers()
    if (pageIndex < modulePages - 1) {
      setPageIndex((value) => value + 1)
      return
    }
    if (moduleIndex < tests.length - 1) {
      setIntro(true)
      setModuleIndex((value) => value + 1)
      setPageIndex(0)
      return
    }
    setAnalyzing(true)
    try {
      const payload = Object.entries(answers).map(([question_id, value]) => ({ question_id: Number(question_id), value }))
      const result = await careerApi.analyze(sessionId!, payload)
      navigate(`/results/${result.session_id}`)
    } catch {
      setError('AI-анализ не завершился. Проверьте ответы и попробуйте снова.')
      setAnalyzing(false)
    }
  }

  if (analyzing) return <LoadingAnalysis />
  if (error) {
    return (
      <section className="container-page py-16">
        <div className="card p-8">
          <h1 className="text-3xl font-extrabold">Что-то пошло не так</h1>
          <p className="mt-3 text-red-600">{error}</p>
          <button className="btn-primary mt-6" onClick={() => window.location.reload()}>
            Повторить
          </button>
        </div>
      </section>
    )
  }
  if (!currentModule) return <LoadingAnalysis />

  if (intro) {
    return (
      <section className="container-page grid min-h-[75vh] place-items-center py-16">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="card max-w-3xl p-10 text-center">
          <p className="font-bold text-accent">Модуль {moduleIndex + 1} из {tests.length} · ~{moduleIndex === 0 ? 8 : 5} мин</p>
          <h1 className="mt-4 text-4xl font-extrabold">{currentModule.title_ru}</h1>
          <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">{currentModule.description_ru}</p>
          <button type="button" onClick={() => setIntro(false)} className="btn-primary mt-8">
            Начать модуль <ArrowRight className="ml-2" />
          </button>
        </motion.div>
      </section>
    )
  }

  return (
    <section className="container-page py-8">
      <div className="sticky top-16 z-30 -mx-4 border-b border-slate-200 bg-slate-50/90 px-4 py-4 backdrop-blur dark:border-white/10 dark:bg-slate-950/90 sm:mx-0 sm:px-0">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-accent">{currentModule.title_ru}</p>
            <p className="text-xs text-slate-500">Страница {pageIndex + 1} из {modulePages}</p>
          </div>
          <p className="text-sm font-bold">{Math.round(progress)}%</p>
        </div>
        <div className="mt-3">
          <ProgressBar value={progress} />
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={`${moduleIndex}-${pageIndex}`}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          className="mt-8 grid gap-5"
        >
          {pageQuestions.map((question) => (
            <TestQuestion key={question.id} question={question} value={answers[question.id]} onChange={(value) => setAnswer(question.id, value)} />
          ))}
        </motion.div>
      </AnimatePresence>
      <div className="mt-8 flex flex-wrap justify-between gap-3">
        <button
          type="button"
          className="btn-secondary"
          onClick={() => (pageIndex > 0 ? setPageIndex((value) => value - 1) : setIntro(true))}
        >
          <ArrowLeft className="mr-2" /> Назад
        </button>
        <button type="button" disabled={!pageComplete} className="btn-primary disabled:cursor-not-allowed disabled:opacity-50" onClick={next}>
          {moduleIndex === tests.length - 1 && pageIndex === modulePages - 1 ? (
            <>
              Завершить <CheckCircle2 className="ml-2" />
            </>
          ) : (
            <>
              Далее <ArrowRight className="ml-2" />
            </>
          )}
        </button>
      </div>
    </section>
  )
}
