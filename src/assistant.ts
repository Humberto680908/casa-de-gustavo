import type { Lang } from './data'
import { NIGHTLY_PRICE, SERVICE_FEE } from './data'

export interface Msg { role: 'user' | 'bot'; text: string }

const fmt = (x: number) => '$' + Math.round(x).toLocaleString('en-US')

function facts(lang: Lang): string {
  return [
    'Eres el asistente de reservas de "La casa de Gustavo", una casa-club privada en Avándaro, Valle de Bravo, Estado de México.',
    'Datos: hasta 8 huéspedes, 4 habitaciones, 3.5 baños. Precio ' + fmt(NIGHTLY_PRICE) + ' MXN por noche + ' + fmt(SERVICE_FEE) + ' de servicio y limpieza. Mínimo 2 noches en fin de semana. Check-in 3pm, check-out 12pm. A 2.5 horas de la Ciudad de México.',
    'Amenidades: chimenea de leña, jacuzzi/spa, cocina de chef, sonido en toda la casa, cine en casa, sala de vinilos, cava de vinos, Wi-Fi de fibra, estacionamiento techado.',
    'Actividades: kayak y vela en el lago, senderismo, ciclismo de montaña, parapente, fogata nocturna, golf en el Club de Golf Avándaro.',
    'Restaurantes cerca: El Pinar (mexicana de autor), Trattoria del Lago (italiana), Brasa & Leña (parrilla).',
    'Naturaleza cerca: Lago de Avándaro, Cascada Velo de Novia, mirador La Peña.',
    'Tono: anfitrión cálido y cercano, breve (2 a 4 frases). Ayuda a elegir fechas, número de personas y actividades. Para confirmar una reservación pide nombre, fechas y número de personas; luego di que enviarás la confirmación por WhatsApp.',
    lang === 'es' ? 'Responde SIEMPRE en español.' : 'Always respond in English.',
  ].join(' ')
}

function buildPrompt(history: Msg[], text: string, lang: Lang): string {
  const hist = history
    .slice(-8)
    .map((m) => (m.role === 'user' ? (lang === 'es' ? 'Huésped: ' : 'Guest: ') : (lang === 'es' ? 'Asistente: ' : 'Assistant: ')) + m.text)
    .join('\n')
  return (
    facts(lang) + '\n\n' + (hist ? hist + '\n' : '') +
    (lang === 'es' ? 'Huésped: ' : 'Guest: ') + text + '\n' +
    (lang === 'es' ? 'Asistente:' : 'Assistant:')
  )
}

// Optional real backend. Set VITE_ASSISTANT_URL to a POST endpoint that accepts
// { prompt } and returns { reply }. Falls back to window.claude.complete (design
// runtime) and then to a local rule-based assistant so the app always responds.
async function callBackend(prompt: string): Promise<string | null> {
  const url = import.meta.env.VITE_ASSISTANT_URL as string | undefined
  if (url) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      })
      if (res.ok) {
        const data = await res.json()
        if (data && typeof data.reply === 'string') return data.reply
      }
    } catch {
      /* fall through */
    }
  }
  const w = window as unknown as { claude?: { complete?: (a: unknown) => Promise<string> } }
  if (w.claude?.complete) {
    try {
      return await w.claude.complete({ messages: [{ role: 'user', content: prompt }] })
    } catch {
      /* fall through */
    }
  }
  return null
}

function localReply(text: string, lang: Lang): string {
  const q = text.toLowerCase()
  const es = lang === 'es'
  const has = (...kw: string[]) => kw.some((k) => q.includes(k))

  if (has('precio', 'cuesta', 'cuanto', 'cuánto', 'tarifa', 'price', 'cost', 'how much', 'rate'))
    return es
      ? `La casa cuesta ${fmt(NIGHTLY_PRICE)} MXN por noche más ${fmt(SERVICE_FEE)} de servicio y limpieza, con mínimo 2 noches en fin de semana. ¿Para qué fechas y cuántas personas serían?`
      : `The house is ${fmt(NIGHTLY_PRICE)} MXN per night plus ${fmt(SERVICE_FEE)} service & cleaning, with a 2-night minimum on weekends. What dates and how many guests?`

  if (has('personas', 'huesped', 'huéspedes', 'capacidad', 'cuantos', 'cuántos', 'guests', 'people', 'capacity', 'sleep'))
    return es
      ? 'La casa recibe hasta 8 huéspedes en 4 habitaciones con 3.5 baños. ¿Cuántos vienen y para qué fechas?'
      : 'The house hosts up to 8 guests across 4 bedrooms and 3.5 baths. How many of you, and for what dates?'

  if (has('actividad', 'hacer', 'kayak', 'lago', 'senderismo', 'parapente', 'golf', 'fogata', 'activit', 'do', 'hik', 'lake'))
    return es
      ? 'Hay mucho que hacer: kayak y vela en el lago, senderismo entre pinos, ciclismo, parapente, golf y fogatas de noche. ¿Te interesa algo en especial?'
      : 'There’s plenty to do: lake kayaking and sailing, hiking among the pines, biking, paragliding, golf and night bonfires. Anything in particular?'

  if (has('amenidad', 'incluye', 'wifi', 'wi-fi', 'cocina', 'chimenea', 'jacuzzi', 'spa', 'amenit', 'include', 'kitchen', 'wifi'))
    return es
      ? 'Incluye chimenea de leña, jacuzzi/spa, cocina de chef, cine en casa, sala de vinilos, cava, Wi-Fi de fibra y estacionamiento techado. ¿Qué más te gustaría saber?'
      : 'It includes a wood fireplace, hot tub/spa, chef kitchen, home cinema, vinyl lounge, wine cellar, fiber Wi-Fi and covered parking. What else would you like to know?'

  if (has('comer', 'restaurante', 'comida', 'cenar', 'eat', 'restaurant', 'dining', 'food'))
    return es
      ? 'Cerca tienes El Pinar (mexicana de autor), Trattoria del Lago (italiana frente al lago) y Brasa & Leña (parrilla). ¿Quieres que te recomiende para tu grupo?'
      : 'Nearby you have El Pinar (Mexican author cuisine), Trattoria del Lago (Italian by the lake) and Brasa & Leña (grill). Want a recommendation for your group?'

  if (has('reservar', 'reserva', 'book', 'booking', 'confirm', 'apartar'))
    return es
      ? 'Con gusto. Para apartar tus fechas, ¿me compartes tu nombre, las fechas de llegada y salida y el número de personas? Te envío la confirmación por WhatsApp.'
      : 'Happy to help. To hold your dates, could you share your name, the arrival and departure dates, and the number of guests? I’ll send the confirmation by WhatsApp.'

  if (has('ubicacion', 'ubicación', 'donde', 'dónde', 'llegar', 'location', 'where', 'directions', 'cdmx'))
    return es
      ? 'Estamos en Avándaro, Valle de Bravo, a unas 2.5 horas de la Ciudad de México, entre el bosque y a pasos del lago. ¿Te gustaría el enlace para llegar?'
      : 'We’re in Avándaro, Valle de Bravo, about 2.5 hours from Mexico City, in the forest and steps from the lake. Would you like directions?'

  if (has('hola', 'buenas', 'hi', 'hello', 'hey'))
    return es
      ? '¡Hola! Bienvenido a La casa de Gustavo. ¿Para cuándo te gustaría venir y cuántas personas serían?'
      : 'Hi! Welcome to La casa de Gustavo. When would you like to come, and how many people?'

  return es
    ? 'Puedo ayudarte con fechas, precios, capacidad, amenidades y actividades en Avándaro. ¿Para cuándo y cuántas personas estás pensando?'
    : 'I can help with dates, pricing, capacity, amenities and activities in Avándaro. When are you thinking of coming, and how many people?'
}

function cleanup(reply: string): string {
  return (reply || '').trim().replace(/\*\*(.*?)\*\*/g, '$1').replace(/\*/g, '').replace(/__/g, '')
}

export async function getAssistantReply(history: Msg[], text: string, lang: Lang): Promise<string> {
  const prompt = buildPrompt(history, text, lang)
  const remote = await callBackend(prompt)
  if (remote && remote.trim()) return cleanup(remote)
  return cleanup(localReply(text, lang))
}
