import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  C, GALLERY, AMEN, INDOOR, OUTDOOR, ZONA, LOCS, BOOKED, TODAY,
  NIGHTLY_PRICE, SERVICE_FEE, imgUrl,
  type Lang,
} from './data'
import { Icon } from './Icon'
import { getAssistantReply, type Msg } from './assistant'

const CSS = (s: React.CSSProperties) => s

// ---------- date helpers ----------
const iso = (d: Date) =>
  d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
const parse = (s: string) => { const p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]) }
const fmt = (x: number) => '$' + Math.round(x).toLocaleString('en-US')
const shortDate = (s: string, lang: Lang) =>
  parse(s).toLocaleDateString(lang === 'es' ? 'es-MX' : 'en-US', { day: 'numeric', month: 'short' })

function rangeHasBooked(a: string, b: string) {
  const da = parse(a), db = parse(b)
  for (const d = new Date(da); d < db; d.setDate(d.getDate() + 1)) {
    if (BOOKED.has(iso(d))) return true
  }
  return false
}

// ---------- pill / tab styles ----------
function pill(active: boolean): React.CSSProperties {
  return active
    ? { cursor: 'pointer', fontFamily: "'Hanken Grotesk'", fontWeight: 600, fontSize: '13px', padding: '9px 17px', borderRadius: '100px', border: '1px solid #15241C', background: '#15241C', color: '#F4F2EA' }
    : { cursor: 'pointer', fontFamily: "'Hanken Grotesk'", fontWeight: 500, fontSize: '13px', padding: '9px 17px', borderRadius: '100px', border: '1px solid #DDD7C7', background: '#fff', color: '#5F6E5E' }
}
function tabStyle(active: boolean): React.CSSProperties {
  return active
    ? { cursor: 'pointer', fontFamily: "'Hanken Grotesk'", fontWeight: 600, fontSize: '13px', padding: '9px 18px', borderRadius: '100px', border: 'none', background: '#15241C', color: '#F4F2EA' }
    : { cursor: 'pointer', fontFamily: "'Hanken Grotesk'", fontWeight: 500, fontSize: '13px', padding: '9px 18px', borderRadius: '100px', border: 'none', background: 'transparent', color: '#5F6E5E' }
}

export default function App() {
  const [lang, setLang] = useState<Lang>('es')
  const [galCat, setGalCat] = useState<'all' | 'in' | 'out' | 'lake'>('all')
  const [actTab, setActTab] = useState<'indoor' | 'outdoor'>('indoor')
  const [zonaCat, setZonaCat] = useState<'all' | 'food' | 'nature' | 'adv'>('all')
  const [monthOffset, setMonthOffset] = useState(0)
  const [checkIn, setCheckIn] = useState<string | null>(null)
  const [checkOut, setCheckOut] = useState<string | null>(null)
  const [selLoc, setSelLoc] = useState('casa')

  const [voiceOpen, setVoiceOpen] = useState(false)
  const [listening, setListening] = useState(false)
  const [thinking, setThinking] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [voiceInput, setVoiceInput] = useState('')
  const [messages, setMessages] = useState<Msg[]>([])

  const recRef = useRef<any>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  const t = C[lang]
  const Lf = <T extends { es: string; en: string }>(o: T) => (lang === 'es' ? o.es : o.en)

  // ---------- voice ----------
  useEffect(() => {
    if (voiceOpen && scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [messages, voiceOpen, thinking])

  useEffect(() => () => {
    try { recRef.current?.stop(); window.speechSynthesis?.cancel() } catch { /* */ }
  }, [])

  const openVoice = () => {
    setVoiceOpen(true)
    setMessages((m) => (m.length ? m : [{ role: 'bot', text: t.voiceIntro }]))
  }
  const closeVoice = () => {
    try { recRef.current?.stop(); window.speechSynthesis?.cancel() } catch { /* */ }
    setVoiceOpen(false); setListening(false); setSpeaking(false)
  }

  const speak = (text: string) => {
    try {
      const synth = window.speechSynthesis
      if (!synth) return
      synth.cancel()
      const u = new SpeechSynthesisUtterance(text)
      u.lang = lang === 'es' ? 'es-MX' : 'en-US'
      u.rate = 1; u.pitch = 1
      const v = (synth.getVoices() || []).find((x) => x.lang && x.lang.toLowerCase().startsWith(lang === 'es' ? 'es' : 'en'))
      if (v) u.voice = v
      u.onstart = () => setSpeaking(true)
      u.onend = () => setSpeaking(false)
      synth.speak(u)
    } catch { /* */ }
  }

  const handleUtterance = async (text: string, noAI?: boolean) => {
    const userMsg: Msg = { role: 'user', text }
    const history = [...messages, userMsg]
    setMessages(history)
    if (noAI) return
    setThinking(true)
    const reply = await getAssistantReply(messages, text, lang)
    setMessages((m) => [...m, { role: 'bot', text: reply }])
    setThinking(false)
    speak(reply)
  }

  const sendVoiceText = () => {
    const txt = voiceInput.trim()
    if (!txt) return
    setVoiceInput('')
    handleUtterance(txt)
  }

  const toggleMic = () => {
    if (listening) { try { recRef.current?.stop() } catch { /* */ } setListening(false); return }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) { handleUtterance(lang === 'es' ? '(Tu navegador no soporta voz; escribe aquí)' : '(Your browser has no voice; type here)', true); return }
    const rec = new SR()
    rec.lang = lang === 'es' ? 'es-MX' : 'en-US'
    rec.interimResults = false; rec.maxAlternatives = 1
    rec.onresult = (e: any) => { const txt = e.results[0][0].transcript; setListening(false); handleUtterance(txt) }
    rec.onerror = () => setListening(false)
    rec.onend = () => setListening(false)
    recRef.current = rec
    try { window.speechSynthesis?.cancel(); rec.start(); setListening(true); setSpeaking(false) } catch { setListening(false) }
  }

  // ---------- calendar ----------
  const selectDay = (isoStr: string) => {
    if (!checkIn || (checkIn && checkOut)) { setCheckIn(isoStr); setCheckOut(null); return }
    if (isoStr <= checkIn) { setCheckIn(isoStr); setCheckOut(null); return }
    if (rangeHasBooked(checkIn, isoStr)) { setCheckIn(isoStr); setCheckOut(null); return }
    setCheckOut(isoStr)
  }
  const prevMonth = () => setMonthOffset((o) => Math.max(0, o - 1))
  const nextMonth = () => setMonthOffset((o) => Math.min(11, o + 1))

  const md = useMemo(() => new Date(2026, 5 + monthOffset, 1), [monthOffset])
  const monthLabel = md.toLocaleDateString(lang === 'es' ? 'es-MX' : 'en-US', { month: 'long', year: 'numeric' }).replace(/^./, (c) => c.toUpperCase())
  const weekdays = lang === 'es' ? ['L', 'M', 'M', 'J', 'V', 'S', 'D'] : ['M', 'T', 'W', 'T', 'F', 'S', 'S']

  const calDays = useMemo(() => {
    const year = md.getFullYear(), month = md.getMonth()
    const firstDow = (new Date(year, month, 1).getDay() + 6) % 7
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const today0 = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate())
    const base: React.CSSProperties = { fontFamily: "'Hanken Grotesk'", fontSize: '14px', fontWeight: 500, height: '40px', borderRadius: '10px', border: '1px solid transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }
    const out: { label: string; style: React.CSSProperties; onClick: (() => void) | null }[] = []
    for (let i = 0; i < firstDow; i++) out.push({ label: '', style: { visibility: 'hidden' }, onClick: null })
    for (let d = 1; d <= daysInMonth; d++) {
      const dt = new Date(year, month, d)
      const isoStr = iso(dt)
      const past = dt < today0
      const booked = BOOKED.has(isoStr)
      const isIn = checkIn === isoStr
      const isOut = checkOut === isoStr
      const inRange = !!checkIn && !!checkOut && isoStr > checkIn && isoStr < checkOut
      let style: React.CSSProperties
      if (past) style = { ...base, color: '#C4C0B0', cursor: 'default', background: 'transparent' }
      else if (booked) style = { ...base, color: '#A9AE9C', background: '#EAE5D8', cursor: 'not-allowed', textDecoration: 'line-through' }
      else if (isIn || isOut) style = { ...base, color: '#15241C', background: '#C8924A', cursor: 'pointer', fontWeight: 700 }
      else if (inRange) style = { ...base, color: '#15241C', background: 'rgba(200,146,74,0.22)', cursor: 'pointer' }
      else style = { ...base, color: '#1C2B22', border: '1px solid #DDD7C7', cursor: 'pointer', background: '#fff' }
      const clickable = !past && !booked
      out.push({ label: String(d), style, onClick: clickable ? () => selectDay(isoStr) : null })
    }
    return out
  }, [md, checkIn, checkOut])

  const nights = !checkIn || !checkOut ? 0 : Math.round((parse(checkOut).getTime() - parse(checkIn).getTime()) / 86400000)
  const checkInLabel = checkIn ? shortDate(checkIn, lang) : t.selecciona
  const checkOutLabel = checkOut ? shortDate(checkOut, lang) : t.selecciona
  const nightsText = nights ? `${nights} ${nights === 1 ? t.noche : t.noches}` : '—'
  const priceLine = nights ? fmt(NIGHTLY_PRICE * nights) : '—'
  const serviceLine = nights ? fmt(SERVICE_FEE) : '—'
  const totalLine = nights ? fmt(NIGHTLY_PRICE * nights + SERVICE_FEE) : '—'

  // ---------- derived lists ----------
  const galCats: { key: typeof galCat; label: string }[] = [
    { key: 'all', label: lang === 'es' ? 'Todo' : 'All' },
    { key: 'in', label: lang === 'es' ? 'Interiores' : 'Interiors' },
    { key: 'out', label: lang === 'es' ? 'Exteriores' : 'Exteriors' },
    { key: 'lake', label: lang === 'es' ? 'Lago' : 'Lake' },
  ]
  const galItems = GALLERY.filter((g) => galCat === 'all' || g.cat === galCat)
  const activities = actTab === 'indoor' ? INDOOR : OUTDOOR
  const zCats: { key: typeof zonaCat; label: string }[] = [
    { key: 'all', label: lang === 'es' ? 'Todo' : 'All' },
    { key: 'food', label: lang === 'es' ? 'Restaurantes' : 'Dining' },
    { key: 'nature', label: lang === 'es' ? 'Naturaleza' : 'Nature' },
    { key: 'adv', label: lang === 'es' ? 'Aventura' : 'Adventure' },
  ]
  const zonaItems = ZONA.filter((z) => zonaCat === 'all' || z.cat === zonaCat)

  const sel = LOCS.find((l) => l.key === selLoc) || LOCS[0]
  const mapEmbedSrc = 'https://maps.google.com/maps?q=' + sel.lat + ',' + sel.lng + '&z=14&hl=' + (lang === 'es' ? 'es' : 'en') + '&output=embed'
  const selLocLink = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(sel.q)

  let voiceStatus = t.voiceReady
  if (listening) voiceStatus = t.voiceListening
  else if (thinking) voiceStatus = t.voiceThinking
  else if (speaking) voiceStatus = t.voiceSpeaking

  const navItems = [
    { label: lang === 'es' ? 'La casa' : 'The house', href: '#casa' },
    { label: t.galKicker, href: '#galeria' },
    { label: t.actKicker, href: '#actividades' },
    { label: lang === 'es' ? 'La zona' : 'The area', href: '#zona' },
  ]
  const heroStats = [
    { value: '8', label: lang === 'es' ? 'Huéspedes' : 'Guests' },
    { value: '4', label: lang === 'es' ? 'Habitaciones' : 'Bedrooms' },
    { value: '3.5', label: lang === 'es' ? 'Baños' : 'Baths' },
    { value: '2.5h', label: lang === 'es' ? 'de CDMX' : 'from CDMX' },
  ]
  const tabDefs = [
    { key: 'inicio', label: t.tabHome, href: '#inicio', icon: 'home', center: false },
    { key: 'galeria', label: t.tabGal, href: '#galeria', icon: 'image', center: false },
    { key: 'reservar', label: t.reservarBtn, href: '#reservar', icon: 'calendar', center: true },
    { key: 'actividades', label: t.tabDo, href: '#actividades', icon: 'compass', center: false },
    { key: 'zona', label: t.tabArea, href: '#zona', icon: 'pin', center: false },
  ]

  const sectionGap = 'repeat(auto-fit,minmax(320px,1fr))'

  return (
    <div id="app-body" style={CSS({ fontFamily: "'Hanken Grotesk',sans-serif", background: '#EFEDE4', color: '#1C2B22', minHeight: '100%', overflowX: 'hidden' })}>

      {/* ===================== TOP NAV ===================== */}
      <nav style={CSS({ position: 'sticky', top: 0, zIndex: 50, background: 'rgba(239,237,228,0.82)', backdropFilter: 'blur(14px)', borderBottom: '1px solid #E2DECF' })}>
        <div style={CSS({ maxWidth: 1180, margin: '0 auto', padding: '14px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20 })}>
          <a href="#inicio" style={CSS({ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 11 })}>
            <span style={CSS({ width: 38, height: 38, borderRadius: '50%', background: '#15241C', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 })}>
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#C8924A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22V12M12 12c0-4 2-7 5-9M12 12c0-4-2-7-5-9M12 16c2.5-1.5 4-3.5 4.5-6M12 16c-2.5-1.5-4-3.5-4.5-6" /></svg>
            </span>
            <span style={CSS({ display: 'flex', flexDirection: 'column', gap: 2 })}>
              <span style={CSS({ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: 17, letterSpacing: '-0.02em', color: '#15241C' })}>La casa de Gustavo</span>
              <span style={CSS({ fontSize: 9, letterSpacing: '0.28em', textTransform: 'uppercase', color: '#8A9682' })}>Avándaro · Bosque &amp; Lago</span>
            </span>
          </a>
          <div id="topnav-links" style={CSS({ display: 'flex', alignItems: 'center', gap: 30 })}>
            {navItems.map((n) => (
              <a key={n.href} href={n.href} style={CSS({ textDecoration: 'none', color: '#4B5A4A', fontSize: 13.5, fontWeight: 500 })}>{n.label}</a>
            ))}
          </div>
          <div style={CSS({ display: 'flex', alignItems: 'center', gap: 10 })}>
            <button onClick={() => setLang((l) => (l === 'es' ? 'en' : 'es'))} style={CSS({ cursor: 'pointer', background: 'transparent', border: '1px solid #D8D2C2', color: '#15241C', fontFamily: "'Hanken Grotesk'", fontWeight: 600, fontSize: 11, letterSpacing: '0.12em', padding: '8px 12px', borderRadius: '100px' })}>{lang === 'es' ? 'EN' : 'ES'}</button>
            <a id="nav-cta" href="#reservar" style={CSS({ textDecoration: 'none', background: '#15241C', color: '#F4F2EA', fontWeight: 600, fontSize: 13, padding: '11px 20px', borderRadius: '100px' })}>{t.reservarBtn}</a>
          </div>
        </div>
      </nav>

      {/* ===================== HERO ===================== */}
      <section id="inicio" style={CSS({ maxWidth: 1180, margin: '0 auto', padding: '40px 22px 24px' })}>
        <div style={CSS({ display: 'grid', gridTemplateColumns: sectionGap, gap: 40, alignItems: 'center' })}>
          <div>
            <div style={CSS({ display: 'inline-flex', alignItems: 'center', gap: 9, background: '#fff', border: '1px solid #E6E2D4', padding: '7px 14px', borderRadius: '100px', marginBottom: 26 })}>
              <span style={CSS({ width: 7, height: 7, borderRadius: '50%', background: '#C8924A' })} />
              <span style={CSS({ fontSize: 11, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#6E7A68', fontWeight: 600 })}>{t.heroEyebrow}</span>
            </div>
            <h1 style={CSS({ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: 'clamp(42px,6.4vw,76px)', lineHeight: 0.98, letterSpacing: '-0.035em', margin: 0, color: '#15241C' })}>{t.heroTitle}</h1>
            <p style={CSS({ fontSize: 'clamp(16px,2vw,19px)', lineHeight: 1.55, color: '#566453', maxWidth: '42ch', margin: '24px 0 0' })}>{t.heroSub}</p>
            <div style={CSS({ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 14, marginTop: 34 })}>
              <a href="#reservar" style={CSS({ textDecoration: 'none', background: '#C8924A', color: '#15241C', fontWeight: 700, fontSize: 15, padding: '16px 28px', borderRadius: '100px' })}>{t.heroCtaBook}</a>
              <button onClick={openVoice} style={CSS({ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 11, background: '#15241C', border: 'none', color: '#F4F2EA', fontFamily: "'Hanken Grotesk'", fontWeight: 600, fontSize: 15, padding: '14px 16px 14px 22px', borderRadius: '100px' })}>
                {t.heroCtaVoice}
                <span style={CSS({ width: 34, height: 34, borderRadius: '50%', background: '#C8924A', display: 'flex', alignItems: 'center', justifyContent: 'center' })}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#15241C" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="23" /></svg>
                </span>
              </button>
            </div>
          </div>
          <div style={CSS({ position: 'relative' })}>
            <div style={CSS({ position: 'relative', borderRadius: 28, overflow: 'hidden', aspectRatio: '4 / 4.4', boxShadow: '0 30px 60px -34px rgba(21,36,28,0.5)' })}>
              <img src="https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=1100&q=75" alt="Casa entre pinos" style={CSS({ width: '100%', height: '100%', objectFit: 'cover' })} />
              <div style={CSS({ position: 'absolute', left: 18, bottom: 18, display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(244,242,234,0.9)', backdropFilter: 'blur(8px)', padding: '9px 14px', borderRadius: '100px' })}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#15241C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                <span style={CSS({ fontSize: 12, fontWeight: 600, color: '#15241C' })}>Avándaro, Edo. Méx.</span>
              </div>
            </div>
          </div>
        </div>

        {/* stats row */}
        <div style={CSS({ marginTop: 40, background: '#fff', border: '1px solid #E6E2D4', borderRadius: 22, padding: 8, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))' })}>
          {heroStats.map((s) => (
            <div key={s.label} style={CSS({ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 5 })}>
              <div style={CSS({ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: 30, color: '#15241C', lineHeight: 1 })}>{s.value}</div>
              <div style={CSS({ fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#8A9682' })}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ===================== LA CASA ===================== */}
      <section id="casa" style={CSS({ maxWidth: 1180, margin: '0 auto', padding: '80px 22px' })}>
        <div style={CSS({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 48, alignItems: 'center' })}>
          <div>
            <div style={CSS({ fontSize: 12, letterSpacing: '0.22em', textTransform: 'uppercase', color: '#C8924A', fontWeight: 600 })}>{t.casaKicker}</div>
            <h2 style={CSS({ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: 'clamp(32px,4.2vw,48px)', lineHeight: 1.02, letterSpacing: '-0.025em', margin: '16px 0 0', color: '#15241C' })}>{t.casaTitle}</h2>
            <p style={CSS({ fontSize: 16.5, lineHeight: 1.7, color: '#566453', margin: '22px 0 0', maxWidth: '48ch' })}>{t.casaBody}</p>
            <div style={CSS({ display: 'flex', flexDirection: 'column', gap: 13, marginTop: 30 })}>
              {t.casaPoints.map((p) => (
                <div key={p} style={CSS({ display: 'flex', alignItems: 'center', gap: 14 })}>
                  <span style={CSS({ width: 30, height: 30, flexShrink: 0, borderRadius: '50%', background: '#F3E7D3', display: 'flex', alignItems: 'center', justifyContent: 'center' })}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#C8924A" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                  </span>
                  <span style={CSS({ fontSize: 15.5, color: '#3A483A' })}>{p}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={CSS({ display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '190px 190px', gap: 12 })}>
            <div style={CSS({ gridRow: 'span 2', borderRadius: 20, overflow: 'hidden' })}><img src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=75" alt="Sala" style={CSS({ width: '100%', height: '100%', objectFit: 'cover' })} /></div>
            <div style={CSS({ borderRadius: 20, overflow: 'hidden' })}><img src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=75" alt="Terraza" style={CSS({ width: '100%', height: '100%', objectFit: 'cover' })} /></div>
            <div style={CSS({ borderRadius: 20, overflow: 'hidden' })}><img src="https://images.unsplash.com/photo-1556912173-3bb406ef7e77?auto=format&fit=crop&w=800&q=75" alt="Cocina" style={CSS({ width: '100%', height: '100%', objectFit: 'cover' })} /></div>
          </div>
        </div>
      </section>

      {/* ===================== GALERÍA ===================== */}
      <section id="galeria" style={CSS({ background: '#fff', padding: '80px 0', borderTop: '1px solid #E6E2D4', borderBottom: '1px solid #E6E2D4' })}>
        <div style={CSS({ maxWidth: 1180, margin: '0 auto', padding: '0 22px' })}>
          <div style={CSS({ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 20, marginBottom: 34 })}>
            <div>
              <div style={CSS({ fontSize: 12, letterSpacing: '0.22em', textTransform: 'uppercase', color: '#C8924A', fontWeight: 600 })}>{t.galKicker}</div>
              <h2 style={CSS({ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: 'clamp(32px,4.2vw,48px)', lineHeight: 1.02, letterSpacing: '-0.025em', margin: '12px 0 0', color: '#15241C' })}>{t.galTitle}</h2>
            </div>
            <div style={CSS({ display: 'flex', flexWrap: 'wrap', gap: 9 })}>
              {galCats.map((c) => (
                <button key={c.key} onClick={() => setGalCat(c.key)} style={pill(galCat === c.key)}>{c.label}</button>
              ))}
            </div>
          </div>
          <div style={CSS({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 14 })}>
            {galItems.map((g) => (
              <div key={g.id} style={CSS({ position: 'relative', borderRadius: 20, overflow: 'hidden', height: 264 })}>
                <img src={imgUrl(g.id, 600)} alt={Lf(g)} style={CSS({ width: '100%', height: '100%', objectFit: 'cover' })} />
                <div style={CSS({ position: 'absolute', left: 0, right: 0, bottom: 0, padding: 16, background: 'linear-gradient(180deg, transparent, rgba(21,36,28,0.78))', pointerEvents: 'none' })}>
                  <span style={CSS({ fontSize: 13.5, fontWeight: 600, color: '#F4F2EA' })}>{Lf(g)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== AMENIDADES ===================== */}
      <section id="amenidades" style={CSS({ maxWidth: 1180, margin: '0 auto', padding: '80px 22px' })}>
        <div style={CSS({ textAlign: 'center', marginBottom: 42 })}>
          <div style={CSS({ fontSize: 12, letterSpacing: '0.22em', textTransform: 'uppercase', color: '#C8924A', fontWeight: 600 })}>{t.amenKicker}</div>
          <h2 style={CSS({ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: 'clamp(32px,4.2vw,48px)', lineHeight: 1.02, letterSpacing: '-0.025em', margin: '12px 0 0', color: '#15241C' })}>{t.amenTitle}</h2>
        </div>
        <div style={CSS({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: 12 })}>
          {AMEN.map((a) => (
            <div key={a.ic} style={CSS({ background: '#fff', border: '1px solid #E6E2D4', borderRadius: 18, padding: 24, display: 'flex', flexDirection: 'column', gap: 16 })}>
              <span style={CSS({ width: 44, height: 44, borderRadius: 13, background: '#F3E7D3', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#C8924A' })}><Icon name={a.ic} /></span>
              <span style={CSS({ fontSize: 15, fontWeight: 600, color: '#1C2B22' })}>{Lf(a)}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ===================== ACTIVIDADES ===================== */}
      <section id="actividades" style={CSS({ background: '#fff', padding: '80px 0', borderTop: '1px solid #E6E2D4', borderBottom: '1px solid #E6E2D4' })}>
        <div style={CSS({ maxWidth: 1180, margin: '0 auto', padding: '0 22px' })}>
          <div style={CSS({ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 22, marginBottom: 34 })}>
            <div>
              <div style={CSS({ fontSize: 12, letterSpacing: '0.22em', textTransform: 'uppercase', color: '#C8924A', fontWeight: 600 })}>{t.actKicker}</div>
              <h2 style={CSS({ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: 'clamp(32px,4.2vw,48px)', lineHeight: 1.02, letterSpacing: '-0.025em', margin: '12px 0 0', color: '#15241C' })}>{t.actTitle}</h2>
            </div>
            <div style={CSS({ display: 'inline-flex', background: '#F1EFE6', border: '1px solid #E6E2D4', borderRadius: '100px', padding: 4 })}>
              <button onClick={() => setActTab('indoor')} style={tabStyle(actTab === 'indoor')}>{t.actTabIndoor}</button>
              <button onClick={() => setActTab('outdoor')} style={tabStyle(actTab === 'outdoor')}>{t.actTabOutdoor}</button>
            </div>
          </div>
          <div style={CSS({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 16 })}>
            {activities.map((a) => (
              <div key={a.id} style={CSS({ background: '#FBFAF5', border: '1px solid #E6E2D4', borderRadius: 20, overflow: 'hidden' })}>
                <div style={CSS({ height: 168, overflow: 'hidden' })}><img src={imgUrl(a.id, 600)} alt={Lf(a)} style={CSS({ width: '100%', height: '100%', objectFit: 'cover' })} /></div>
                <div style={CSS({ padding: 20 })}>
                  <span style={CSS({ fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#C8924A', fontWeight: 700 })}>{lang === 'es' ? a.tagEs : a.tagEn}</span>
                  <h3 style={CSS({ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 600, fontSize: 20, margin: '8px 0 0', color: '#15241C' })}>{Lf(a)}</h3>
                  <p style={CSS({ fontSize: 14, lineHeight: 1.6, color: '#667364', margin: '8px 0 0' })}>{lang === 'es' ? a.dEs : a.dEn}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== EXPLORA LA ZONA ===================== */}
      <section id="zona" style={CSS({ maxWidth: 1180, margin: '0 auto', padding: '80px 22px' })}>
        <div style={CSS({ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 20, marginBottom: 14 })}>
          <div>
            <div style={CSS({ fontSize: 12, letterSpacing: '0.22em', textTransform: 'uppercase', color: '#C8924A', fontWeight: 600 })}>{t.zonaKicker}</div>
            <h2 style={CSS({ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: 'clamp(32px,4.2vw,48px)', lineHeight: 1.02, letterSpacing: '-0.025em', margin: '12px 0 0', color: '#15241C' })}>{t.zonaTitle}</h2>
          </div>
          <p style={CSS({ fontSize: 15, color: '#667364', maxWidth: '34ch', margin: 0 })}>{t.zonaSub}</p>
        </div>

        {/* MAP */}
        <div style={CSS({ border: '1px solid #E6E2D4', borderRadius: 24, overflow: 'hidden', margin: '28px 0', background: '#fff' })}>
          <div style={CSS({ display: 'flex', flexWrap: 'wrap', gap: 8, padding: 16 })}>
            {LOCS.map((m) => {
              const active = m.key === selLoc
              return (
                <button key={m.key} onClick={() => setSelLoc(m.key)} style={CSS({
                  cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8,
                  fontFamily: "'Hanken Grotesk'", fontWeight: active ? 600 : 500, fontSize: 13,
                  padding: '9px 15px', borderRadius: '100px',
                  border: '1px solid ' + (active ? '#15241C' : '#DDD7C7'),
                  background: active ? '#15241C' : '#fff',
                  color: active ? '#F4F2EA' : '#5F6E5E',
                })}>
                  <span style={CSS({ width: 9, height: 9, borderRadius: '50%', flexShrink: 0, background: m.hl ? '#C8924A' : (active ? '#C8924A' : '#9AA391') })} />
                  {Lf(m)}
                </button>
              )
            })}
          </div>
          <div style={CSS({ position: 'relative', height: 380, borderTop: '1px solid #EEEADD' })}>
            <iframe title="Mapa de la zona" src={mapEmbedSrc} style={CSS({ width: '100%', height: '100%', border: 0, display: 'block' })} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
          <div style={CSS({ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: 16 })}>
            <div style={CSS({ display: 'flex', flexDirection: 'column', gap: 2 })}>
              <span style={CSS({ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 600, fontSize: 17, color: '#15241C' })}>{Lf(sel)}</span>
              <span style={CSS({ fontSize: 13, color: '#667364' })}>{lang === 'es' ? sel.dEs : sel.dEn}</span>
            </div>
            <a href={selLocLink} target="_blank" rel="noopener" style={CSS({ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8, background: '#15241C', color: '#F4F2EA', fontWeight: 600, fontSize: 13, padding: '11px 18px', borderRadius: '100px' })}>
              {t.mapOpen}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><line x1="7" y1="17" x2="17" y2="7" /><polyline points="7 7 17 7 17 17" /></svg>
            </a>
          </div>
        </div>

        <div style={CSS({ display: 'flex', flexWrap: 'wrap', gap: 9, marginBottom: 22 })}>
          {zCats.map((c) => (
            <button key={c.key} onClick={() => setZonaCat(c.key)} style={pill(zonaCat === c.key)}>{c.label}</button>
          ))}
        </div>

        <div style={CSS({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(258px,1fr))', gap: 16 })}>
          {zonaItems.map((z) => (
            <div key={z.id} style={CSS({ background: '#fff', border: '1px solid #E6E2D4', borderRadius: 20, overflow: 'hidden' })}>
              <div style={CSS({ position: 'relative', height: 152, overflow: 'hidden' })}>
                <img src={imgUrl(z.id, 600)} alt={Lf(z)} style={CSS({ width: '100%', height: '100%', objectFit: 'cover' })} />
                <span style={CSS({ position: 'absolute', top: 12, left: 12, fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 700, color: '#15241C', background: 'rgba(244,242,234,0.92)', padding: '5px 11px', borderRadius: '100px' })}>{lang === 'es' ? z.tEs : z.tEn}</span>
              </div>
              <div style={CSS({ padding: 18 })}>
                <h3 style={CSS({ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 600, fontSize: 18, margin: 0, color: '#15241C' })}>{Lf(z)}</h3>
                <p style={CSS({ fontSize: 13.5, lineHeight: 1.55, color: '#667364', margin: '7px 0 0' })}>{lang === 'es' ? z.dEs : z.dEn}</p>
                <div style={CSS({ display: 'flex', alignItems: 'center', gap: 7, marginTop: 14, fontSize: 12, color: '#9AA391' })}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#C8924A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                  {z.dist}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ===================== RESERVAR / CALENDARIO ===================== */}
      <section id="reservar" style={CSS({ background: '#fff', padding: '80px 0', borderTop: '1px solid #E6E2D4' })}>
        <div style={CSS({ maxWidth: 1080, margin: '0 auto', padding: '0 22px' })}>
          <div style={CSS({ textAlign: 'center', marginBottom: 42 })}>
            <div style={CSS({ fontSize: 12, letterSpacing: '0.22em', textTransform: 'uppercase', color: '#C8924A', fontWeight: 600 })}>{t.calKicker}</div>
            <h2 style={CSS({ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: 'clamp(32px,4.2vw,48px)', lineHeight: 1.02, letterSpacing: '-0.025em', margin: '12px 0 0', color: '#15241C' })}>{t.calTitle}</h2>
            <p style={CSS({ fontSize: 16, color: '#667364', margin: '14px auto 0', maxWidth: '44ch' })}>{t.calSub}</p>
          </div>

          <div style={CSS({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 22, alignItems: 'start' })}>
            {/* calendar */}
            <div style={CSS({ background: '#FBFAF5', border: '1px solid #E6E2D4', borderRadius: 24, padding: 26 })}>
              <div style={CSS({ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 })}>
                <button onClick={prevMonth} style={CSS({ cursor: 'pointer', width: 38, height: 38, borderRadius: '50%', background: '#fff', border: '1px solid #E2DECF', color: '#15241C', display: 'flex', alignItems: 'center', justifyContent: 'center' })}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
                </button>
                <div style={CSS({ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 600, fontSize: 19, color: '#15241C' })}>{monthLabel}</div>
                <button onClick={nextMonth} style={CSS({ cursor: 'pointer', width: 38, height: 38, borderRadius: '50%', background: '#fff', border: '1px solid #E2DECF', color: '#15241C', display: 'flex', alignItems: 'center', justifyContent: 'center' })}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
                </button>
              </div>
              <div style={CSS({ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 6, marginBottom: 8 })}>
                {weekdays.map((w, i) => (
                  <div key={i} style={CSS({ textAlign: 'center', fontSize: 11, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#A6AE9C', fontWeight: 600 })}>{w}</div>
                ))}
              </div>
              <div style={CSS({ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 6 })}>
                {calDays.map((d, i) => (
                  <button key={i} onClick={d.onClick || undefined} style={d.style}>{d.label}</button>
                ))}
              </div>
              <div style={CSS({ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 20, paddingTop: 18, borderTop: '1px solid #E6E2D4' })}>
                <div style={CSS({ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, color: '#667364' })}><span style={CSS({ width: 11, height: 11, borderRadius: 3, background: '#C8924A' })} />{t.legendSel}</div>
                <div style={CSS({ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, color: '#667364' })}><span style={CSS({ width: 11, height: 11, borderRadius: 3, background: '#E8E3D6' })} />{t.legendBusy}</div>
                <div style={CSS({ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, color: '#667364' })}><span style={CSS({ width: 11, height: 11, borderRadius: 3, border: '1px solid #CFC9B8' })} />{t.legendFree}</div>
              </div>
            </div>

            {/* summary */}
            <div style={CSS({ background: '#15241C', borderRadius: 24, padding: 28, display: 'flex', flexDirection: 'column', gap: 18 })}>
              <div style={CSS({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 })}>
                <div>
                  <div style={CSS({ fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#7E9072' })}>{t.sumCheckin}</div>
                  <div style={CSS({ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 600, fontSize: 18, color: '#F0EBDD', marginTop: 4 })}>{checkInLabel}</div>
                </div>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#C8924A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>
                <div style={CSS({ textAlign: 'right' })}>
                  <div style={CSS({ fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#7E9072' })}>{t.sumCheckout}</div>
                  <div style={CSS({ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 600, fontSize: 18, color: '#F0EBDD', marginTop: 4 })}>{checkOutLabel}</div>
                </div>
              </div>
              <div style={CSS({ height: 1, background: '#2A3E32' })} />
              <div style={CSS({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 14, color: '#C4C9BC' })}>
                <span>{nightsText}</span>
                <span>{priceLine}</span>
              </div>
              <div style={CSS({ display: 'flex', justifyContent: 'space-between', alignItems: 'center' })}>
                <span style={CSS({ fontSize: 14, color: '#C4C9BC' })}>{t.sumService}</span>
                <span style={CSS({ fontSize: 14, color: '#C4C9BC' })}>{serviceLine}</span>
              </div>
              <div style={CSS({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: 16, borderTop: '1px solid #2A3E32' })}>
                <span style={CSS({ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 600, fontSize: 18, color: '#F0EBDD' })}>{t.sumTotal}</span>
                <span style={CSS({ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: 28, color: '#C8924A' })}>{totalLine}</span>
              </div>
              <button onClick={openVoice} style={CSS({ cursor: 'pointer', background: '#C8924A', color: '#15241C', fontFamily: "'Hanken Grotesk'", fontWeight: 700, fontSize: 15, padding: 16, border: 'none', borderRadius: 14, marginTop: 4 })}>{t.calBtn}</button>
              <p style={CSS({ fontSize: 12, color: '#7E9072', textAlign: 'center', margin: 0, lineHeight: 1.5 })}>{t.calNote}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== FOOTER ===================== */}
      <footer style={CSS({ background: '#15241C', padding: '60px 22px 40px' })}>
        <div style={CSS({ maxWidth: 1180, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 36 })}>
          <div>
            <div style={CSS({ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: 22, letterSpacing: '-0.02em', color: '#F0EBDD' })}>La casa de Gustavo</div>
            <p style={CSS({ fontSize: 14, color: '#8FA084', lineHeight: 1.6, margin: '12px 0 0', maxWidth: '34ch' })}>{t.footTagline}</p>
          </div>
          <div>
            <div style={CSS({ fontSize: 11, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#C8924A', fontWeight: 600, marginBottom: 14 })}>{t.footContactLbl}</div>
            <div style={CSS({ fontSize: 14, color: '#C4C9BC', lineHeight: 2 })}>WhatsApp +52 726 000 0000<br />Reservaciones por voz o chat<br />{t.footResp}</div>
          </div>
          <div>
            <div style={CSS({ fontSize: 11, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#C8924A', fontWeight: 600, marginBottom: 14 })}>{t.footLocLbl}</div>
            <div style={CSS({ fontSize: 14, color: '#C4C9BC', lineHeight: 2 })}>Avándaro, Valle de Bravo<br />Estado de México<br />{t.footLocNote}</div>
          </div>
        </div>
        <div style={CSS({ maxWidth: 1180, margin: '40px auto 0', paddingTop: 24, borderTop: '1px solid #2A3E32', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, fontSize: 12, color: '#6E8270' })}>
          <span>© 2026 La casa de Gustavo · Avándaro</span>
          <span>{t.footRights}</span>
        </div>
      </footer>

      {/* ===================== BOTTOM TABS (mobile) ===================== */}
      <div id="bottom-tabs" style={CSS({ display: 'none', position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 50, background: 'rgba(255,255,255,0.96)', backdropFilter: 'blur(14px)', borderTop: '1px solid #E6E2D4', alignItems: 'center', justifyContent: 'space-around', padding: '8px 8px 14px' })}>
        {tabDefs.map((d) => d.center ? (
          <a key={d.key} href={d.href} style={CSS({ textDecoration: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, flex: 1, marginTop: -22 })}>
            <span style={CSS({ width: 52, height: 52, borderRadius: '50%', background: '#C8924A', color: '#15241C', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 20px -6px rgba(200,146,74,0.6)' })}><Icon name={d.icon} /></span>
            <span style={CSS({ fontSize: 10, fontWeight: 700, color: '#15241C' })}>{d.label}</span>
          </a>
        ) : (
          <a key={d.key} href={d.href} style={CSS({ textDecoration: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, flex: 1 })}>
            <span style={CSS({ color: '#8A9682', display: 'flex' })}><Icon name={d.icon} /></span>
            <span style={CSS({ fontSize: 10, fontWeight: 600, color: '#8A9682' })}>{d.label}</span>
          </a>
        ))}
      </div>

      {/* ===================== VOICE FAB ===================== */}
      <button onClick={openVoice} style={CSS({ cursor: 'pointer', position: 'fixed', right: 22, bottom: 96, zIndex: 60, width: 58, height: 58, borderRadius: '50%', background: '#C8924A', border: 'none', boxShadow: '0 12px 30px -8px rgba(200,146,74,0.55)', display: voiceOpen ? 'none' : 'flex', alignItems: 'center', justifyContent: 'center', animation: 'ripple 2.6s infinite' })}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#15241C" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="23" /></svg>
      </button>

      {/* ===================== VOICE PANEL ===================== */}
      <div onClick={closeVoice} style={CSS({ position: 'fixed', inset: 0, background: 'rgba(21,36,28,0.4)', backdropFilter: 'blur(3px)', zIndex: 70, display: voiceOpen ? 'block' : 'none' })} />
      <div style={CSS({ position: 'fixed', right: 0, bottom: 0, zIndex: 80, width: 'min(430px, 100vw)', height: 'min(660px, 92vh)', background: '#FBFAF5', borderTop: '1px solid #E6E2D4', borderLeft: '1px solid #E6E2D4', borderRadius: '22px 22px 0 0', boxShadow: '0 -10px 50px rgba(21,36,28,0.18)', display: voiceOpen ? 'flex' : 'none', flexDirection: 'column', overflow: 'hidden' })}>
        <div style={CSS({ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 22px', borderBottom: '1px solid #E6E2D4' })}>
          <div style={CSS({ display: 'flex', alignItems: 'center', gap: 12 })}>
            <span style={CSS({ width: 42, height: 42, borderRadius: 13, background: '#F3E7D3', display: 'flex', alignItems: 'center', justifyContent: 'center' })}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#C8924A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="23" /></svg>
            </span>
            <div>
              <div style={CSS({ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 600, fontSize: 16, color: '#15241C' })}>{t.voiceTitle}</div>
              <div style={CSS({ fontSize: 12, color: '#8A9682' })}>{voiceStatus}</div>
            </div>
          </div>
          <button onClick={closeVoice} style={CSS({ cursor: 'pointer', width: 34, height: 34, borderRadius: '50%', background: '#F1EFE6', border: '1px solid #E6E2D4', color: '#667364', display: 'flex', alignItems: 'center', justifyContent: 'center' })}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
          </button>
        </div>

        <div ref={scrollRef} style={CSS({ flex: 1, overflowY: 'auto', padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 13 })}>
          {messages.map((m, i) => (
            <div key={i} style={CSS({ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' })}>
              <div style={m.role === 'user'
                ? CSS({ maxWidth: '82%', background: '#15241C', color: '#F4F2EA', padding: '11px 15px', borderRadius: '16px 16px 4px 16px', fontSize: 14, lineHeight: 1.5, fontWeight: 500 })
                : CSS({ maxWidth: '82%', background: '#F4F2EA', color: '#1C2B22', border: '1px solid #E6E2D4', padding: '11px 15px', borderRadius: '16px 16px 16px 4px', fontSize: 14, lineHeight: 1.5 })}>
                {m.text}
              </div>
            </div>
          ))}
          {thinking && (
            <div style={CSS({ alignSelf: 'flex-start', display: 'flex', gap: 5, padding: '12px 16px', background: '#F1EFE6', border: '1px solid #E6E2D4', borderRadius: 16 })}>
              <span style={CSS({ width: 7, height: 7, borderRadius: '50%', background: '#C8924A', animation: 'blink 1s infinite' })} />
              <span style={CSS({ width: 7, height: 7, borderRadius: '50%', background: '#C8924A', animation: 'blink 1s infinite .2s' })} />
              <span style={CSS({ width: 7, height: 7, borderRadius: '50%', background: '#C8924A', animation: 'blink 1s infinite .4s' })} />
            </div>
          )}
        </div>

        <div style={CSS({ padding: '16px 22px 20px', borderTop: '1px solid #E6E2D4' })}>
          <div style={CSS({ display: 'flex', alignItems: 'center', gap: 11 })}>
            <button onClick={toggleMic} style={listening
              ? CSS({ cursor: 'pointer', width: 46, height: 46, flexShrink: 0, borderRadius: '50%', background: '#C8924A', border: 'none', color: '#15241C', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'ripple 1.2s infinite' })
              : CSS({ cursor: 'pointer', width: 46, height: 46, flexShrink: 0, borderRadius: '50%', background: '#F1EFE6', border: '1px solid #E2DECF', color: '#C8924A', display: 'flex', alignItems: 'center', justifyContent: 'center' })}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="23" /></svg>
            </button>
            <input
              value={voiceInput}
              onChange={(e) => setVoiceInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') sendVoiceText() }}
              placeholder={t.voicePlaceholder}
              style={CSS({ flex: 1, background: '#F6F4EC', border: '1px solid #E2DECF', borderRadius: '100px', padding: '14px 18px', color: '#15241C', fontFamily: "'Hanken Grotesk'", fontSize: 14, outline: 'none' })}
            />
            <button onClick={sendVoiceText} style={CSS({ cursor: 'pointer', width: 46, height: 46, flexShrink: 0, borderRadius: '50%', background: '#15241C', border: 'none', color: '#C8924A', display: 'flex', alignItems: 'center', justifyContent: 'center' })}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
            </button>
          </div>
          <div style={CSS({ fontSize: 11, color: '#A6AE9C', textAlign: 'center', marginTop: 10 })}>{t.voiceHint}</div>
        </div>
      </div>
    </div>
  )
}
