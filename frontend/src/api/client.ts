import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  timeout: 30000,
})

export interface Question {
  id: number
  test_slug: string
  order_num: number
  text_ru: string
  question_type: 'scale' | 'choice' | 'ranking'
  options: {
    trait?: string
    reverse?: boolean
    scale?: { min: number; max: number; labels: Record<string, string> }
    choices?: { value: string; label: string }[]
  }
}

export interface TestModule {
  id: number
  slug: string
  title_ru: string
  title_en: string
  description_ru: string
  category: string
  questions: Question[]
}

export interface University {
  id: number
  name_ru: string
  name_en: string
  city: string
  website: string
  logo_url?: string
  specialization_count: number
}

export interface Specialization {
  id: number
  university_id: number
  code: string
  name_ru: string
  name_en: string
  description_ru: string
  category: string
  grant_available: boolean
  tuition_cost: number
  university?: University
}

export interface Recommendation {
  id: number
  match_score: number
  reason_ru: string
  rank: number
  specialization: Specialization
}

export interface ResultData {
  session_id: string
  raw_scores: Record<string, Record<string, number> | string | number>
  ai_analysis: {
    personality_summary: string
    strengths: string[]
    growth_areas: string[]
    ideal_work_environment: string
    career_paths: { title_ru: string; match_score: number; why_match: string; specialization_categories: string[] }[]
    study_tips: string
    motivational_message: string
  }
  traits: ResultData['ai_analysis']
  recommendations: Recommendation[]
}

export const careerApi = {
  createSession: (payload: { name?: string; age?: number; education_level?: string }) =>
    api.post<{ session_id: string }>('/session', payload).then((res) => res.data),
  getTests: () => api.get<TestModule[]>('/tests').then((res) => res.data),
  saveAnswers: (session_id: string, answers: { question_id: number; value: unknown }[]) =>
    api.post('/answers', { session_id, answers }),
  analyze: (session_id: string, answers: { question_id: number; value: unknown }[]) =>
    api.post<ResultData>('/analyze', { session_id, answers }).then((res) => res.data),
  getResult: (sessionId: string) => api.get<ResultData>(`/results/${sessionId}`).then((res) => res.data),
  getUniversities: (params: Record<string, string>) =>
    api.get<University[]>('/universities', { params }).then((res) => res.data),
  getSpecializations: (params: Record<string, string>) =>
    api.get<Specialization[]>('/specializations', { params }).then((res) => res.data),
}
