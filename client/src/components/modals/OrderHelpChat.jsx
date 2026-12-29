import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  HELP_CATEGORIES,
  analyzeUserQuestion,
  buildAllHelpFaqs,
} from '../../data/helpTopicsData'

function formatINR(num) {
  return `₹${Math.max(0, Math.round(num || 0)).toLocaleString('en-IN')}`
}

// Render simple **bold** spans safely without dangerouslySetInnerHTML
function RichText({ text }) {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={i} className="font-extrabold text-slate-900">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <span key={i}>{part}</span>
    ),
  )
}

export function OrderHelpChat({ order, lang = 'en', onClose, onTriggerToast }) {
  const allFaqs = useMemo(() => (order ? buildAllHelpFaqs(order) : []), [order])
  const isBuyOrder = order?.orderType === 'buy'
  const visibleCategories = useMemo(
    () => HELP_CATEGORIES.filter((c) => (isBuyOrder ? c.id !== 'sell' : true)),
    [isBuyOrder],
  )
  const [messages, setMessages] = useState([])
  const [typingLabel, setTypingLabel] = useState('')
  const [viewMode, setViewMode] = useState('menu') // 'menu' | 'submenu' | 'hidden'
  const [activeCatId, setActiveCatId] = useState(null)
  const [awaitingFeedback, setAwaitingFeedback] = useState(false)
  const [showEscalation, setShowEscalation] = useState(false)
  const [relatedFaqs, setRelatedFaqs] = useState([])
  const [customText, setCustomText] = useState('')
  const scrollEndRef = useRef(null)
  const timerRef = useRef(null)
  const typeIntervalRef = useRef(null)

  const clearTimers = () => {
    if (timerRef.current) clearTimeout(timerRef.current)
    if (typeIntervalRef.current) clearInterval(typeIntervalRef.current)
  }

  const streamBotMessage = (fullText, onDone) => {
    const id = `bot-${Date.now()}-${Math.random()}`
    let i = 0
    const step = fullText.length > 180 ? 5 : fullText.length > 90 ? 3 : 2
    setMessages((prev) => [...prev, { id, role: 'bot', text: '', streaming: true }])
    typeIntervalRef.current = setInterval(() => {
      i = Math.min(fullText.length, i + step)
      const slice = fullText.slice(0, i)
      const done = i >= fullText.length
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, text: slice, streaming: !done } : m)),
      )
      if (done) {
        clearInterval(typeIntervalRef.current)
        typeIntervalRef.current = null
        onDone?.()
      }
    }, 18)
  }

  useEffect(() => {
    if (!order) return
    clearTimers()
    const firstName = order.customer?.name?.split(' ')[0] || 'there'
    const hr = new Date().getHours()
    const greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening'
    const welcomeText = `${greet}, ${firstName}! 👋\nI'm Phone City Support. Pick a topic below or type your question in **English / Hinglish** for order **#${order.refId}** (${allFaqs.length} instant answers ready):`

    setMessages([])
    setViewMode('hidden')
    setActiveCatId(null)
    setTypingLabel('Support is typing...')
    setAwaitingFeedback(false)
    setShowEscalation(false)
    setRelatedFaqs([])
    setCustomText('')

    timerRef.current = setTimeout(() => {
      setTypingLabel('')
      streamBotMessage(welcomeText, () => {
        setViewMode('menu')
      })
    }, 520)

    return () => clearTimers()
  }, [order, allFaqs.length])

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, typingLabel, viewMode, activeCatId, awaitingFeedback, showEscalation, relatedFaqs])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  if (!order) return null

  const pushBotReply = (text, opts = {}) => {
    const { label = 'Typing...', openFeedback = true, nextRelated = [], escalate = false } = opts
    clearTimers()
    setTypingLabel(label)
    timerRef.current = setTimeout(() => {
      setTypingLabel('')
      streamBotMessage(text, () => {
        setAwaitingFeedback(openFeedback)
        setRelatedFaqs(nextRelated)
        if (escalate) setShowEscalation(true)
      })
    }, 360)
  }

  const goToMenu = (logUser = false) => {
    if (logUser) {
      setMessages((prev) => [
        ...prev,
        { id: `user-menu-${Date.now()}`, role: 'user', text: 'Go to Menu' },
      ])
    }
    setActiveCatId(null)
    setAwaitingFeedback(false)
    setRelatedFaqs([])
    setShowEscalation(false)
    setViewMode('menu')
  }

  const handleOpenCategory = (cat) => {
    setActiveCatId(cat.id)
    setAwaitingFeedback(false)
    setRelatedFaqs([])
    setShowEscalation(false)
    setViewMode('submenu')
    setMessages((prev) => [
      ...prev,
      { id: `user-cat-${Date.now()}`, role: 'user', text: `${cat.icon} ${cat.label}` },
    ])
    const catCount = allFaqs.filter((f) => f.cat === cat.id).length
    pushBotReply(`Showing **${catCount} questions** in **${cat.label}**. Tap one to get an instant answer:`, {
      openFeedback: false,
    })
  }

  const handleSelectFaq = (faq) => {
    setAwaitingFeedback(false)
    setShowEscalation(false)
    setRelatedFaqs([])
    setViewMode('hidden')
    setMessages((prev) => [
      ...prev,
      { id: `user-faq-${Date.now()}`, role: 'user', text: faq.q },
    ])
    const siblings = allFaqs.filter((f) => f.cat === faq.cat && f.id !== faq.id).slice(0, 2)
    pushBotReply(faq.a, { openFeedback: true, nextRelated: siblings })
  }

  const handleSolved = () => {
    setAwaitingFeedback(false)
    setRelatedFaqs([])
    setShowEscalation(false)
    setViewMode('hidden')
    setMessages((prev) => [
      ...prev,
      { id: `user-yes-${Date.now()}`, role: 'user', text: '👍 Yes, solved!' },
    ])
    pushBotReply(
      `Happy to help! 😊 Feel free to tap **Go to Menu** anytime if you have another question about **#${order.refId}**.`,
      { openFeedback: false },
    )
  }

  const handleNeedMoreHelp = () => {
    setAwaitingFeedback(false)
    setRelatedFaqs([])
    setViewMode('menu')
    setActiveCatId(null)
    setMessages((prev) => [
      ...prev,
      { id: `user-more-${Date.now()}`, role: 'user', text: 'I want more help' },
    ])
    pushBotReply(
      'No problem! Choose any topic from the **Menu** below, type your exact question, or contact our team directly on **WhatsApp / Call**:',
      { openFeedback: false, escalate: true },
    )
  }

  const handleSendCustom = (e) => {
    e?.preventDefault()
    const clean = customText.trim()
    if (!clean) return
    setCustomText('')
    setAwaitingFeedback(false)
    setShowEscalation(false)
    setViewMode('hidden')
    setMessages((prev) => [
      ...prev,
      { id: `user-c-${Date.now()}`, role: 'user', text: clean },
    ])

    const { best, related } = analyzeUserQuestion(clean, allFaqs)
    if (best) {
      pushBotReply(
        `Got it! Based on your question, here is the best answer for **#${order.refId}**:\n\n${best.a}`,
        { label: 'Analyzing your question...', openFeedback: true, nextRelated: related },
      )
    } else if (related.length > 0) {
      pushBotReply(
        `I analyzed **"${clean}"** — I found a few close topics below. Tap the one that matches best, or choose **I want more help**:`,
        { label: 'Analyzing your question...', openFeedback: true, nextRelated: related, escalate: true },
      )
    } else {
      pushBotReply(
        `Thanks! We saved your message for **#${order.refId}**:\n"${clean}"\n\nPick a category from **Go to Menu** or talk directly to our support team below (9 AM – 9 PM).`,
        { label: 'Analyzing your question...', openFeedback: false, escalate: true },
      )
    }
  }

  const activeCategory = visibleCategories.find((c) => c.id === activeCatId)
  const categoryFaqs = allFaqs.filter((f) => f.cat === activeCatId)

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex h-[100dvh] w-full items-end justify-center bg-slate-950/60 backdrop-blur-[2px] md:items-center md:p-4 lg:pointer-events-none lg:items-end lg:justify-end lg:bg-transparent lg:p-6 lg:backdrop-blur-none"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Order Help Chat"
        onClick={(e) => e.stopPropagation()}
        className="flex h-[93dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-slate-100 shadow-2xl md:h-[680px] md:rounded-3xl lg:pointer-events-auto lg:h-[min(600px,calc(100vh-110px))] lg:w-[400px] lg:max-w-none lg:rounded-2xl lg:border lg:border-slate-200/90 lg:shadow-[0_22px_60px_rgba(15,23,42,0.22)]"
      >
        {/* Top Bar */}
        <div className="flex shrink-0 items-center justify-between gap-2 bg-gradient-to-r from-[#5E22B8] via-[#6D28D9] to-[#0E7490] px-3.5 py-3 text-white shadow-sm">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close help chat"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/15 hover:bg-white/25 active:scale-95"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="truncate text-[14.5px] font-extrabold">
                  {lang === 'hi' ? 'फ़ोन सिटी हेल्प' : 'Phone City Help'}
                </h3>
                <span className="h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-white/40" />
              </div>
              <p className="truncate text-[10.5px] font-medium text-purple-100">
                {allFaqs.length} Instant Answers • #{order.refId}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => goToMenu(messages.length > 1)}
            className="shrink-0 cursor-pointer rounded-full bg-white/20 px-3 py-1 text-[11px] font-extrabold hover:bg-white/30 active:scale-95"
          >
            ☰ Menu
          </button>
        </div>

        {/* Pinned Order Context Strip */}
        <div className="flex shrink-0 items-center gap-2.5 border-b border-slate-200 bg-white px-3.5 py-2">
          <img
            src={order.image}
            alt={order.itemName}
            className="h-9 w-9 shrink-0 rounded-lg bg-slate-50 p-1 object-contain mix-blend-multiply"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] font-extrabold text-slate-900">
              {order.itemName}
            </p>
            <p className="truncate text-[10.5px] font-semibold text-slate-500">
              {order.orderType === 'buy' ? 'Buy Order' : 'Sell Order'} • {formatINR(order.finalPrice)}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700">
            #{order.refId}
          </span>
        </div>

        {/* Scrollable Chat Thread */}
        <div className="flex-1 space-y-2.5 overflow-y-auto px-3 py-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[87%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[12.5px] leading-relaxed shadow-xs ${
                  msg.role === 'user'
                    ? 'rounded-br-sm bg-gradient-to-r from-[#5E22B8] to-[#7C3AED] font-semibold text-white'
                    : 'rounded-bl-sm border border-slate-200/80 bg-white font-medium text-slate-700'
                }`}
              >
                {msg.role === 'bot' ? <RichText text={msg.text} /> : msg.text}
                {msg.streaming && (
                  <span
                    aria-hidden="true"
                    className="ml-0.5 inline-block h-3.5 w-[2px] animate-pulse bg-[#6D28D9] align-middle"
                  />
                )}
              </div>
            </div>
          ))}

          {typingLabel && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-3.5 py-2.5 text-[11.5px] font-semibold text-slate-500 shadow-xs">
                <span className="inline-flex gap-1">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#6D28D9]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#6D28D9] [animation-delay:120ms]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#6D28D9] [animation-delay:240ms]" />
                </span>
                <span>{typingLabel}</span>
              </div>
            </div>
          )}

          {/* MAIN MENU: Clean Modern Sleek Card List */}
          {viewMode === 'menu' && !typingLabel && (
            <div className="space-y-1.5 pt-1">
              <p className="px-0.5 text-[10.5px] font-extrabold tracking-wide text-slate-400 uppercase">
                Choose a Topic ({allFaqs.length} Instant Answers)
              </p>
              <div className="flex flex-wrap gap-2">
                {visibleCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleOpenCategory(cat)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-purple-200/90 bg-white px-3.5 py-2.5 text-left text-[12.5px] font-bold text-[#4C1D95] shadow-xs transition hover:border-[#6D28D9] hover:bg-purple-50/70 active:scale-95"
                  >
                    <span className="text-base leading-none">{cat.icon}</span>
                    <span>{cat.label}</span>
                    <span className="text-sm leading-none text-purple-400">›</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* SUBMENU: All Questions inside Selected Category + Go to Menu */}
          {viewMode === 'submenu' && activeCategory && !typingLabel && (
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between px-0.5">
                <p className="text-[10.5px] font-extrabold tracking-wide text-[#5B21B6] uppercase">
                  {activeCategory.icon} {activeCategory.label}
                </p>
                <button
                  type="button"
                  onClick={() => goToMenu(false)}
                  className="cursor-pointer rounded-full bg-purple-100 px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#4C1D95]"
                >
                  ← Go to Menu
                </button>
              </div>
              <div className="space-y-1.5">
                {categoryFaqs.map((faq) => (
                  <button
                    key={faq.id}
                    type="button"
                    onClick={() => handleSelectFaq(faq)}
                    className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-purple-200/80 bg-white px-3 py-2.5 text-left text-[12px] font-bold text-slate-800 shadow-2xs transition hover:border-[#6D28D9] hover:bg-purple-50/50 active:scale-[0.98]"
                  >
                    <span>{faq.q}</span>
                    <span className="shrink-0 text-sm text-[#6D28D9]">›</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Related Follow-up Question Suggestions */}
          {relatedFaqs.length > 0 && !typingLabel && (
            <div className="space-y-1.5 pt-0.5">
              <p className="px-0.5 text-[10px] font-extrabold tracking-wide text-slate-400 uppercase">
                Related Questions
              </p>
              <div className="flex flex-wrap gap-1.5">
                {relatedFaqs.map((rf) => (
                  <button
                    key={rf.id}
                    type="button"
                    onClick={() => handleSelectFaq(rf)}
                    className="cursor-pointer rounded-full border border-purple-200 bg-white px-3 py-1.5 text-left text-[11.5px] font-bold text-[#4C1D95] transition hover:bg-purple-50 active:scale-95"
                  >
                    {rf.q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Feedback + "I want more help" + "Go to Menu" */}
          {awaitingFeedback && !typingLabel && (
            <div className="rounded-2xl border border-purple-200 bg-purple-50/75 p-3">
              <p className="text-[11.5px] font-extrabold text-[#4C1D95]">
                Was this answer helpful?
              </p>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={handleSolved}
                  className="flex-1 cursor-pointer rounded-xl bg-emerald-600 py-2 text-[11.5px] font-extrabold text-white active:scale-95"
                >
                  👍 Yes, solved
                </button>
                <button
                  type="button"
                  onClick={handleNeedMoreHelp}
                  className="flex-1 cursor-pointer rounded-xl border border-[#6D28D9] bg-white py-2 text-[11.5px] font-extrabold text-[#5B21B6] active:scale-95"
                >
                  I want more help
                </button>
              </div>
              <button
                type="button"
                onClick={() => goToMenu(true)}
                className="mt-2 w-full cursor-pointer rounded-xl border border-slate-200 bg-white py-1.5 text-[11.5px] font-extrabold text-slate-700 hover:bg-slate-50 active:scale-95"
              >
                ← Go to Menu (All {allFaqs.length} Questions)
              </button>
            </div>
          )}

          {/* Escalation Panel (WhatsApp / Call Human Team) */}
          {showEscalation && !typingLabel && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-3">
              <p className="text-[11.5px] font-extrabold text-emerald-900">
                Talk to Phone City Support (9 AM – 9 PM)
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onTriggerToast?.(`WhatsApp support opened for #${order.refId}`)}
                  className="cursor-pointer rounded-xl bg-emerald-600 py-2 text-[12px] font-extrabold text-white active:scale-95"
                >
                  💬 WhatsApp
                </button>
                <a
                  href="tel:+919999999999"
                  className="flex items-center justify-center rounded-xl border border-emerald-300 bg-white py-2 text-[12px] font-extrabold text-emerald-800 active:scale-95"
                >
                  📞 Call Team
                </a>
              </div>
            </div>
          )}

          {/* Quick "Go to Menu" pill after closing / solved state */}
          {viewMode === 'hidden' && !awaitingFeedback && !typingLabel && messages.length > 0 && !messages.some((m) => m.streaming) && (
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => goToMenu(true)}
                className="cursor-pointer rounded-full border border-purple-200 bg-white px-4 py-1.5 text-[11.5px] font-extrabold text-[#5B21B6] shadow-xs hover:bg-purple-50 active:scale-95"
              >
                ← Go to Menu
              </button>
              <button
                type="button"
                onClick={handleNeedMoreHelp}
                className="cursor-pointer rounded-full bg-emerald-600 px-4 py-1.5 text-[11.5px] font-extrabold text-white shadow-xs active:scale-95"
              >
                I want more help
              </button>
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>

        {/* Live Smart Question Input Bar */}
        <form
          onSubmit={handleSendCustom}
          className="flex shrink-0 items-center gap-2 border-t border-slate-200 bg-white px-3 py-2.5"
        >
          <input
            type="text"
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            placeholder={
              lang === 'hi'
                ? 'कुछ भी पूछें (e.g. refund kab milega)...'
                : 'Ask anything (e.g. refund, warranty, charger)...'
            }
            className="min-h-[42px] flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 text-[12.5px] font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#6D28D9] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={!customText.trim()}
            aria-label="Send message"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#6D28D9] text-white shadow-xs transition active:scale-90 disabled:opacity-40"
          >
            <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </form>
      </div>
    </div>,
    document.body,
  )
}
