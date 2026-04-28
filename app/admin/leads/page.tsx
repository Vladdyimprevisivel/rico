'use client'
import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, Download } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import { TableRowSkeleton } from '@/components/ui/Skeleton'

interface Lead {
  id: number; name: string; email: string; phone?: string
  type: string; status: string; message: string; subject?: string
  createdAt: string; product?: { name: string; slug: string } | null
}

function formatDate(d: string) {
  return new Intl.DateTimeFormat('pt-AO', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(d))
}

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [type, setType] = useState('all')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const fetchLeads = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ page: String(page), limit: '15', type, status })
    const res = await fetch(`/api/leads?${params}`)
    const data = await res.json()
    setLeads(data.leads || [])
    setTotalPages(data.totalPages || 1)
    setLoading(false)
  }, [page, type, status])

  useEffect(() => { fetchLeads() }, [fetchLeads])

  const exportCSV = async () => {
    const res = await fetch('/api/leads?limit=1000&type=' + type + '&status=' + status)
    const data = await res.json()
    const rows = data.leads.map((l: Lead) => [l.id, l.name, l.email, l.phone || '', l.type, l.status, l.message.replace(/,/g, ';'), l.createdAt].join(','))
    const csv = ['ID,Nome,Email,Telefone,Tipo,Status,Mensagem,Data', ...rows].join('\n')
    const a = document.createElement('a')
    a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)
    a.download = 'leads-rico.csv'
    a.click()
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex gap-3 flex-wrap">
          <select value={type} onChange={e => setType(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B35]">
            <option value="all">Todos os tipos</option>
            <option value="contact">Contato</option>
            <option value="order">Pedido</option>
          </select>
          <select value={status} onChange={e => setStatus(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B35]">
            <option value="all">Todos os status</option>
            <option value="new">Novo</option>
            <option value="in_progress">Em andamento</option>
            <option value="replied">Respondido</option>
            <option value="closed">Fechado</option>
          </select>
        </div>
        <button onClick={exportCSV}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50">
          <Download className="w-4 h-4" /> Exportar CSV
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
              <tr>
                <th className="px-4 py-3 text-left">#</th>
                <th className="px-4 py-3 text-left">Nome</th>
                <th className="px-4 py-3 text-left">Email</th>
                <th className="px-4 py-3 text-left">Tipo</th>
                <th className="px-4 py-3 text-left">Produto</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Data</th>
                <th className="px-4 py-3 text-center">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading
                ? [...Array(5)].map((_, i) => <TableRowSkeleton key={i} cols={8} />)
                : leads.map(lead => (
                  <tr key={lead.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-400">#{lead.id}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">{lead.name}</td>
                    <td className="px-4 py-3 text-gray-500">{lead.email}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${lead.type === 'order' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                        {lead.type === 'order' ? 'Pedido' : 'Contato'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{lead.product?.name || '—'}</td>
                    <td className="px-4 py-3"><Badge type="status" value={lead.status} /></td>
                    <td className="px-4 py-3 text-gray-400 text-xs whitespace-nowrap">{formatDate(lead.createdAt)}</td>
                    <td className="px-4 py-3 text-center">
                      <Link href={`/admin/leads/${lead.id}`}
                        className="text-xs text-[#FF6B35] font-medium hover:underline">Ver</Link>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500">
          <span>Página {page} de {totalPages}</span>
          <div className="flex gap-2">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-40"><ChevronLeft className="w-4 h-4" /></button>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-40"><ChevronRight className="w-4 h-4" /></button>
          </div>
        </div>
      </div>
    </div>
  )
}
