import React, { useEffect, useMemo, useState } from 'react'
import {
  CATEGORIAS,
  MATERIALES,
  EMOJI_CATEGORIA,
  type Categoria,
  type Material,
  type Producto,
  load,
  save,
  uid,
  fmtMoney,
  fmtNum,
  margen,
  bajoStock,
  toCSV,
} from './store'

// ---------- paleta (armoniza con el sitio de la casa) ----------
const INK = '#15241C'
const CREAM = '#EFEDE4'
const CARD = '#FBFAF5'
const GOLD = '#C8924A'
const LINE = '#DDD7C7'
const MUTE = '#5F6E5E'
const DANGER = '#B4462F'

type SortKey = 'nombre' | 'stock' | 'precio' | 'margen'

const emptyForm = (): Producto => ({
  id: '',
  sku: '',
  nombre: '',
  categoria: 'Aretes',
  material: 'Acero inoxidable',
  costo: 0,
  precio: 0,
  stock: 0,
  stockMin: 5,
  proveedor: '',
  nota: '',
  creado: '',
})

export default function Inventory() {
  const [items, setItems] = useState<Producto[]>(() => load())
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<'Todas' | Categoria>('Todas')
  const [soloBajo, setSoloBajo] = useState(false)
  const [sort, setSort] = useState<SortKey>('nombre')
  const [editing, setEditing] = useState<Producto | null>(null)

  useEffect(() => {
    save(items)
  }, [items])

  // ---------- métricas ----------
  const stats = useMemo(() => {
    let unidades = 0
    let valorCosto = 0
    let valorVenta = 0
    let bajos = 0
    for (const p of items) {
      unidades += p.stock
      valorCosto += p.costo * p.stock
      valorVenta += p.precio * p.stock
      if (bajoStock(p)) bajos++
    }
    return {
      skus: items.length,
      unidades,
      valorCosto,
      valorVenta,
      ganancia: valorVenta - valorCosto,
      bajos,
    }
  }, [items])

  // ---------- lista filtrada ----------
  const vista = useMemo(() => {
    const term = q.trim().toLowerCase()
    let list = items.filter((p) => {
      if (cat !== 'Todas' && p.categoria !== cat) return false
      if (soloBajo && !bajoStock(p)) return false
      if (
        term &&
        !(
          p.nombre.toLowerCase().includes(term) ||
          p.sku.toLowerCase().includes(term) ||
          p.proveedor.toLowerCase().includes(term)
        )
      )
        return false
      return true
    })
    list = [...list].sort((a, b) => {
      if (sort === 'nombre') return a.nombre.localeCompare(b.nombre)
      if (sort === 'stock') return a.stock - b.stock
      if (sort === 'precio') return b.precio - a.precio
      return margen(b) - margen(a)
    })
    return list
  }, [items, q, cat, soloBajo, sort])

  // ---------- acciones ----------
  const ajustar = (id: string, delta: number) =>
    setItems((xs) =>
      xs.map((p) => (p.id === id ? { ...p, stock: Math.max(0, p.stock + delta) } : p)),
    )

  const eliminar = (p: Producto) => {
    if (window.confirm(`¿Eliminar "${p.nombre}" (${p.sku}) del inventario?`)) {
      setItems((xs) => xs.filter((x) => x.id !== p.id))
    }
  }

  const guardar = (form: Producto) => {
    if (form.id) {
      setItems((xs) => xs.map((p) => (p.id === form.id ? form : p)))
    } else {
      setItems((xs) => [{ ...form, id: uid(), creado: new Date().toISOString() }, ...xs])
    }
    setEditing(null)
  }

  const exportar = () => {
    const csv = toCSV(items)
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'inventario-bisuteria.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div style={{ minHeight: '100vh', background: CREAM, color: INK, fontFamily: "'Hanken Grotesk', sans-serif" }}>
      {/* ---------- header ---------- */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 20,
          background: 'rgba(239,237,228,.9)',
          backdropFilter: 'blur(8px)',
          borderBottom: `1px solid ${LINE}`,
        }}
      >
        <div
          style={{
            maxWidth: 1120,
            margin: '0 auto',
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 26 }}>💎</span>
            <div>
              <div style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: 20, lineHeight: 1 }}>
                Inventario de Bisutería
              </div>
              <div style={{ fontSize: 12.5, color: MUTE, marginTop: 3 }}>Control de productos, stock y precios</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={exportar} style={btnGhost}>
              ⬇ Exportar CSV
            </button>
            <button onClick={() => setEditing(emptyForm())} style={btnSolid}>
              + Nuevo producto
            </button>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1120, margin: '0 auto', padding: '22px 20px 80px' }}>
        {/* ---------- KPIs ---------- */}
        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: 12,
            marginBottom: 22,
          }}
        >
          <Kpi label="Productos (SKUs)" value={fmtNum(stats.skus)} />
          <Kpi label="Unidades en stock" value={fmtNum(stats.unidades)} />
          <Kpi label="Valor a costo" value={fmtMoney(stats.valorCosto)} />
          <Kpi label="Valor a venta" value={fmtMoney(stats.valorVenta)} accent />
          <Kpi label="Ganancia potencial" value={fmtMoney(stats.ganancia)} accent />
          <Kpi label="Bajo stock" value={fmtNum(stats.bajos)} danger={stats.bajos > 0} />
        </section>

        {/* ---------- controles ---------- */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14 }}>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por nombre, SKU o proveedor…"
            style={{
              flex: '1 1 240px',
              minWidth: 200,
              padding: '11px 14px',
              borderRadius: 12,
              border: `1px solid ${LINE}`,
              background: '#fff',
              fontSize: 14,
              fontFamily: 'inherit',
              color: INK,
              outline: 'none',
            }}
          />
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} style={selectStyle}>
            <option value="nombre">Ordenar: Nombre</option>
            <option value="stock">Ordenar: Menos stock</option>
            <option value="precio">Ordenar: Mayor precio</option>
            <option value="margen">Ordenar: Mayor margen</option>
          </select>
          <button
            onClick={() => setSoloBajo((v) => !v)}
            style={soloBajo ? { ...chip(true), borderColor: DANGER, background: DANGER } : chip(false)}
          >
            ⚠ Solo bajo stock
          </button>
        </div>

        {/* ---------- chips categoría ---------- */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
          <button onClick={() => setCat('Todas')} style={chip(cat === 'Todas')}>
            Todas
          </button>
          {CATEGORIAS.map((c) => (
            <button key={c} onClick={() => setCat(c)} style={chip(cat === c)}>
              {EMOJI_CATEGORIA[c]} {c}
            </button>
          ))}
        </div>

        {/* ---------- grid de productos ---------- */}
        {vista.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '60px 20px',
              color: MUTE,
              border: `1px dashed ${LINE}`,
              borderRadius: 16,
              background: CARD,
            }}
          >
            <div style={{ fontSize: 40, marginBottom: 10 }}>🔍</div>
            No se encontraron productos con estos filtros.
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: 14,
            }}
          >
            {vista.map((p) => (
              <ProductCard key={p.id} p={p} onAdd={() => ajustar(p.id, 1)} onSub={() => ajustar(p.id, -1)} onEdit={() => setEditing(p)} onDel={() => eliminar(p)} />
            ))}
          </div>
        )}
      </main>

      {editing && <ProductModal initial={editing} onCancel={() => setEditing(null)} onSave={guardar} />}
    </div>
  )
}

// ---------- KPI ----------
function Kpi({ label, value, accent, danger }: { label: string; value: string; accent?: boolean; danger?: boolean }) {
  return (
    <div
      style={{
        background: CARD,
        border: `1px solid ${danger ? DANGER : LINE}`,
        borderRadius: 16,
        padding: '16px 16px 14px',
      }}
    >
      <div style={{ fontSize: 12, color: danger ? DANGER : MUTE, fontWeight: 600, letterSpacing: 0.2 }}>{label}</div>
      <div
        style={{
          fontFamily: "'Bricolage Grotesque', sans-serif",
          fontWeight: 700,
          fontSize: 24,
          marginTop: 6,
          color: danger ? DANGER : accent ? GOLD : INK,
        }}
      >
        {value}
      </div>
    </div>
  )
}

// ---------- tarjeta de producto ----------
function ProductCard({
  p,
  onAdd,
  onSub,
  onEdit,
  onDel,
}: {
  p: Producto
  onAdd: () => void
  onSub: () => void
  onEdit: () => void
  onDel: () => void
}) {
  const low = bajoStock(p)
  return (
    <div
      style={{
        background: CARD,
        border: `1px solid ${low ? DANGER : LINE}`,
        borderRadius: 16,
        padding: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}
    >
      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
        <div
          style={{
            width: 46,
            height: 46,
            borderRadius: 12,
            background: CREAM,
            display: 'grid',
            placeItems: 'center',
            fontSize: 24,
            flexShrink: 0,
          }}
        >
          {EMOJI_CATEGORIA[p.categoria]}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: 15.5, lineHeight: 1.2 }}>{p.nombre}</div>
          <div style={{ fontSize: 12, color: MUTE, marginTop: 3 }}>
            {p.sku} · {p.categoria} · {p.material}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Tag label="Costo" value={fmtMoney(p.costo)} />
        <Tag label="Venta" value={fmtMoney(p.precio)} strong />
        <Tag label="Margen" value={margen(p) + '%'} />
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#fff',
          border: `1px solid ${LINE}`,
          borderRadius: 12,
          padding: '8px 10px',
        }}
      >
        <div>
          <span style={{ fontSize: 12, color: MUTE }}>Stock </span>
          <span style={{ fontWeight: 700, fontSize: 17, color: low ? DANGER : INK }}>{p.stock}</span>
          {low && <span style={{ fontSize: 11, color: DANGER, marginLeft: 6, fontWeight: 600 }}>· bajo (mín {p.stockMin})</span>}
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button onClick={onSub} style={stepBtn} aria-label="Restar stock">
            −
          </button>
          <button onClick={onAdd} style={stepBtn} aria-label="Sumar stock">
            +
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={onEdit} style={{ ...btnGhost, flex: 1, padding: '8px 12px', fontSize: 13 }}>
          Editar
        </button>
        <button
          onClick={onDel}
          style={{ ...btnGhost, padding: '8px 12px', fontSize: 13, color: DANGER, borderColor: 'rgba(180,70,47,.4)' }}
        >
          Eliminar
        </button>
      </div>
    </div>
  )
}

function Tag({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div
      style={{
        background: strong ? 'rgba(200,146,74,.12)' : '#fff',
        border: `1px solid ${strong ? 'rgba(200,146,74,.4)' : LINE}`,
        borderRadius: 9,
        padding: '5px 9px',
        fontSize: 12,
      }}
    >
      <span style={{ color: MUTE }}>{label}: </span>
      <span style={{ fontWeight: 700, color: strong ? GOLD : INK }}>{value}</span>
    </div>
  )
}

// ---------- modal alta / edición ----------
function ProductModal({
  initial,
  onCancel,
  onSave,
}: {
  initial: Producto
  onCancel: () => void
  onSave: (p: Producto) => void
}) {
  const [f, setF] = useState<Producto>(initial)
  const set = <K extends keyof Producto>(k: K, v: Producto[K]) => setF((x) => ({ ...x, [k]: v }))
  const num = (v: string) => {
    const n = parseFloat(v)
    return isNaN(n) ? 0 : n
  }
  const valido = f.nombre.trim() !== '' && f.sku.trim() !== ''

  return (
    <div
      onClick={onCancel}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        background: 'rgba(21,36,28,.45)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        padding: '0',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: CREAM,
          width: '100%',
          maxWidth: 560,
          maxHeight: '92vh',
          overflowY: 'auto',
          borderRadius: '20px 20px 0 0',
          padding: '22px 22px 26px',
          boxShadow: '0 -10px 40px rgba(21,36,28,.25)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <div style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: 19 }}>
            {initial.id ? 'Editar producto' : 'Nuevo producto'}
          </div>
          <button onClick={onCancel} style={{ ...btnGhost, padding: '6px 12px' }}>
            ✕
          </button>
        </div>

        <div style={{ display: 'grid', gap: 12 }}>
          <Field label="Nombre del producto">
            <input value={f.nombre} onChange={(e) => set('nombre', e.target.value)} style={inputStyle} placeholder="Ej. Arracadas texturizadas" />
          </Field>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label="SKU / Clave">
              <input value={f.sku} onChange={(e) => set('sku', e.target.value)} style={inputStyle} placeholder="AR-001" />
            </Field>
            <Field label="Proveedor">
              <input value={f.proveedor} onChange={(e) => set('proveedor', e.target.value)} style={inputStyle} placeholder="Opcional" />
            </Field>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label="Categoría">
              <select value={f.categoria} onChange={(e) => set('categoria', e.target.value as Categoria)} style={inputStyle}>
                {CATEGORIAS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Material">
              <select value={f.material} onChange={(e) => set('material', e.target.value as Material)} style={inputStyle}>
                {MATERIALES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label="Precio de costo ($)">
              <input type="number" min={0} step="0.01" value={f.costo} onChange={(e) => set('costo', num(e.target.value))} style={inputStyle} />
            </Field>
            <Field label="Precio de venta ($)">
              <input type="number" min={0} step="0.01" value={f.precio} onChange={(e) => set('precio', num(e.target.value))} style={inputStyle} />
            </Field>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label="Stock actual">
              <input type="number" min={0} step="1" value={f.stock} onChange={(e) => set('stock', Math.max(0, Math.round(num(e.target.value))))} style={inputStyle} />
            </Field>
            <Field label="Alerta de bajo stock (mín.)">
              <input type="number" min={0} step="1" value={f.stockMin} onChange={(e) => set('stockMin', Math.max(0, Math.round(num(e.target.value))))} style={inputStyle} />
            </Field>
          </div>

          <Field label="Nota (opcional)">
            <textarea value={f.nota} onChange={(e) => set('nota', e.target.value)} style={{ ...inputStyle, minHeight: 60, resize: 'vertical' }} placeholder="Color, talla, detalle…" />
          </Field>

          {f.precio > 0 && (
            <div style={{ fontSize: 12.5, color: MUTE }}>
              Margen de ganancia: <strong style={{ color: GOLD }}>{margen(f)}%</strong> · Ganancia por pieza:{' '}
              <strong style={{ color: GOLD }}>{fmtMoney(f.precio - f.costo)}</strong>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
          <button onClick={onCancel} style={{ ...btnGhost, flex: 1 }}>
            Cancelar
          </button>
          <button
            onClick={() => valido && onSave(f)}
            disabled={!valido}
            style={{ ...btnSolid, flex: 1, opacity: valido ? 1 : 0.45, cursor: valido ? 'pointer' : 'not-allowed' }}
          >
            Guardar
          </button>
        </div>
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label style={{ display: 'block' }}>
      <span style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: MUTE, marginBottom: 6 }}>{label}</span>
      {children}
    </label>
  )
}

// ---------- estilos compartidos ----------
const btnSolid: React.CSSProperties = {
  cursor: 'pointer',
  fontFamily: "'Hanken Grotesk', sans-serif",
  fontWeight: 600,
  fontSize: 13.5,
  padding: '10px 16px',
  borderRadius: 100,
  border: `1px solid ${INK}`,
  background: INK,
  color: CREAM,
}

const btnGhost: React.CSSProperties = {
  cursor: 'pointer',
  fontFamily: "'Hanken Grotesk', sans-serif",
  fontWeight: 600,
  fontSize: 13.5,
  padding: '10px 16px',
  borderRadius: 100,
  border: `1px solid ${LINE}`,
  background: '#fff',
  color: INK,
}

const stepBtn: React.CSSProperties = {
  cursor: 'pointer',
  width: 34,
  height: 34,
  borderRadius: 9,
  border: `1px solid ${LINE}`,
  background: '#fff',
  color: INK,
  fontSize: 19,
  fontWeight: 700,
  lineHeight: 1,
  display: 'grid',
  placeItems: 'center',
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: 10,
  border: `1px solid ${LINE}`,
  background: '#fff',
  fontSize: 14,
  fontFamily: "'Hanken Grotesk', sans-serif",
  color: INK,
  outline: 'none',
}

const selectStyle: React.CSSProperties = {
  padding: '11px 14px',
  borderRadius: 12,
  border: `1px solid ${LINE}`,
  background: '#fff',
  fontSize: 14,
  fontFamily: "'Hanken Grotesk', sans-serif",
  color: INK,
  cursor: 'pointer',
}

function chip(active: boolean): React.CSSProperties {
  return {
    cursor: 'pointer',
    fontFamily: "'Hanken Grotesk', sans-serif",
    fontWeight: active ? 600 : 500,
    fontSize: 13,
    padding: '8px 14px',
    borderRadius: 100,
    border: `1px solid ${active ? INK : LINE}`,
    background: active ? INK : '#fff',
    color: active ? CREAM : MUTE,
  }
}
