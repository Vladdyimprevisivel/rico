'use client'
import { useState } from 'react'
import { MapPin, Phone, Mail, Facebook, Instagram, Linkedin, type LucideIcon } from 'lucide-react'
import Button from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' })
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, type: 'contact' }),
      })
      if (res.ok) {
        toast('Mensagem enviada! Entraremos em contato em breve.', 'success')
        setForm({ name: '', email: '', phone: '', subject: '', message: '' })
      } else {
        toast('Erro ao enviar. Tente novamente.', 'error')
      }
    } catch {
      toast('Erro de conexão.', 'error')
    }
    setLoading(false)
  }

  const field = (key: keyof typeof form, label: string, type = 'text', required = false) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}{required && ' *'}</label>
      <input type={type} required={required} value={form[key]}
        onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
        className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B35]" />
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-[#1A1A2E] py-12 text-center">
        <h1 className="text-4xl font-black text-white">Contato</h1>
        <p className="text-gray-400 mt-2">Estamos aqui para ajudar. Fale connosco!</p>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-6">Informações de Contato</h2>
          <div className="space-y-4 mb-8">
            {([
              [MapPin, 'Endereço', 'Luanda, Angola — Rua da Tecnologia, 123'],
              [Phone, 'Telefone', '+244 923 456 789'],
              [Mail, 'Email', 'contato@rico.ao'],
            ] as [LucideIcon, string, string][]).map(([Icon, label, value]) => (
              <div key={label} className="flex items-start gap-4 bg-white rounded-xl p-4 border border-gray-100">
                <div className="w-10 h-10 bg-[#FF6B35]/10 rounded-lg flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-[#FF6B35]" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">{label}</p>
                  <p className="font-medium text-gray-900">{value}</p>
                </div>
              </div>
            ))}
          </div>
          <h3 className="font-semibold text-gray-900 mb-3">Redes Sociais</h3>
          <div className="flex gap-4">
            {[Facebook, Instagram, Linkedin].map((Icon, i) => (
              <a key={i} href="#" className="w-10 h-10 bg-[#1A1A2E] rounded-lg flex items-center justify-center text-white hover:bg-[#FF6B35] transition-colors">
                <Icon className="w-5 h-5" />
              </a>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Envie uma Mensagem</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            {field('name', 'Nome', 'text', true)}
            {field('email', 'Email', 'email', true)}
            {field('phone', 'Telefone', 'tel')}
            {field('subject', 'Assunto', 'text')}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mensagem *</label>
              <textarea required rows={4} value={form.message}
                onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B35] resize-none" />
            </div>
            <Button type="submit" loading={loading} className="w-full">Enviar Mensagem</Button>
          </form>
        </div>
      </div>
    </div>
  )
}
