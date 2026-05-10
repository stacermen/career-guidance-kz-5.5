import { useEffect, useState } from 'react'
import { careerApi, type ResultData } from '../api/client'

export function useResults(sessionId?: string) {
  const [data, setData] = useState<ResultData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!sessionId) return
    setLoading(true)
    careerApi
      .getResult(sessionId)
      .then(setData)
      .catch(() => setError('Не удалось загрузить результаты. Проверьте ссылку или повторите позже.'))
      .finally(() => setLoading(false))
  }, [sessionId])

  return { data, loading, error }
}
