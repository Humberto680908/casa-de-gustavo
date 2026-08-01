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

## Sistema de Inventario de Bisutería

Página independiente para administrar el inventario de productos de bisutería
(aretes, collares, pulseras, anillos, sets, etc.). Comparte la identidad visual
del sitio y vive en su propia ruta:

- **Dev:** http://localhost:5173/inventario.html
- **Producción:** `…/casa-de-gustavo/inventario.html`

Incluye:

- **Panel de KPIs**: número de SKUs, unidades en stock, valor a costo y a venta,
  ganancia potencial y conteo de productos con bajo stock.
- **Catálogo** en tarjetas con búsqueda (nombre, SKU o proveedor), filtro por
  categoría, orden (nombre, menos stock, mayor precio, mayor margen) y filtro
  *solo bajo stock*.
- **Alta / edición / eliminación** de productos con categoría, material, precios de
  costo y venta, stock, umbral de alerta, proveedor y nota. Cálculo automático de
  margen de ganancia.
- **Ajuste rápido de stock** (+/−) desde cada tarjeta y alertas de inventario bajo.
- **Exportar a CSV** todo el inventario.
- **Persistencia local** en `localStorage` (clave `bisuteria-inventario-v1`), con
  datos de ejemplo la primera vez.

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:5173  (sitio)  ·  /inventario.html (inventario)
npm run build    # build de producción en dist/ (index.html + inventario.html)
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
- `inventario.html` — punto de entrada del sistema de inventario de bisutería.
- `src/inventory/Inventory.tsx` — componente principal del inventario (UI y estado).
- `src/inventory/store.ts` — modelo de datos, métricas, persistencia y exportación CSV.
- `src/inventory/main.tsx` — montaje de la página de inventario.
