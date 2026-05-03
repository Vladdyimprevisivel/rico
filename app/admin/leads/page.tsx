'use client'
import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, Download, Eye, RefreshCw, Calendar, X } from 'lucide-react'
import { useToast } from '@/components/ui/Toast'
import { initPixel, pixelPurchase } from '@/lib/pixel'

interface Lead {
  id: number; name: string; email: string; phone?: string
  type: string; status: string; message: string
  createdAt: string; pixelData?: string | null
  product?: { name: string; slug: string } | null
}

function formatDate(d: string) {
  return new Intl.DateTimeFormat('pt-AO', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(d))
}

const STATUS_OPTIONS = [
  { value: 'new',         label: 'Novo',        cls: 'bg-blue-100 text-blue-700' },
  { value: 'in_progress', label: 'Em Prog.',     cls: 'bg-amber-100 text-amber-700' },
  { value: 'replied',     label: 'Respondido',   cls: 'bg-purple-100 text-purple-700' },
  { value: 'closed',      label: 'Fechado',      cls: 'bg-gray-100 text-gray-600' },
  { value: 'entregue',    label: '✓ Entregue',   cls: 'bg-green-100 text-green-700' },
]

// Presets de data ─────────────────────────────────────────────────────────────
function getDatePreset(preset: string): { from: string; to: string } {
  const now   = new Date()
  const today = now.toISOString().split('T')[0]

  if (preset === 'today') return { from: today, to: today }

  if (preset === 'week') {
    const d = new Date(now)
    d.setDate(d.getDate() - d.getDay())         // início da semana (domingo)
    return { from: d.toISOString().split('T')[0], to: today }
  }

  if (preset === 'month') {
    const d = new Date(now.getFullYear(), now.getMonth(), 1)
    return { from: d.toISOString().split('T')[0], to: today }
  }

  return { from: '', to: '' }
}

// StatusSelect ────────────────────────────────────────────────────────────────
function StatusSelect({ lead, onUpdate }: { lead: Lead; onUpdate: () => void }) {
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const update = async (newStatus: string) => {
    setLoading(true)
    await fetch(`/api/leads/${lead.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    })

    // ── Purchase pixel: dispara quando marcado como "entregue" ──────────────
    if (newStatus === 'entregue' && lead.pixelData) {
      try {
        const pd = JSON.parse(lead.pixelData)
        if (pd.pixelId) {
          initPixel(pd.pixelId)
          pixelPurchase({
            orderId:    pd.orderId,
            value:      pd.value,
            numItems:   pd.numItems,
            contentIds: pd.contentIds,
          })
          toast('✓ Entregue · evento Purchase enviado ao Meta', 'success')
        }
      } catch {
        toast('Status actualizado', 'success')
      }
    } else {
      toast('Status actualizado', 'success')
    }

    onUpdate()
    setLoading(false)
  }

  const current = STATUS_OPTIONS.find(s => s.value === lead.status)
  return (
    <select
      value={lead.status}
      onChange={e => update(e.target.value)}
      disabled={loading}
      className={`text-[10px] font-bold px-2 py-1 rounded-full border-0 cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#111111] ${current?.cls || 'bg-gray-100 text-gray-600'}`}>
      {STATUS_OPTIONS.map(s => (
        <option key={s.value} value={s.value}>{s.label}</option>
      ))}
    </select>
  )
}

// Page ────────────────────────────────────────────────────────────────────────
export default function AdminLeadsPage() {
  const [leads, setLeads]           = useState<Lead[]>([])
  const [loading, setLoading]       = useState(true)
  const [type, setType]             = useState('all')
  const [status, setStatus]         = useState('all')
  const [datePreset, setDatePreset] = useState('all')  // all | today | week | month | custom
  const [dateFrom, setDateFrom]     = useState('')
  const [dateTo, setDateTo]         = useState('')
  const [page, setPage]             = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal]           = useState(0)

  // Quando muda o preset, actualiza as datas
  const applyPreset = (preset: string) => {
    setDatePreset(preset)
    setPage(1)
    if (preset === 'custom') return // deixa o utilizador preencher
    if (preset === 'all') { setDateFrom(''); setDateTo(''); return }
    const { from, to } = getDatePreset(preset)
    setDateFrom(from); setDateTo(to)
  }

  const fetchLeads = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ page: String(page), limit: '15', type, status })
    if (dateFrom) params.set('dateFrom', dateFrom)
    if (dateTo)   params.set('dateTo',   dateTo)
    const res  = await fetch(`/api/leads?${params}`)
    const data = await res.json()
    setLeads(data.leads || [])
    setTotalPages(data.totalPages || 1)
    setTotal(data.total || 0)
    setLoading(false)
  }, [page, type, status, dateFrom, dateTo])

  useEffect(() => { fetchLeads() }, [fetchLeads])

  const exportCSV = async () => {
    const params = new URLSearchParams({ limit: '1000', type, status })
    if (dateFrom) params.set('dateFrom', dateFrom)
    if (dateTo)   params.set('dateTo', dateTo)
    const res  = await fetch(`/api/leads?${params}`)
    const data = await res.json()
    const rows = data.leads.map((l: Lead) =>
      [l.id, `"${l.name}"`, l.email, l.phone || '', l.type, l.status, `"${l.message.replace(/"/g, "'")}"`, l.createdAt].join(',')
    )
    const csv = ['ID,Nome,Email,Telefone,Tipo,Status,Mensagem,Data', ...rows].join('\n')
    const a = document.createElement('a')
    a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)
    a.download = `leads-rico-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  const PRESETS = [
    { key: 'all',    label: 'Todos' },
    { key: 'today',  label: 'Hoje' },
    { key: 'week',   label: 'Semana' },
    { key: 'month',  label: 'Mês' },
    { key: 'custom', label: 'Personalizado' },
  ]

  return (
    <div className="space-y-5">

      {/* Filters */}
      <div className="flex flex-col gap-3">

        {/* Row 1: tipo + status + refresh + export */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex gap-3 flex-wrap">
            <select value={type} onChange={e => { setType(e.target.value); setPage(1) }}
              className="bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#111111]">
              <option value="all">Todos os tipos</option>
              <option value="contact">Contacto</option>
              <option value="order">Pedido</option>
            </select>
            <select value={status} onChange={e => { setStatus(e.target.value); setPage(1) }}
              className="bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#111111]">
              <option value="all">Todos os status</option>
              {STATUS_OPTIONS.map(s => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
            <button onClick={fetchLeads}
              className="bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-gray-500 hover:text-[#111111] transition-colors">
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-400">{total} registos</span>
            <button onClick={exportCSV}
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#111111] bg-white border border-gray-200 rounded-xl hover:border-[#111111] transition-colors">
              <Download className="w-4 h-4" /> Exportar CSV
            </button>
          </div>
        </div>

        {/* Row 2: filtro de data */}
        <div className="flex items-center gap-2 flex-wrap">
          <Calendar className="w-4 h-4 text-gray-400 shrink-0" />
          {PRESETS.map(p => (
            <button key={p.key} onClick={() => applyPreset(p.key)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                datePreset === p.key
                  ? 'bg-[#111111] text-white'
                  : 'bg-white border border-gray-200 text-gray-500 hover:border-[#111111] hover:text-[#111111]'
              }`}>
              {p.label}
            </button>
          ))}

          {/* Campos de data personalizados */}
          {datePreset === 'custom' && (
            <div className="flex items-center gap-2 ml-1">
              <input
                type="date" value={dateFrom} onChange={e => { setDateFrom(e.target.value); setPage(1) }}
                className="bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#111111]"
              />
              <span className="text-gray-400 text-xs">até</span>
              <input
                type="date" value={dateTo} onChange={e => { setDateTo(e.target.value); setPage(1) }}
                className="bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#111111]"
              />
              {(dateFrom || dateTo) && (
                <button onClick={() => { setDateFrom(''); setDateTo('') }}
                  className="text-gray-400 hover:text-red-500 transition-colors">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {/* Badge com intervalo activo */}
          {datePreset !== 'all' && datePreset !== 'custom' && dateFrom && (
            <span className="text-xs text-gray-400 ml-1">
              {dateFrom === dateTo ? dateFrom : `${dateFrom} → ${dateTo}`}
            </span>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-400 text-xs font-bold uppercase">
                <th className="px-5 py-3 text-left">#</th>
                <th className="px-5 py-3 text-left">Cliente</th>
                <th className="px-5 py-3 text-left">Tipo</th>
                <th className="px-5 py-3 text-left">Produto</th>
                <th className="px-5 py-3 text-left">Status</th>
                <th className="px-5 py-3 text-left">Data</th>
                <th className="px-5 py-3 text-center">Acção</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading
                ? [...Array(6)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    {[...Array(7)].map((_, j) => (
                      <td key={j} className="px-5 py-4">
                        <div className="h-3 bg-gray-100 rounded-full w-full" />
                      </td>
                    ))}
                  </tr>
                ))
                : leads.map(lead => (
                  <tr key={lead.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4 text-gray-300 text-xs font-bold">#{lead.id}</td>
                    <td className="px-5 py-4">
                      <div className="font-semibold text-[#111111]">{lead.name}</div>
                      <div className="text-xs text-gray-400">{lead.email}</div>
                      {lead.phone && <div className="text-xs text-gray-400">{lead.phone}</div>}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                        lead.type === 'order' ? 'bg-[#FFF4F0] text-[#FF6B35]' : 'bg-blue-50 text-blue-600'
                      }`}>
                        {lead.type === 'order' ? '🛍 Pedido' : '💬 Contacto'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-gray-500 text-xs max-w-[120px] truncate">
                      {lead.product?.name || '—'}
                    </td>
                    <td className="px-5 py-4">
                      <StatusSelect lead={lead} onUpdate={fetchLeads} />
                    </td>
                    <td className="px-5 py-4 text-xs text-gray-400 whitespace-nowrap">{formatDate(lead.createdAt)}</td>
                    <td className="px-5 py-4 text-center">
                      <Link href={`/admin/leads/${lead.id}`}
                        className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-[#FF6B35] font-semibold transition-colors">
                        <Eye className="w-3.5 h-3.5" /> Ver
                      </Link>
                    </td>
                  </tr>
                ))
              }
              {!loading && leads.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-14 text-center text-gray-400">
                    Nenhum lead encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-5 py-3.5 border-t border-gray-50 flex items-center justify-between text-sm text-gray-400">
          <span>Página {page} de {totalPages}</span>
          <div className="flex gap-2">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center disabled:opacity-30 transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center disabled:opacity-30 transition-colors">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
