import { useEffect, useState } from 'react'
import { careerApi, type ResultData } from '../api/client'

export function useResults(sessionId?: string) {
  const [data, setData] = useState<ResultData | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!sessionId) return
    careerApi
      .getResult(sessionId)
      .then(setData)
      .catch(() => setError('Не удалось загрузить результаты. Проверьте ссылку или повторите позже.'))
  }, [sessionId])

  return { data, loading: !data && !error, error }
}
