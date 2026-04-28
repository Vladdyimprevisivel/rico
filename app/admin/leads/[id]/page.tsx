'use client'
import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Mail, ArrowLeft } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'

interface Lead {
  id: number; name: string; email: string; phone?: string
  type: string; status: string; message: string; subject?: string
  notes?: string; createdAt: string
  product?: { id: number; name: string; slug: string; mainImage: string; price: number; category: string } | null
}

function formatDate(d: string) {
  return new Intl.DateTimeFormat('pt-AO', { dateStyle: 'long', timeStyle: 'short' }).format(new Date(d))
}

export default function LeadDetailPage() {
  const params = useParams()
  const [lead, setLead] = useState<Lead | null>(null)
  const [status, setStatus] = useState('')
  const [notes, setNotes] = useState('')
  const [savingStatus, setSavingStatus] = useState(false)
  const [savingNotes, setSavingNotes] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    fetch(`/api/leads/${params.id}`).then(r => r.json()).then(data => {
      setLead(data)
      setStatus(data.status)
      setNotes(data.notes || '')
    })
  }, [params.id])

  const updateStatus = async () => {
    setSavingStatus(true)
    await fetch(`/api/leads/${params.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    toast('Status atualizado!', 'success')
    setSavingStatus(false)
  }

  const updateNotes = async () => {
    setSavingNotes(true)
    await fetch(`/api/leads/${params.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notes }),
    })
    toast('Notas salvas!', 'success')
    setSavingNotes(false)
  }

  if (!lead) return <div className="text-center py-12 text-gray-400">Carregando...</div>

  return (
    <div className="space-y-5">
      <Link href="/admin/leads" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800">
        <ArrowLeft className="w-4 h-4" /> Voltar aos leads
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="font-semibold text-gray-900 mb-4">Informações</h2>
            <dl className="grid grid-cols-2 gap-y-3 text-sm">
              <dt className="text-gray-500">Nome</dt><dd className="font-medium">{lead.name}</dd>
              <dt className="text-gray-500">Email</dt><dd>{lead.email}</dd>
              <dt className="text-gray-500">Telefone</dt><dd>{lead.phone || '—'}</dd>
              <dt className="text-gray-500">Tipo</dt>
              <dd>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${lead.type === 'order' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                  {lead.type === 'order' ? 'Pedido' : 'Contato'}
                </span>
              </dd>
              <dt className="text-gray-500">Data</dt><dd>{formatDate(lead.createdAt)}</dd>
            </dl>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="font-semibold text-gray-900 mb-3">Mensagem</h2>
            <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-700 leading-relaxed max-h-40 overflow-y-auto">
              {lead.message}
            </div>
          </div>

          {lead.type === 'order' && lead.product && (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-semibold text-gray-900 mb-4">Produto Solicitado</h2>
              <div className="flex items-center gap-4">
                <img src={lead.product.mainImage} alt={lead.product.name} className="w-16 h-16 rounded-lg object-cover" />
                <div className="flex-1">
                  <div className="font-medium text-gray-900">{lead.product.name}</div>
                  <div className="text-[#FF6B35] font-bold">{lead.product.price.toLocaleString('pt-AO')} Kz</div>
                  <Badge value={lead.product.category} />
                </div>
                <Link href={`/products/${lead.product.slug}`} target="_blank"
                  className="text-xs text-[#FF6B35] hover:underline">Ver na loja</Link>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-900 mb-3">Status Atual</h3>
            <Badge type="status" value={lead.status} className="mb-3 text-sm px-3 py-1" />
            <select value={status} onChange={e => setStatus(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B35] mb-3">
              <option value="new">Novo</option>
              <option value="in_progress">Em andamento</option>
              <option value="replied">Respondido</option>
              <option value="closed">Fechado</option>
            </select>
            <Button onClick={updateStatus} loading={savingStatus} size="sm" className="w-full">Atualizar Status</Button>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-900 mb-3">Notas Internas</h3>
            <textarea rows={4} value={notes} onChange={e => setNotes(e.target.value)}
              placeholder="Adicione notas internas..."
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B35] resize-none mb-3" />
            <Button onClick={updateNotes} loading={savingNotes} size="sm" variant="secondary" className="w-full">Salvar Notas</Button>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-900 mb-3">Ações Rápidas</h3>
            <a href={`mailto:${lead.email}?subject=Re: ${lead.subject || 'Contato RICO'}`}
              className="flex items-center gap-2 w-full px-4 py-2.5 bg-[#1A1A2E] text-white text-sm font-medium rounded-lg hover:bg-[#16213E] transition-colors">
              <Mail className="w-4 h-4" /> Responder por Email
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
