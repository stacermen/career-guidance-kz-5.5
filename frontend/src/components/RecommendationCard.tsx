import { ExternalLink } from 'lucide-react'
import type { Recommendation } from '../api/client'

export function RecommendationCard({ recommendation }: { recommendation: Recommendation }) {
  const specialization = recommendation.specialization
  const university = specialization.university
  return (
    <article className="card p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <img
            src={university?.logo_url}
            alt=""
            className="h-12 w-12 rounded-2xl bg-indigo-100 object-cover"
          />
          <div>
            <p className="text-sm text-slate-500">{university?.city}</p>
            <h3 className="font-semibold">{university?.name_ru}</h3>
          </div>
        </div>
        <div
          className="grid h-16 w-16 place-items-center rounded-full text-sm font-extrabold text-primary"
          style={{ background: `conic-gradient(#3730a3 ${recommendation.match_score * 3.6}deg, #e2e8f0 0deg)` }}
          aria-label={`Совпадение ${Math.round(recommendation.match_score)} процентов`}
        >
          <div className="grid h-12 w-12 place-items-center rounded-full bg-white dark:bg-slate-900">
            {Math.round(recommendation.match_score)}%
          </div>
        </div>
      </div>
      <div className="mt-5">
        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700 dark:bg-amber-950 dark:text-amber-300">
          {specialization.code} · {specialization.category}
        </span>
        <h2 className="mt-3 text-2xl font-extrabold">{specialization.name_ru}</h2>
        <p className="mt-3 text-slate-600 dark:text-slate-300">{recommendation.reason_ru}</p>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        {specialization.grant_available ? (
          <span className="rounded-full bg-emerald-100 px-4 py-2 text-sm font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            Доступны гранты
          </span>
        ) : (
          <span className="rounded-full bg-slate-100 px-4 py-2 text-sm font-bold text-slate-700 dark:bg-white/10 dark:text-slate-200">
            от {specialization.tuition_cost.toLocaleString('ru-RU')} ₸/год
          </span>
        )}
        <a
          href={university?.website}
          target="_blank"
          rel="noreferrer"
          className="btn-secondary px-4 py-2"
          aria-label={`Открыть сайт ${university?.name_ru}`}
        >
          Узнать больше <ExternalLink className="ml-2" size={16} />
        </a>
      </div>
    </article>
  )
}
