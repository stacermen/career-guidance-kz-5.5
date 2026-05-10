import { Moon, Sun } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'

export function AppShell({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  return (
    <div className="min-h-screen text-slate-900 dark:text-white">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-white/10 dark:bg-slate-950/80">
        <nav className="container-page flex h-16 items-center justify-between" aria-label="Главная навигация">
          <Link to="/" className="flex items-center gap-3 font-extrabold tracking-tight" aria-label="На главную">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-primary text-white">К</span>
            <span>Кәсіп Навигатор</span>
          </Link>
          <div className="hidden items-center gap-6 text-sm font-semibold md:flex">
            <NavLink to="/universities" className={({ isActive }) => (isActive ? 'text-primary' : 'text-slate-600 dark:text-slate-300')}>
              Университеты
            </NavLink>
            <NavLink to="/about" className={({ isActive }) => (isActive ? 'text-primary' : 'text-slate-600 dark:text-slate-300')}>
              О тесте
            </NavLink>
            <Link to="/onboarding" className="btn-primary px-5 py-2">
              Начать тест
            </Link>
          </div>
          <button
            type="button"
            onClick={() => setDark((value) => !value)}
            className="rounded-full border border-slate-200 p-2 dark:border-white/10"
            aria-label="Переключить тёмную тему"
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </nav>
      </header>
      <main>{children}</main>
      <footer className="border-t border-slate-200 py-10 dark:border-white/10">
        <div className="container-page text-sm text-slate-500 dark:text-slate-400">
          © 2026 Кәсіп Навигатор. Психометрическая профориентация и AI-анализ для Казахстана.
        </div>
      </footer>
    </div>
  )
}
