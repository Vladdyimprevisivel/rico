'use client'
import { useState } from 'react'
import { X } from 'lucide-react'
import Button from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'

interface Props {
  product: { id: number; name: string }
  onClose: () => void
}

export default function OrderModal({ product, onClose }: Props) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' })
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, type: 'order', productId: product.id }),
      })
      if (res.ok) {
        toast('Pedido enviado com sucesso! Entraremos em contato em breve.', 'success')
        setTimeout(onClose, 1500)
      } else {
        toast('Erro ao enviar pedido. Tente novamente.', 'error')
      }
    } catch {
      toast('Erro de conexão.', 'error')
    }
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60" />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
          <X className="w-5 h-5" />
        </button>
        <h2 className="text-xl font-bold text-gray-900 mb-1">Fazer Pedido</h2>
        <p className="text-sm text-gray-500 mb-5">{product.name}</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input required placeholder="Nome completo *" value={form.name}
            onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
            className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B35]" />
          <input required type="email" placeholder="Email *" value={form.email}
            onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
            className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B35]" />
          <input placeholder="Telefone" value={form.phone}
            onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
            className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B35]" />
          <textarea required rows={3} placeholder="Mensagem *" value={form.message}
            onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
            className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B35] resize-none" />
          <Button type="submit" loading={loading} className="w-full">Enviar Pedido</Button>
        </form>
      </div>
    </div>
  )
}
