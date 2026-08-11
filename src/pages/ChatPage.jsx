import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { AdSlot } from '../components/AdSlot'
import { generateChatReply } from '../services/gemini'

function toWhatsAppLink(message) {
  return `https://wa.me/254115006904?text=${encodeURIComponent(message)}`
}

export function ChatPage({
  chatCache,
  setChatCache,
  aiHistory,
  setAiHistory,
  authSession,
  aiSettings,
  ads,
  onToast,
}) {
  const [language, setLanguage] = useState('en')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState([
    {
      id: crypto.randomUUID(),
      role: 'assistant',
      text:
        'Karibu to Kenya Agro AI. Ask me about crops, weather prep, pests, livestock, or market strategy in English or Swahili.',
    },
  ])

  const feedbackMemory = useMemo(() => aiHistory.filter((item) => item.rating === 'up'), [aiHistory])

  const submitQuery = async (event) => {
    event.preventDefault()
    const prompt = query.trim()

    if (!prompt || loading) {
      return
    }

    const cacheKey = `${aiSettings.activeModel}:${language}:${prompt.toLowerCase()}`
    const userMessage = { id: crypto.randomUUID(), role: 'user', text: prompt }
    setMessages((prev) => [...prev, userMessage])
    setQuery('')

    if (chatCache[cacheKey]) {
      setMessages((prev) => [
        ...prev,
        { id: crypto.randomUUID(), role: 'assistant', text: `${chatCache[cacheKey]}\n\n(source: cache)` },
      ])
      return
    }

    setLoading(true)

    const reply = await generateChatReply({
      prompt,
      language,
      feedbackMemory,
      learningMemory: aiHistory,
      modelName: aiSettings.activeModel,
    })

    setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: 'assistant', text: reply, prompt }])
    setChatCache((prev) => ({ ...prev, [cacheKey]: reply }))
    setAiHistory((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        prompt,
        response: reply,
        language,
        model: aiSettings.activeModel,
        farmerEmail: authSession?.email || 'guest',
        createdAt: new Date().toISOString(),
        rating: null,
      },
    ])
    setLoading(false)
  }

  const addFeedback = (prompt, response, rating) => {
    setAiHistory((prev) =>
      prev.map((item) =>
        item.prompt === prompt && item.response === response
          ? { ...item, rating, feedbackAt: new Date().toISOString() }
          : item,
      ),
    )
    onToast('Thanks for your feedback. Learning memory updated.')
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <section className="rounded-2xl border border-soil-200 bg-white p-4 md:p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h1 className="font-poppins text-2xl font-bold text-soil-900">AI Farm Chat</h1>
          <div className="inline-flex rounded-full border border-soil-300 p-1 text-sm">
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`rounded-full px-3 py-1 ${language === 'en' ? 'bg-soil-900 text-white' : 'text-soil-700'}`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLanguage('sw')}
              className={`rounded-full px-3 py-1 ${language === 'sw' ? 'bg-soil-900 text-white' : 'text-soil-700'}`}
            >
              Kiswahili
            </button>
          </div>
        </div>

        <div className="mb-4 rounded-xl bg-soil-100 px-3 py-2 text-xs font-medium text-soil-700">
          Active model: {aiSettings.activeModel}
        </div>

        <div className="mb-4 h-[420px] space-y-3 overflow-y-auto rounded-xl bg-sand-50 p-3">
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`max-w-[95%] rounded-xl px-3 py-2 text-sm ${
                message.role === 'user' ? 'ml-auto bg-leaf-700 text-white' : 'bg-white text-soil-800'
              }`}
            >
              <p className="whitespace-pre-wrap">{message.text}</p>
              {message.role === 'assistant' && message.prompt ? (
                <div className="mt-2 flex gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => addFeedback(message.prompt, message.text, 'up')}
                    className="rounded-full border border-soil-300 px-2 py-1"
                  >
                    Helpful
                  </button>
                  <button
                    type="button"
                    onClick={() => addFeedback(message.prompt, message.text, 'down')}
                    className="rounded-full border border-soil-300 px-2 py-1"
                  >
                    Needs Work
                  </button>
                </div>
              ) : null}
            </motion.div>
          ))}
        </div>

        <form onSubmit={submitQuery} className="space-y-3">
          <textarea
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            rows={4}
            className="w-full rounded-xl border border-soil-300 px-3 py-2 text-sm focus:border-soil-500 focus:outline-none"
            placeholder={language === 'sw' ? 'Uliza swali lako la kilimo...' : 'Ask your farming question...'}
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-soil-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {loading ? 'Generating...' : 'Send'}
            </button>
            <a
              href={toWhatsAppLink(query || 'I need support from Kenya Agro AI')}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl bg-green-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Send to WhatsApp
            </a>
          </div>
        </form>
      </section>

      <aside className="rounded-2xl border border-soil-200 bg-white p-4">
        <h2 className="font-poppins text-lg font-semibold text-soil-900">How Learning Works</h2>
        <ul className="mt-2 list-disc space-y-2 pl-4 text-sm text-soil-700">
          <li>Repeated questions are served from local cache for faster replies.</li>
          <li>Helpful feedback is stored and reused as prompt memory context.</li>
          <li>AI keeps learning from farmer questions and accepted answers over time.</li>
          <li>Data remains in your browser localStorage for this demo version.</li>
        </ul>

        <div className="mt-4">
          <AdSlot ads={ads} placement="chat" />
        </div>
      </aside>
    </div>
  )
}
