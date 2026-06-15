export type Lang = 'es' | 'en'

export interface Copy {
  reservarBtn: string; heroEyebrow: string; heroTitle: string; heroSub: string
  heroCtaBook: string; heroCtaVoice: string
  casaKicker: string; casaTitle: string; casaBody: string; casaPoints: string[]
  galKicker: string; galTitle: string
  amenKicker: string; amenTitle: string
  actKicker: string; actTitle: string; actTabIndoor: string; actTabOutdoor: string
  zonaKicker: string; zonaTitle: string; zonaSub: string
  calKicker: string; calTitle: string; calSub: string
  legendSel: string; legendBusy: string; legendFree: string
  sumCheckin: string; sumCheckout: string; sumService: string; sumTotal: string
  calBtn: string; calNote: string
  voiceTitle: string; voicePlaceholder: string; voiceHint: string
  voiceReady: string; voiceListening: string; voiceThinking: string; voiceSpeaking: string
  voiceIntro: string
  footTagline: string; footContactLbl: string; footResp: string
  footLocLbl: string; footLocNote: string; footRights: string
  selecciona: string; noche: string; noches: string
  tabHome: string; tabGal: string; tabDo: string; tabArea: string
  mapOpen: string
}

export const C: Record<Lang, Copy> = {
  es: {
    reservarBtn: 'Reservar', heroEyebrow: 'Club privado · Avándaro',
    heroTitle: 'La casa de Gustavo',
    heroSub: 'Un refugio entre pinos para grupos de amigos que aman la naturaleza, la buena comida y la música.',
    heroCtaBook: 'Reservar fechas', heroCtaVoice: 'Hablar por voz',
    casaKicker: 'La casa', casaTitle: 'Bosque, lago y silencio',
    casaBody: 'Una casa de madera y piedra escondida en el bosque de Avándaro, a unos pasos del lago. Espacios amplios para reunirse, una cocina para cocinar juntos y terrazas para ver caer la tarde entre los pinos.',
    casaPoints: ['Hasta 8 huéspedes · 4 habitaciones', 'Chimenea, terraza y fogata', 'Cocina de chef equipada', 'Wi-Fi de fibra y sonido en toda la casa'],
    galKicker: 'Galería', galTitle: 'Cada rincón',
    amenKicker: 'Amenidades', amenTitle: 'Todo lo que necesitas',
    actKicker: 'Actividades', actTitle: 'Adentro y al aire libre', actTabIndoor: 'En la casa', actTabOutdoor: 'Al aire libre',
    zonaKicker: 'Explora la zona', zonaTitle: 'Avándaro y Valle de Bravo', zonaSub: 'Naturaleza, buena mesa y aventura a minutos de la casa.',
    calKicker: 'Reservaciones', calTitle: 'Reserva tus fechas', calSub: 'Elige tu llegada y salida. Confirmamos por voz o WhatsApp.',
    legendSel: 'Tus fechas', legendBusy: 'Ocupado', legendFree: 'Disponible',
    sumCheckin: 'Llegada', sumCheckout: 'Salida', sumService: 'Servicio y limpieza', sumTotal: 'Total',
    calBtn: 'Solicitar por voz', calNote: 'Mínimo 2 noches en fin de semana · Check-in 3pm, check-out 12pm',
    voiceTitle: 'Asistente de reservas', voicePlaceholder: 'Escribe o presiona el micrófono…',
    voiceHint: 'Conversación de reservación · ES/EN', voiceReady: 'Listo para ayudarte', voiceListening: 'Escuchando…', voiceThinking: 'Pensando…', voiceSpeaking: 'Hablando…',
    voiceIntro: '¡Hola! Soy el asistente de La casa de Gustavo en Avándaro. Puedo ayudarte con fechas, capacidad, actividades y reservaciones. ¿Para cuándo y cuántas personas?',
    footTagline: 'Un club privado entre el bosque y el lago de Avándaro. Reservaciones por voz o WhatsApp.',
    footContactLbl: 'Contacto', footResp: 'respuesta en minutos', footLocLbl: 'Ubicación', footLocNote: 'A 2.5 h de la Ciudad de México', footRights: 'Hecho con cariño en el bosque.',
    selecciona: 'Selecciona', noche: 'noche', noches: 'noches',
    tabHome: 'Inicio', tabGal: 'Galería', tabDo: 'Hacer', tabArea: 'Zona',
    mapOpen: 'Cómo llegar',
  },
  en: {
    reservarBtn: 'Book', heroEyebrow: 'Private club · Avándaro',
    heroTitle: 'La casa de Gustavo',
    heroSub: 'A refuge among the pines for groups of friends who love nature, good food and music.',
    heroCtaBook: 'Book your dates', heroCtaVoice: 'Talk by voice',
    casaKicker: 'The house', casaTitle: 'Forest, lake and silence',
    casaBody: 'A house of wood and stone tucked into the Avándaro forest, steps from the lake. Open spaces to gather, a kitchen to cook together, and terraces to watch the evening fall among the pines.',
    casaPoints: ['Up to 8 guests · 4 bedrooms', 'Fireplace, terrace and fire pit', 'Fully equipped chef kitchen', 'Fiber Wi-Fi and whole-home sound'],
    galKicker: 'Gallery', galTitle: 'Every corner',
    amenKicker: 'Amenities', amenTitle: 'Everything you need',
    actKicker: 'Activities', actTitle: 'Indoors and outdoors', actTabIndoor: 'In the house', actTabOutdoor: 'Outdoors',
    zonaKicker: 'Explore the area', zonaTitle: 'Avándaro & Valle de Bravo', zonaSub: 'Nature, great dining and adventure minutes from the house.',
    calKicker: 'Reservations', calTitle: 'Book your dates', calSub: 'Pick your arrival and departure. We confirm by voice or WhatsApp.',
    legendSel: 'Your dates', legendBusy: 'Booked', legendFree: 'Available',
    sumCheckin: 'Check-in', sumCheckout: 'Check-out', sumService: 'Service & cleaning', sumTotal: 'Total',
    calBtn: 'Request by voice', calNote: '2-night minimum on weekends · Check-in 3pm, check-out 12pm',
    voiceTitle: 'Booking assistant', voicePlaceholder: 'Type or press the microphone…',
    voiceHint: 'Reservation conversation · ES/EN', voiceReady: 'Ready to help', voiceListening: 'Listening…', voiceThinking: 'Thinking…', voiceSpeaking: 'Speaking…',
    voiceIntro: 'Hi! I’m the assistant for La casa de Gustavo in Avándaro. I can help with dates, capacity, activities and bookings. When would you come, and how many people?',
    footTagline: 'A private club between the forest and the lake of Avándaro. Bookings by voice or WhatsApp.',
    footContactLbl: 'Contact', footResp: 'reply in minutes', footLocLbl: 'Location', footLocNote: '2.5 h from Mexico City', footRights: 'Made with care in the forest.',
    selecciona: 'Select', noche: 'night', noches: 'nights',
    tabHome: 'Home', tabGal: 'Gallery', tabDo: 'Do', tabArea: 'Area',
    mapOpen: 'Get directions',
  },
}

export const IMG: Record<string, string> = {
  'gx-g1': '1586023492125-27b2c045efd7', 'gx-g2': '1556911220-bff31c812dba', 'gx-g3': '1505693416388-ac5ce068fe85',
  'gx-g4': '1600566753086-00f18fb6b3ea', 'gx-g5': '1416879595882-3373a0480b5b', 'gx-g6': '1449158743715-0a90ebb6d2d8',
  'gx-g7': '1454372182658-c712e4c5a1db', 'gx-g8': '1501785888041-af3ef285b470',
  'gx-i1': '1556912173-3bb406ef7e77', 'gx-i2': '1586023492125-27b2c045efd7', 'gx-i3': '1600607687939-ce8a6c25118c',
  'gx-i4': '1600566753086-00f18fb6b3ea', 'gx-i5': '1510812431401-41d2bd2722f3', 'gx-i6': '1414235077428-338989a2e8c0',
  'gx-o1': '1501785888041-af3ef285b470', 'gx-o2': '1551632811-561732d1e306', 'gx-o3': '1533873984035-25970ab07461',
  'gx-o4': '1447752875215-b2761acb3c5d', 'gx-o5': '1470071459604-3b5ec3a7fe05', 'gx-o6': '1551218808-94e220e084d2',
  'gx-z1': '1414235077428-338989a2e8c0', 'gx-z2': '1517248135467-4c7edcad34c4', 'gx-z3': '1510812431401-41d2bd2722f3',
  'gx-z4': '1426604966848-d7adac402bff', 'gx-z5': '1432405972618-c60b0225b8f9', 'gx-z6': '1470071459604-3b5ec3a7fe05',
  'gx-z7': '1535131749006-b7f58c99034b', 'gx-z8': '1469474968028-56623f02e42e', 'gx-z9': '1454372182658-c712e4c5a1db',
}

export function imgUrl(id: string, w = 700): string {
  return 'https://images.unsplash.com/photo-' + IMG[id] + '?auto=format&fit=crop&w=' + w + '&q=70'
}

export interface GalleryItem { id: string; es: string; en: string; cat: 'in' | 'out' | 'lake' }
export const GALLERY: GalleryItem[] = [
  { id: 'gx-g1', es: 'Sala con chimenea', en: 'Living room', cat: 'in' },
  { id: 'gx-g2', es: 'Cocina de chef', en: 'Chef kitchen', cat: 'in' },
  { id: 'gx-g3', es: 'Recámara principal', en: 'Master bedroom', cat: 'in' },
  { id: 'gx-g4', es: 'Terraza', en: 'Terrace', cat: 'out' },
  { id: 'gx-g5', es: 'Jardín & fogata', en: 'Garden & fire pit', cat: 'out' },
  { id: 'gx-g6', es: 'La casa al atardecer', en: 'House at dusk', cat: 'out' },
  { id: 'gx-g7', es: 'Muelle privado', en: 'Private dock', cat: 'lake' },
  { id: 'gx-g8', es: 'Vista al lago', en: 'Lake view', cat: 'lake' },
]

export interface Amenity { ic: string; es: string; en: string }
export const AMEN: Amenity[] = [
  { ic: 'wifi', es: 'Wi-Fi de fibra', en: 'Fiber Wi-Fi' },
  { ic: 'fire', es: 'Chimenea de leña', en: 'Wood fireplace' },
  { ic: 'kitchen', es: 'Cocina de chef', en: 'Chef kitchen' },
  { ic: 'spa', es: 'Jacuzzi & spa', en: 'Hot tub & spa' },
  { ic: 'music', es: 'Sonido en toda la casa', en: 'Whole-home sound' },
  { ic: 'tv', es: 'Cine en casa', en: 'Home cinema' },
  { ic: 'car', es: 'Estacionamiento techado', en: 'Covered parking' },
  { ic: 'coffee', es: 'Desayuno & cava', en: 'Breakfast & wine cellar' },
]

export interface Activity { id: string; es: string; en: string; tagEs: string; tagEn: string; dEs: string; dEn: string }
export const INDOOR: Activity[] = [
  { id: 'gx-i1', es: 'Cocina de chef', en: 'Chef kitchen', tagEs: 'Gastronomía', tagEn: 'Dining', dEs: 'Cocinen juntos con equipo profesional y una isla central.', dEn: 'Cook together with pro gear and a central island.' },
  { id: 'gx-i2', es: 'Sala de vinilos', en: 'Vinyl lounge', tagEs: 'Música', tagEn: 'Music', dEs: 'Tornamesa, vinilos y bocinas para la mejor sobremesa.', dEn: 'Turntable, vinyls and speakers for the best after-dinner.' },
  { id: 'gx-i3', es: 'Cine en casa', en: 'Home cinema', tagEs: 'Entretenimiento', tagEn: 'Entertainment', dEs: 'Pantalla grande, sonido envolvente y noches de película.', dEn: 'Big screen, surround sound and movie nights.' },
  { id: 'gx-i4', es: 'Sala de juegos', en: 'Game lounge', tagEs: 'Juegos', tagEn: 'Games', dEs: 'Billar, cartas y juegos de mesa junto a la chimenea.', dEn: 'Pool, cards and board games by the fireplace.' },
  { id: 'gx-i5', es: 'Sobremesa al fuego', en: 'Fireside gathering', tagEs: 'Relax', tagEn: 'Relax', dEs: 'La chimenea como corazón de la casa al caer la noche.', dEn: 'The fireplace as the heart of the house at night.' },
  { id: 'gx-i6', es: 'Cata de vinos', en: 'Wine tasting', tagEs: 'Experiencia', tagEn: 'Experience', dEs: 'Selección de la cava para maridar con la cena del grupo.', dEn: 'A cellar selection to pair with the group dinner.' },
]
export const OUTDOOR: Activity[] = [
  { id: 'gx-o1', es: 'Kayak en el lago', en: 'Lake kayak', tagEs: 'Lago', tagEn: 'Lake', dEs: 'Salgan a remar al amanecer sobre el lago de Avándaro.', dEn: 'Paddle out at dawn over Lake Avándaro.' },
  { id: 'gx-o2', es: 'Senderismo', en: 'Hiking', tagEs: 'Bosque', tagEn: 'Forest', dEs: 'Rutas entre pinos hacia miradores y cascadas.', dEn: 'Trails through pines to overlooks and waterfalls.' },
  { id: 'gx-o3', es: 'Fogata nocturna', en: 'Bonfire', tagEs: 'Noche', tagEn: 'Night', dEs: 'Malvaviscos, guitarra y cielo estrellado.', dEn: 'Marshmallows, guitar and a starry sky.' },
  { id: 'gx-o4', es: 'Ciclismo de montaña', en: 'Mountain biking', tagEs: 'Aventura', tagEn: 'Adventure', dEs: 'Senderos técnicos y paseos suaves para todo el grupo.', dEn: 'Technical trails and gentle rides for everyone.' },
  { id: 'gx-o5', es: 'Parapente', en: 'Paragliding', tagEs: 'Adrenalina', tagEn: 'Adrenaline', dEs: 'Vuelo en tándem sobre el valle y el lago.', dEn: 'Tandem flight over the valley and lake.' },
  { id: 'gx-o6', es: 'Asado al aire libre', en: 'Outdoor grill', tagEs: 'Gastronomía', tagEn: 'Dining', dEs: 'Parrilla en el jardín para comidas largas al sol.', dEn: 'Garden grill for long lunches in the sun.' },
]

export interface ZonaItem { id: string; es: string; en: string; cat: 'food' | 'nature' | 'adv'; tEs: string; tEn: string; dEs: string; dEn: string; dist: string }
export const ZONA: ZonaItem[] = [
  { id: 'gx-z1', es: 'El Pinar', en: 'El Pinar', cat: 'food', tEs: 'Restaurante', tEn: 'Dining', dEs: 'Cocina mexicana de autor entre pinos.', dEn: 'Mexican author cuisine among the pines.', dist: '8 min' },
  { id: 'gx-z2', es: 'Trattoria del Lago', en: 'Trattoria del Lago', cat: 'food', tEs: 'Restaurante', tEn: 'Dining', dEs: 'Pastas y pizza al horno frente al lago.', dEn: 'Pasta and wood-fired pizza by the lake.', dist: '12 min' },
  { id: 'gx-z3', es: 'Brasa & Leña', en: 'Brasa & Leña', cat: 'food', tEs: 'Restaurante', tEn: 'Dining', dEs: 'Parrilla, cortes y vinos junto a la fogata.', dEn: 'Grill, cuts and wine by the fire.', dist: '10 min' },
  { id: 'gx-z4', es: 'Lago de Avándaro', en: 'Lake Avándaro', cat: 'nature', tEs: 'Naturaleza', tEn: 'Nature', dEs: 'Vela, kayak y atardeceres dorados.', dEn: 'Sailing, kayak and golden sunsets.', dist: '6 min' },
  { id: 'gx-z5', es: 'Cascada Velo de Novia', en: 'Velo de Novia Falls', cat: 'nature', tEs: 'Naturaleza', tEn: 'Nature', dEs: 'Sendero y cascada de 35 metros.', dEn: 'Trail and a 35-meter waterfall.', dist: '20 min' },
  { id: 'gx-z6', es: 'La Peña', en: 'La Peña', cat: 'nature', tEs: 'Naturaleza', tEn: 'Nature', dEs: 'Mirador con vista 360° del valle.', dEn: 'Lookout with 360° valley views.', dist: '25 min' },
  { id: 'gx-z7', es: 'Club de Golf Avándaro', en: 'Avándaro Golf Club', cat: 'adv', tEs: 'Aventura', tEn: 'Adventure', dEs: '18 hoyos entre el bosque de pinos.', dEn: '18 holes through the pine forest.', dist: '5 min' },
  { id: 'gx-z8', es: 'Parapente Valle', en: 'Valle Paragliding', cat: 'adv', tEs: 'Aventura', tEn: 'Adventure', dEs: 'Vuelo en tándem sobre el lago.', dEn: 'Tandem flight over the lake.', dist: '18 min' },
  { id: 'gx-z9', es: 'Marina del Lago', en: 'Lake Marina', cat: 'adv', tEs: 'Aventura', tEn: 'Adventure', dEs: 'Renta de lanchas, wakeboard y SUP.', dEn: 'Boat rental, wakeboard and SUP.', dist: '9 min' },
]

export interface Loc { key: string; es: string; en: string; lat: number; lng: number; hl?: boolean; dEs: string; dEn: string; q: string }
export const LOCS: Loc[] = [
  { key: 'casa', es: 'La casa', en: 'The house', lat: 19.1705, lng: -100.1289, hl: true, dEs: 'Punto de partida · Avándaro', dEn: 'Starting point · Avándaro', q: 'Avandaro, Valle de Bravo, Estado de Mexico' },
  { key: 'lago', es: 'Lago', en: 'Lake', lat: 19.1846, lng: -100.1377, dEs: 'Lago de Avándaro · vela, kayak y atardeceres', dEn: 'Lake Avándaro · sailing, kayak and sunsets', q: 'Lago de Avandaro, Valle de Bravo' },
  { key: 'golf', es: 'Club de Golf', en: 'Golf Club', lat: 19.1660, lng: -100.1218, dEs: 'Club de Golf Avándaro · 18 hoyos entre pinos', dEn: 'Avándaro Golf Club · 18 holes among the pines', q: 'Club de Golf Avandaro' },
  { key: 'velo', es: 'Velo de Novia', en: 'Velo de Novia', lat: 19.1716, lng: -100.0998, dEs: 'Cascada de 35 metros · sendero', dEn: '35-meter waterfall · trail', q: 'Cascada Velo de Novia, Valle de Bravo' },
  { key: 'valle', es: 'Valle de Bravo', en: 'Valle de Bravo', lat: 19.1953, lng: -100.1306, dEs: 'Centro del pueblo mágico', dEn: 'Magic town center', q: 'Valle de Bravo Centro' },
]

export const BOOKED = new Set<string>([
  '2026-06-19', '2026-06-20', '2026-06-21', '2026-07-03', '2026-07-04', '2026-07-17', '2026-07-18', '2026-07-19',
  '2026-08-01', '2026-08-02', '2026-08-15', '2026-08-16',
])

export const TODAY = new Date(2026, 5, 15)
export const NIGHTLY_PRICE = 12500
export const SERVICE_FEE = 2500
