'use client'
import { useState } from 'react'
import { MapPin, Phone, Mail, Clock, MessageCircle, Facebook, Instagram, Linkedin, Twitter, Send } from 'lucide-react'
import { useToast } from '@/components/ui/Toast'
import { RICO, WA_MSG } from '@/lib/constants'

const inputCls = 'w-full border border-gray-200 rounded-xl px-4 py-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#111111] transition-all'
const labelCls = 'block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5'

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
        toast('Mensagem enviada! Respondemos em breve.', 'success')
        setForm({ name: '', email: '', phone: '', subject: '', message: '' })
      } else {
        toast('Erro ao enviar. Tente novamente.', 'error')
      }
    } catch {
      toast('Erro de conexão.', 'error')
    }
    setLoading(false)
  }

  const infos = [
    {
      icon: Phone,
      label: 'Telefone / WhatsApp',
      value: RICO.contact.phone,
      sub: 'Disponível durante horário de atendimento',
      action: { href: `tel:${RICO.contact.phonePlain}`, label: 'Ligar agora' },
    },
    {
      icon: Mail,
      label: 'Email',
      value: RICO.contact.email,
      sub: 'Respondemos em até 24h úteis',
      action: { href: `mailto:${RICO.contact.email}`, label: 'Enviar email' },
    },
    {
      icon: MapPin,
      label: 'Endereço',
      value: RICO.contact.address,
      sub: RICO.contact.city,
      action: null,
    },
    {
      icon: Clock,
      label: 'Horário',
      value: RICO.hours.delivery,
      sub: RICO.hours.store,
      action: null,
    },
  ]

  return (
    <div className="min-h-screen bg-[#F8F8F6]">

      {/* Hero */}
      <div className="bg-[#111111] py-14 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-bold text-[#FF6B35] uppercase tracking-widest mb-3">Contacto</p>
          <h1 className="text-4xl sm:text-5xl font-black text-white leading-tight mb-4">
            Fale Connosco
          </h1>
          <p className="text-gray-400 text-base max-w-sm mx-auto leading-relaxed">
            Estamos disponíveis para ajudar. Escolha o canal mais conveniente.
          </p>
        </div>
      </div>

      {/* WhatsApp CTA banner */}
      <div className="bg-[#25D366] py-4 px-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <MessageCircle className="w-5 h-5 text-white shrink-0" />
            <span className="text-white font-bold text-sm">A forma mais rápida de nos contactar é via WhatsApp</span>
          </div>
          <a
            href={WA_MSG('Olá! Gostaria de obter mais informações sobre a RICO Store.')}
            target="_blank"
            className="bg-white text-[#25D366] px-5 py-2 rounded-full font-black text-xs hover:bg-green-50 transition-colors whitespace-nowrap shrink-0">
            Abrir WhatsApp
          </a>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">

        {/* Info cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-14">
          {infos.map(({ icon: Icon, label, value, sub, action }) => (
            <div key={label} className="bg-white rounded-2xl p-5 border border-gray-100 flex flex-col gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#F5F0E8] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-[#C9A96E]" />
              </div>
              <div className="flex-1">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">{label}</p>
                <p className="font-black text-[#111111] text-sm leading-snug">{value}</p>
                <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
              </div>
              {action && (
                <a href={action.href}
                  className="text-xs font-bold text-[#FF6B35] hover:underline mt-auto">
                  {action.label} →
                </a>
              )}
            </div>
          ))}
        </div>

        {/* Form + Social */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">

          {/* Form (3/5) */}
          <div className="lg:col-span-3 bg-white rounded-3xl p-6 sm:p-8 border border-gray-100">
            <h2 className="font-black text-[#111111] text-xl mb-1">Envie uma Mensagem</h2>
            <p className="text-gray-400 text-sm mb-7">Preencha o formulário e responderemos em 24h úteis</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Nome *</label>
                  <input required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                    placeholder="O seu nome" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Email *</label>
                  <input required type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                    placeholder="email@exemplo.com" className={inputCls} />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Telefone</label>
                  <input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                    placeholder="+244 9XX XXX XXX" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Assunto</label>
                  <input value={form.subject} onChange={e => setForm(p => ({ ...p, subject: e.target.value }))}
                    placeholder="Ex: Pedido, Dúvida, Garantia..." className={inputCls} />
                </div>
              </div>
              <div>
                <label className={labelCls}>Mensagem *</label>
                <textarea required rows={5} value={form.message}
                  onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                  placeholder="Descreva a sua dúvida ou pedido com o máximo de detalhes..."
                  className={`${inputCls} resize-none`} />
              </div>
              <button type="submit" disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-[#111111] text-white py-4 rounded-xl font-black text-sm hover:bg-[#FF6B35] transition-colors duration-300 disabled:opacity-60">
                {loading
                  ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />A enviar...</>
                  : <><Send className="w-4 h-4" />Enviar Mensagem</>}
              </button>
            </form>
          </div>

          {/* Social + map (2/5) */}
          <div className="lg:col-span-2 space-y-5">

            {/* Social */}
            <div className="bg-white rounded-3xl p-6 border border-gray-100">
              <h3 className="font-black text-[#111111] text-sm uppercase tracking-wider mb-5">Redes Sociais</h3>
              <div className="space-y-3">
                {[
                  { Icon: Instagram, label: 'Instagram', handle: '@ricostore.ao', href: RICO.social.instagram, color: 'hover:text-pink-500' },
                  { Icon: Facebook, label: 'Facebook',  handle: 'RICO Store',      href: RICO.social.facebook, color: 'hover:text-blue-600' },
                  { Icon: Twitter,  label: 'X (Twitter)', handle: '@ricostore',    href: RICO.social.twitter,  color: 'hover:text-sky-500' },
                  { Icon: Linkedin, label: 'LinkedIn',  handle: 'RICO Store',      href: RICO.social.linkedin, color: 'hover:text-blue-700' },
                ].map(({ Icon, label, handle, href, color }) => (
                  <a key={label} href={href} target="_blank"
                    className={`flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors group ${color}`}>
                    <div className="w-9 h-9 rounded-lg bg-[#F5F0E8] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-[#C9A96E] group-hover:text-current transition-colors" />
                    </div>
                    <div>
                      <p className="font-bold text-[#111111] text-xs">{label}</p>
                      <p className="text-gray-400 text-xs">{handle}</p>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* Hours summary */}
            <div className="bg-[#111111] rounded-3xl p-6 text-white">
              <h3 className="font-black text-sm uppercase tracking-wider mb-5 text-white">Horário</h3>
              <div className="space-y-3">
                {[
                  { label: 'Loja Online', value: '24 horas / 7 dias', icon: '🌐' },
                  { label: 'Entregas', value: '8h–17h · Seg–Sáb', icon: '🚚' },
                  { label: 'Suporte', value: '8h–17h · Seg–Sáb', icon: '💬' },
                ].map(h => (
                  <div key={h.label} className="flex items-center justify-between py-2.5 border-b border-white/10 last:border-0">
                    <span className="text-gray-400 text-sm flex items-center gap-2">
                      <span>{h.icon}</span>{h.label}
                    </span>
                    <span className="text-white font-bold text-xs">{h.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
