import { useEffect, useMemo, useRef, useState } from 'react'
import {
  SUPPORT_HUB_CATEGORIES,
  analyzeUserQuestion,
  buildSupportHubFaqs,
} from '../../data/helpTopicsData'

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

export function SupportPage({
  lang = 'en',
  activeService = 'sell',
  onBackHome,
  onTriggerToast,
}) {
  const allFaqs = useMemo(() => buildSupportHubFaqs(null), [])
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

  const accentGrad =
    activeService === 'buy'
      ? 'from-[#9D174D] to-[#DB2777]'
      : activeService === 'repair'
        ? 'from-[#0E7490] to-[#06B6D4]'
        : 'from-[#5E22B8] to-[#7C3AED]'

  const getTimeGreeting = (l) => {
    const h = new Date().getHours()
    if (l === 'hi') {
      if (h >= 5 && h < 12) return 'नमस्ते, सुप्रभात! ☀️'
      if (h >= 12 && h < 17) return 'नमस्ते, शुभ दोपहर! 🌤️'
      if (h >= 17 && h < 21) return 'नमस्ते, शुभ संध्या! 🌇'
      return 'नमस्ते, शुभ रात्रि! 🌙'
    }
    if (h >= 5 && h < 12) return 'Hi, Good Morning! ☀️'
    if (h >= 12 && h < 17) return 'Hi, Good Afternoon! 🌤️'
    if (h >= 17 && h < 21) return 'Hi, Good Evening! 🌇'
    return 'Hi, Good Night! 🌙'
  }

  useEffect(() => {
    setMessages([])
    setViewMode('hidden')
    setActiveCatId(null)
    setTypingLabel(lang === 'hi' ? 'टाइप कर रहे हैं...' : 'Typing...')
    setAwaitingFeedback(false)
    setShowEscalation(false)
    setRelatedFaqs([])

    const greet = getTimeGreeting(lang)
    const tMsg = setTimeout(() => {
      setTypingLabel('')
      setMessages([
        {
          id: 'welcome',
          role: 'bot',
          text:
            lang === 'hi'
              ? `**${greet}**\n**Phone City Support** में आपका स्वागत है! 👋\nनीचे कोई टॉपिक चुनें या **English / Hinglish** में अपना सवाल लिखें (${allFaqs.length} जवाब तैयार हैं)!`
              : `**${greet}**\nWelcome to **Phone City Support**! 👋\nPick a service below — **Sell, Buy, Repair, Warranty Claim** or **Get Warranty** — or type your question in **English / Hinglish** (${allFaqs.length} instant answers ready)!`,
        },
      ])
    }, 720)

    const tMenu = setTimeout(() => {
      setViewMode('menu')
    }, 1060)

    return () => {
      clearTimeout(tMsg)
      clearTimeout(tMenu)
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [allFaqs.length, lang])

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, typingLabel, viewMode, activeCatId, awaitingFeedback, showEscalation, relatedFaqs])

  const pushBotReply = (text, opts = {}) => {
    const { label = 'Typing...', openFeedback = true, nextRelated = [], escalate = false } = opts
    setTypingLabel(label)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      setTypingLabel('')
      setMessages((prev) => [
        ...prev,
        { id: `bot-${Date.now()}`, role: 'bot', text },
      ])
      setAwaitingFeedback(openFeedback)
      setRelatedFaqs(nextRelated)
      if (escalate) setShowEscalation(true)
    }, 380)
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
    pushBotReply(`Showing **${catCount} questions** in **${cat.label}**. Tap any question below:`, {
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
    pushBotReply('Awesome! 😊 Tap **Go to Menu** anytime if you need help with anything else.', {
      openFeedback: false,
    })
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
      'Sure! Pick any topic from the **Menu** below, type your own question, or talk directly to our team on **WhatsApp / Call**:',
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
      pushBotReply(`Here is the best answer I found for you:\n\n${best.a}`, {
        label: 'Analyzing your question...',
        openFeedback: true,
        nextRelated: related,
      })
    } else if (related.length > 0) {
      pushBotReply(
        `I analyzed **"${clean}"** — pick the closest topic below, or tap **I want more help** to talk to our team:`,
        { label: 'Analyzing your question...', openFeedback: true, nextRelated: related, escalate: true },
      )
    } else {
      pushBotReply(
        `Thanks for messaging Phone City Support! We noted:\n"${clean}"\n\nChoose a topic from **Go to Menu** or reach our live team on **WhatsApp / Call** (9 AM – 9 PM).`,
        { label: 'Analyzing your question...', openFeedback: false, escalate: true },
      )
    }
  }

  const activeCategory = SUPPORT_HUB_CATEGORIES.find((c) => c.id === activeCatId)
  const categoryFaqs = allFaqs.filter((f) => f.cat === activeCatId)

  return (
    <div className="w-full lg:flex-1 lg:bg-[#F6F8FC] lg:px-6 lg:py-5">
    <div className="flex h-[calc(100dvh-60px)] w-full flex-1 flex-col bg-slate-100 md:h-[calc(100vh-76px)] lg:mx-auto lg:h-[calc(100vh-176px)] lg:max-h-[760px] lg:min-h-[540px] lg:max-w-4xl lg:overflow-hidden lg:rounded-2xl lg:border lg:border-slate-200/90 lg:bg-slate-50 lg:shadow-[0_12px_40px_rgba(15,23,42,0.08)]">
      {/* Clean Dedicated Support Header */}
      <div className="shrink-0 border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-2 px-3 py-2.5 sm:px-5 lg:max-w-none lg:px-5 lg:py-3">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={onBackHome}
              aria-label="Back to home"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-800 hover:bg-slate-100 active:scale-95"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="truncate text-[16.5px] font-extrabold tracking-tight text-slate-900">
                  {lang === 'hi' ? 'सपोर्ट और हेल्प' : 'Help & Support'}
                </h2>
                <span className="h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-emerald-100" />
              </div>
              <p className="truncate text-[10.5px] font-semibold text-slate-500">
                {allFaqs.length} Instant Answers • 9 AM – 9 PM Live Team
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => goToMenu(messages.length > 1)}
            className={`shrink-0 cursor-pointer rounded-full bg-gradient-to-r px-3.5 py-1.5 text-[11px] font-extrabold text-white shadow-xs active:scale-95 ${accentGrad}`}
          >
            ☰ Menu
          </button>
        </div>
      </div>

      {/* Scrollable Chat Thread */}
      <div className="flex-1 overflow-y-auto px-3 py-3.5">
        <div className="mx-auto w-full max-w-3xl space-y-2.5 pb-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[87%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed shadow-xs ${
                  msg.role === 'user'
                    ? `rounded-br-sm bg-gradient-to-r font-semibold text-white ${accentGrad}`
                    : 'rounded-bl-sm border border-slate-200/80 bg-white font-medium text-slate-700'
                }`}
              >
                {msg.role === 'bot' ? <RichText text={msg.text} /> : msg.text}
              </div>
            </div>
          ))}

          {typingLabel && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-500 shadow-xs">
                <span className="inline-flex gap-1">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-500" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-500 [animation-delay:120ms]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-500 [animation-delay:240ms]" />
                </span>
                <span>{typingLabel}</span>
              </div>
            </div>
          )}

          {/* MAIN MENU: Dedicated Sell, Buy, Repair, Warranty Claim, Get Warranty & Orders pill-cards */}
          {viewMode === 'menu' && !typingLabel && (
            <div className="space-y-1.5 pt-1">
              <p className="px-0.5 text-[10.5px] font-extrabold tracking-wide text-slate-400 uppercase">
                Choose a Topic ({allFaqs.length} Instant Answers)
              </p>
              <div className="flex flex-wrap gap-2">
                {SUPPORT_HUB_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleOpenCategory(cat)}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-2xl border bg-white px-3.5 py-2.5 text-left text-[12.5px] font-bold shadow-xs transition active:scale-95 ${
                      cat.id === 'warranty-claim'
                        ? 'border-emerald-200/90 text-emerald-800 hover:border-emerald-500 hover:bg-emerald-50/70'
                        : cat.id === 'warranty-buy'
                          ? 'border-amber-200/90 text-amber-800 hover:border-amber-500 hover:bg-amber-50/70'
                          : cat.id === 'repair'
                            ? 'border-cyan-200/90 text-cyan-800 hover:border-cyan-500 hover:bg-cyan-50/70'
                            : cat.id === 'buy'
                              ? 'border-pink-200/90 text-[#9D174D] hover:border-[#BE185D] hover:bg-pink-50/70'
                              : 'border-purple-200/90 text-[#4C1D95] hover:border-[#6D28D9] hover:bg-purple-50/70'
                    }`}
                  >
                    <span className="text-base leading-none">{cat.icon}</span>
                    <span>{cat.label}</span>
                    <span className="text-sm leading-none opacity-60">›</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* SUBMENU: All Questions in Topic + Go to Menu */}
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
                    className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-purple-200/80 bg-white px-3 py-2.5 text-left text-[12.5px] font-bold text-slate-800 shadow-2xs transition hover:border-[#6D28D9] hover:bg-purple-50/50 active:scale-[0.98]"
                  >
                    <span>{faq.q}</span>
                    <span className="shrink-0 text-sm text-[#6D28D9]">›</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Related Follow-up Questions */}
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
                  className="flex-1 cursor-pointer rounded-xl bg-emerald-600 py-2 text-[12px] font-extrabold text-white active:scale-95"
                >
                  👍 Yes, solved
                </button>
                <button
                  type="button"
                  onClick={handleNeedMoreHelp}
                  className="flex-1 cursor-pointer rounded-xl border border-[#6D28D9] bg-white py-2 text-[12px] font-extrabold text-[#5B21B6] active:scale-95"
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

          {/* Direct Support Team Card */}
          {showEscalation && !typingLabel && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-3">
              <p className="text-[11.5px] font-extrabold text-emerald-900">
                Talk to Phone City Support (9 AM – 9 PM)
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onTriggerToast?.('WhatsApp support connecting...')}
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

          {viewMode === 'hidden' && !awaitingFeedback && !typingLabel && (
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
      </div>

      {/* Input Bar cleanly docked right above BottomNav */}
      <div className="shrink-0 border-t border-slate-200 bg-white px-3 py-2.5">
        <form
          onSubmit={handleSendCustom}
          className="mx-auto flex w-full max-w-3xl items-center gap-2"
        >
          <input
            type="text"
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            placeholder={
              lang === 'hi'
                ? 'अपना सवाल लिखें (e.g. refund kab milega)...'
                : 'Ask anything (e.g. refund, warranty, charger, IMEI)...'
            }
            className="min-h-[42px] flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 text-[13px] font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#6D28D9] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={!customText.trim()}
            aria-label="Send message"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-emerald-600 text-white shadow-xs transition active:scale-90 disabled:opacity-40"
          >
            <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </form>
      </div>
    </div>
    </div>
  )
}
