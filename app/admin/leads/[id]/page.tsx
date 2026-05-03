'use client'
import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Mail, ArrowLeft, Phone, MessageCircle, User, Calendar, Package, ExternalLink, Save } from 'lucide-react'
import { useToast } from '@/components/ui/Toast'

interface Lead {
  id: number; name: string; email: string; phone?: string
  type: string; status: string; message: string
  notes?: string; createdAt: string
  product?: { id: number; name: string; slug: string; mainImage: string; price: number; category: string } | null
}

function formatDate(d: string) {
  return new Intl.DateTimeFormat('pt-AO', { dateStyle: 'long', timeStyle: 'short' }).format(new Date(d))
}

const STATUS_OPTIONS = [
  { value: 'new', label: '🔵 Novo' },
  { value: 'in_progress', label: '🟡 Em Andamento' },
  { value: 'replied', label: '🟣 Respondido' },
  { value: 'closed', label: '🟢 Fechado' },
]

const STATUS_STYLES: Record<string, string> = {
  new: 'bg-blue-50 text-blue-700 border-blue-100',
  in_progress: 'bg-amber-50 text-amber-700 border-amber-100',
  replied: 'bg-purple-50 text-purple-700 border-purple-100',
  closed: 'bg-green-50 text-green-700 border-green-100',
}

const inputCls = 'w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#111111] transition-all'

export default function LeadDetailPage() {
  const params = useParams()
  const [lead, setLead] = useState<Lead | null>(null)
  const [status, setStatus] = useState('')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    fetch(`/api/leads/${params.id}`).then(r => r.json()).then(data => {
      setLead(data)
      setStatus(data.status)
      setNotes(data.notes || '')
    })
  }, [params.id])

  const save = async () => {
    setSaving(true)
    await fetch(`/api/leads/${params.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, notes }),
    })
    toast('Guardado com sucesso!', 'success')
    setSaving(false)
  }

  if (!lead) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-6 h-6 border-2 border-[#111111] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">

      {/* Back + title */}
      <div className="flex items-center justify-between">
        <Link href="/admin/leads"
          className="inline-flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-[#111111] transition-colors">
          <ArrowLeft className="w-4 h-4" /> Voltar
        </Link>
        <span className={`text-xs font-bold px-3 py-1.5 rounded-full border ${STATUS_STYLES[lead.status] || 'bg-gray-50 text-gray-600 border-gray-100'}`}>
          {STATUS_OPTIONS.find(s => s.value === lead.status)?.label || lead.status}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left — main info */}
        <div className="lg:col-span-2 space-y-5">

          {/* Customer card */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100">
            <h2 className="font-black text-[#111111] text-sm uppercase tracking-wider mb-5 border-b border-gray-50 pb-3">
              Informações do Cliente
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { icon: User, label: 'Nome', value: lead.name },
                { icon: Mail, label: 'Email', value: lead.email },
                { icon: Phone, label: 'Telefone', value: lead.phone || '—' },
                { icon: Calendar, label: 'Data', value: formatDate(lead.createdAt) },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-3 p-3 bg-[#F8F8F6] rounded-xl">
                  <div className="w-8 h-8 rounded-lg bg-[#F5F0E8] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-[#C9A96E]" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{label}</p>
                    <p className="text-sm font-semibold text-[#111111] mt-0.5 break-all">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Message card */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100">
            <h2 className="font-black text-[#111111] text-sm uppercase tracking-wider mb-4 border-b border-gray-50 pb-3 flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-[#C9A96E]" />
              {lead.type === 'order' ? 'Detalhe do Pedido' : 'Mensagem'}
            </h2>
            <div className="bg-[#F8F8F6] rounded-xl p-4 text-sm text-gray-700 leading-relaxed whitespace-pre-line max-h-64 overflow-y-auto">
              {lead.message}
            </div>
          </div>

          {/* Product if order */}
          {lead.type === 'order' && lead.product && (
            <div className="bg-white rounded-2xl p-6 border border-gray-100">
              <h2 className="font-black text-[#111111] text-sm uppercase tracking-wider mb-4 border-b border-gray-50 pb-3 flex items-center gap-2">
                <Package className="w-4 h-4 text-[#C9A96E]" /> Produto Solicitado
              </h2>
              <div className="flex items-center gap-4">
                <img src={lead.product.mainImage} alt={lead.product.name}
                  className="w-20 h-20 rounded-2xl object-cover bg-[#F5F0E8] shrink-0" />
                <div className="flex-1">
                  <p className="text-[10px] font-bold text-[#C9A96E] uppercase tracking-wider mb-0.5">{lead.product.category}</p>
                  <p className="font-black text-[#111111] text-sm">{lead.product.name}</p>
                  <p className="font-black text-[#FF6B35] mt-1">{lead.product.price.toLocaleString('pt-AO')} Kz</p>
                </div>
                <Link href={`/products/${lead.product.slug}`} target="_blank"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-400 hover:text-[#FF6B35] transition-colors border border-gray-200 px-3 py-1.5 rounded-xl hover:border-[#FF6B35]">
                  Ver <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Right — actions */}
        <div className="space-y-5">

          {/* Status */}
          <div className="bg-white rounded-2xl p-5 border border-gray-100">
            <h3 className="font-black text-[#111111] text-sm uppercase tracking-wider mb-4 border-b border-gray-50 pb-3">
              Estado do Lead
            </h3>
            <select value={status} onChange={e => setStatus(e.target.value)} className={inputCls}>
              {STATUS_OPTIONS.map(s => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>

          {/* Notes */}
          <div className="bg-white rounded-2xl p-5 border border-gray-100">
            <h3 className="font-black text-[#111111] text-sm uppercase tracking-wider mb-4 border-b border-gray-50 pb-3">
              Notas Internas
            </h3>
            <textarea rows={5} value={notes} onChange={e => setNotes(e.target.value)}
              placeholder="Adicione notas internas sobre este lead..."
              className={`${inputCls} resize-none mb-3`} />
          </div>

          {/* Save btn */}
          <button onClick={save} disabled={saving}
            className="w-full flex items-center justify-center gap-2 bg-[#111111] text-white py-3.5 rounded-xl font-black text-sm hover:bg-[#FF6B35] transition-colors disabled:opacity-50">
            {saving
              ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> A guardar...</>
              : <><Save className="w-4 h-4" /> Guardar Alterações</>
            }
          </button>

          {/* Quick actions */}
          <div className="bg-white rounded-2xl p-5 border border-gray-100 space-y-2">
            <h3 className="font-black text-[#111111] text-sm uppercase tracking-wider mb-3 border-b border-gray-50 pb-3">
              Acções Rápidas
            </h3>
            <a href={`mailto:${lead.email}`}
              className="flex items-center gap-3 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-[#111111] hover:border-[#111111] hover:bg-[#F8F8F6] transition-all">
              <Mail className="w-4 h-4 text-[#C9A96E]" /> Responder por Email
            </a>
            {lead.phone && (
              <a href={`https://wa.me/${lead.phone.replace(/\D/g, '')}?text=${encodeURIComponent(`Olá ${lead.name}, é da RICO Store. O seu pedido...`)}`}
                target="_blank"
                className="flex items-center gap-3 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-[#111111] hover:border-[#25D366] hover:text-[#25D366] hover:bg-green-50 transition-all">
                <MessageCircle className="w-4 h-4" /> Contactar via WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
