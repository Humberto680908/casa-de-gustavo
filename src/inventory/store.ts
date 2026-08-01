// ---------- Modelo de datos e persistencia del inventario de bisutería ----------

export const CATEGORIAS = [
  'Aretes',
  'Collares',
  'Pulseras',
  'Anillos',
  'Tobilleras',
  'Dijes',
  'Sets',
  'Otros',
] as const
export type Categoria = (typeof CATEGORIAS)[number]

export const MATERIALES = [
  'Acero inoxidable',
  'Oro laminado',
  'Chapa de oro',
  'Plata .925',
  'Perla',
  'Cristal',
  'Bisutería fina',
  'Otro',
] as const
export type Material = (typeof MATERIALES)[number]

export const EMOJI_CATEGORIA: Record<Categoria, string> = {
  Aretes: '💎',
  Collares: '📿',
  Pulseras: '⛓️',
  Anillos: '💍',
  Tobilleras: '🦶',
  Dijes: '🔮',
  Sets: '✨',
  Otros: '🧷',
}

export interface Producto {
  id: string
  sku: string
  nombre: string
  categoria: Categoria
  material: Material
  costo: number // precio de compra por pieza
  precio: number // precio de venta por pieza
  stock: number // unidades disponibles
  stockMin: number // umbral de alerta de bajo stock
  proveedor: string
  nota: string
  creado: string // ISO
}

const KEY = 'bisuteria-inventario-v1'

// ---------- utilidades ----------
export const uid = () =>
  'p_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4)

export const fmtMoney = (n: number) =>
  '$' + (Math.round(n * 100) / 100).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export const fmtNum = (n: number) => n.toLocaleString('es-MX')

export const margen = (p: Producto) =>
  p.precio > 0 ? Math.round(((p.precio - p.costo) / p.precio) * 100) : 0

export const bajoStock = (p: Producto) => p.stock <= p.stockMin

// ---------- persistencia ----------
export function load(): Producto[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const arr = JSON.parse(raw)
      if (Array.isArray(arr)) return arr as Producto[]
    }
  } catch {
    /* ignore */
  }
  return seed()
}

export function save(items: Producto[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items))
  } catch {
    /* ignore */
  }
}

// ---------- datos de ejemplo ----------
function mk(
  sku: string,
  nombre: string,
  categoria: Categoria,
  material: Material,
  costo: number,
  precio: number,
  stock: number,
  stockMin: number,
  proveedor: string,
): Producto {
  return {
    id: uid(),
    sku,
    nombre,
    categoria,
    material,
    costo,
    precio,
    stock,
    stockMin,
    proveedor,
    nota: '',
    creado: new Date().toISOString(),
  }
}

export function seed(): Producto[] {
  return [
    mk('AR-001', 'Arracadas texturizadas', 'Aretes', 'Oro laminado', 18, 65, 24, 6, 'Proveedor CDMX'),
    mk('AR-002', 'Broqueles perla mini', 'Aretes', 'Perla', 12, 45, 4, 6, 'Proveedor CDMX'),
    mk('CO-001', 'Collar cadena figaro', 'Collares', 'Acero inoxidable', 25, 89, 15, 5, 'Importadora Bao'),
    mk('CO-002', 'Gargantilla con dije corazón', 'Collares', 'Chapa de oro', 30, 110, 3, 5, 'Importadora Bao'),
    mk('PU-001', 'Pulsera tenis cristal', 'Pulseras', 'Cristal', 22, 79, 18, 6, 'Distribuidora Luz'),
    mk('PU-002', 'Esclava grabable', 'Pulseras', 'Acero inoxidable', 20, 75, 10, 4, 'Distribuidora Luz'),
    mk('AN-001', 'Anillo ajustable flor', 'Anillos', 'Bisutería fina', 8, 35, 30, 8, 'Proveedor CDMX'),
    mk('SE-001', 'Set collar + aretes fiesta', 'Sets', 'Chapa de oro', 55, 189, 6, 3, 'Importadora Bao'),
  ]
}

// ---------- exportación CSV ----------
export function toCSV(items: Producto[]): string {
  const head = [
    'SKU',
    'Nombre',
    'Categoria',
    'Material',
    'Costo',
    'Precio',
    'Stock',
    'StockMin',
    'Proveedor',
    'ValorCosto',
    'ValorVenta',
    'Nota',
  ]
  const esc = (v: string | number) => {
    const s = String(v)
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
  }
  const rows = items.map((p) =>
    [
      p.sku,
      p.nombre,
      p.categoria,
      p.material,
      p.costo,
      p.precio,
      p.stock,
      p.stockMin,
      p.proveedor,
      p.costo * p.stock,
      p.precio * p.stock,
      p.nota,
    ]
      .map(esc)
      .join(','),
  )
  return [head.join(','), ...rows].join('\n')
}
