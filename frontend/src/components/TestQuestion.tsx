import { DndContext, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical } from 'lucide-react'
import type { Question } from '../api/client'

function SortableItem({ id, label }: { id: string; label: string }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id })
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-slate-950"
      {...attributes}
      {...listeners}
    >
      <GripVertical className="text-slate-400" size={18} />
      <span>{label}</span>
    </div>
  )
}

export function TestQuestion({
  question,
  value,
  onChange,
}: {
  question: Question
  value: unknown
  onChange: (value: unknown) => void
}) {
  if (question.question_type === 'scale') {
    return (
      <fieldset className="card p-5">
        <legend className="font-semibold">{question.text_ru}</legend>
        <div className="mt-5 grid grid-cols-5 gap-2" role="radiogroup" aria-label={question.text_ru}>
          {[1, 2, 3, 4, 5].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => onChange(item)}
              className={`rounded-2xl border p-3 text-center font-bold transition ${
                value === item
                  ? 'border-primary bg-primary text-white'
                  : 'border-slate-200 bg-slate-50 hover:border-primary dark:border-white/10 dark:bg-slate-950'
              }`}
              aria-label={`${item} из 5`}
            >
              {item}
            </button>
          ))}
        </div>
        <div className="mt-3 flex justify-between text-xs text-slate-500">
          <span>{question.options.scale?.labels['1']}</span>
          <span>{question.options.scale?.labels['5']}</span>
        </div>
      </fieldset>
    )
  }

  if (question.question_type === 'choice') {
    return (
      <fieldset className="card p-5">
        <legend className="font-semibold">{question.text_ru}</legend>
        <div className="mt-4 grid gap-3">
          {question.options.choices?.map((choice) => (
            <button
              type="button"
              key={choice.value}
              onClick={() => onChange(choice.value)}
              className={`rounded-2xl border p-4 text-left transition ${
                value === choice.value
                  ? 'border-primary bg-indigo-50 text-primary dark:bg-indigo-950'
                  : 'border-slate-200 bg-white hover:border-primary dark:border-white/10 dark:bg-slate-950'
              }`}
            >
              {choice.label}
            </button>
          ))}
        </div>
      </fieldset>
    )
  }

  const choices = question.options.choices || []
  const current = Array.isArray(value) ? (value as string[]) : choices.map((choice) => choice.value)
  const labels = Object.fromEntries(choices.map((choice) => [choice.value, choice.label]))
  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = current.indexOf(String(active.id))
    const newIndex = current.indexOf(String(over.id))
    onChange(arrayMove(current, oldIndex, newIndex))
  }

  return (
    <div className="card p-5">
      <h3 className="font-semibold">{question.text_ru}</h3>
      <p className="mt-2 text-sm text-slate-500">Перетащите варианты: сверху самый естественный подход.</p>
      <DndContext onDragEnd={onDragEnd}>
        <SortableContext items={current} strategy={verticalListSortingStrategy}>
          <div className="mt-4 grid gap-3">
            {current.map((item) => (
              <SortableItem key={item} id={item} label={labels[item]} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  )
}
