# La casa de Gustavo · Avándaro

Sitio de alquiler para una casa-club privada en Avándaro, Valle de Bravo. Recreación
pixel-perfect del diseño de Claude Design en **React + TypeScript + Vite**.

## Funcionalidades

- **Bilingüe ES/EN** con cambio instantáneo de idioma (botón EN/ES en la barra superior).
- **Galería** filtrable (Todo / Interiores / Exteriores / Lago).
- **Amenidades** con íconos.
- **Actividades** con pestañas *En la casa* / *Al aire libre*.
- **Explora la zona** con mapa interactivo de Google Maps (5 ubicaciones) y tarjetas
  filtrables por categoría.
- **Calendario de reservación** con fechas ocupadas, selección de llegada/salida,
  cálculo de noches, servicio y total.
- **Asistente de reservas por voz** (panel flotante) con reconocimiento de voz
  (`SpeechRecognition`) y síntesis de voz (`speechSynthesis`) del navegador.
- **Diseño responsivo** con barra de pestañas inferior en móvil.

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # build de producción en dist/
npm run preview  # sirve el build
```

## Asistente de IA (opcional)

El asistente funciona sin configuración usando un motor local de respuestas en ES/EN.
Para conectar un modelo real, define un endpoint que reciba `POST { prompt }` y
devuelva `{ reply }`, y configúralo con una variable de entorno:

```bash
# .env
VITE_ASSISTANT_URL=https://tu-backend/assistant
```

Orden de resolución: `VITE_ASSISTANT_URL` → `window.claude.complete` (runtime de
diseño) → motor local de respaldo.

## Estructura

- `src/App.tsx` — componente principal (todas las secciones y estado).
- `src/data.ts` — copia bilingüe, listados, imágenes, fechas ocupadas, precios.
- `src/Icon.tsx` — set de íconos SVG.
- `src/assistant.ts` — lógica del asistente de reservas (backend + respaldo local).
- `src/global.css` — estilos globales y animaciones.
