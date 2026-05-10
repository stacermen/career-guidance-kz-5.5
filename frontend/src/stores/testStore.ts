import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface Profile {
  name: string
  age?: number
  education_level: string
}

interface TestState {
  sessionId?: string
  profile?: Profile
  answers: Record<number, unknown>
  setSession: (sessionId: string, profile: Profile) => void
  setAnswer: (questionId: number, value: unknown) => void
  setAnswers: (answers: Record<number, unknown>) => void
  reset: () => void
}

export const useTestStore = create<TestState>()(
  persist(
    (set) => ({
      answers: {},
      setSession: (sessionId, profile) => set({ sessionId, profile }),
      setAnswer: (questionId, value) =>
        set((state) => ({ answers: { ...state.answers, [questionId]: value } })),
      setAnswers: (answers) => set({ answers }),
      reset: () => set({ sessionId: undefined, profile: undefined, answers: {} }),
    }),
    { name: 'career-guidance-session' },
  ),
)
