import { MessageCircle, Send, X } from 'lucide-react'
import { useState } from 'react'

export function ChatWidget({ sessionId }: { sessionId: string }) {
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Я знаю ваши результаты. Задайте любой вопрос о вашей карьере.' },
  ])
  const [loading, setLoading] = useState(false)

  const send = async () => {
    if (!message.trim()) return
    const userMessage = message
    setMessage('')
    setMessages((items) => [...items, { role: 'user', text: userMessage }, { role: 'assistant', text: '' }])
    setLoading(true)
    const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000/api'}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: sessionId, message: userMessage }),
    })
    const reader = response.body?.getReader()
    const decoder = new TextDecoder()
    if (!reader) return
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      const chunk = decoder.decode(value)
      chunk
        .split('\n\n')
        .filter((line) => line.startsWith('data: '))
        .forEach((line) => {
          const text = line.replace('data: ', '')
          if (text === '[DONE]') return
          setMessages((items) => {
            const copy = [...items]
            copy[copy.length - 1] = { role: 'assistant', text: copy[copy.length - 1].text + text }
            return copy
          })
        })
    }
    setLoading(false)
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-50 grid h-16 w-16 place-items-center rounded-full bg-primary text-white shadow-glow"
        aria-label="Открыть AI карьерного консультанта"
      >
        <MessageCircle />
      </button>
    )
  }

  return (
    <section className="fixed bottom-5 right-5 z-50 flex h-[520px] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-slate-950">
      <div className="flex items-center justify-between bg-primary p-4 text-white">
        <div>
          <h2 className="font-bold">AI-консультант</h2>
          <p className="text-xs text-white/80">Ответы по вашим результатам</p>
        </div>
        <button type="button" onClick={() => setOpen(false)} aria-label="Закрыть чат">
          <X />
        </button>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((item, index) => (
          <div
            key={`${item.role}-${index}`}
            className={`rounded-2xl p-3 text-sm ${
              item.role === 'user'
                ? 'ml-auto bg-primary text-white'
                : 'mr-auto bg-slate-100 text-slate-800 dark:bg-white/10 dark:text-slate-100'
            } max-w-[85%]`}
          >
            {item.text || 'Печатает...'}
          </div>
        ))}
      </div>
      <div className="flex gap-2 border-t border-slate-200 p-3 dark:border-white/10">
        <input
          className="input py-2"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          onKeyDown={(event) => event.key === 'Enter' && send()}
          placeholder="Спросите о профессии..."
          aria-label="Сообщение консультанту"
        />
        <button type="button" onClick={send} disabled={loading} className="rounded-2xl bg-accent p-3 text-white" aria-label="Отправить">
          <Send size={18} />
        </button>
      </div>
    </section>
  )
}
