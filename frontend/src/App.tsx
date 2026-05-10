import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { AboutPage } from './pages/About'
import { LandingPage } from './pages/Landing'
import { OnboardingPage } from './pages/Onboarding'
import { ResultsPage } from './pages/Results'
import { TestPage } from './pages/Test'
import { UniversitiesPage } from './pages/Universities'

export default function App() {
  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/test" element={<TestPage />} />
          <Route path="/results/:sessionId" element={<ResultsPage />} />
          <Route path="/universities" element={<UniversitiesPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  )
}
