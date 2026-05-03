'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, User, Phone, MapPin, Mail, Save, Lock, Eye, EyeOff, Check } from 'lucide-react'
import { useCustomer } from '@/contexts/CustomerContext'
import { useToast } from '@/components/ui/Toast'

const inputCls = 'w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#111111] transition-all bg-white'
const labelCls = 'block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5'

export default function PerfilPage() {
  const { customer, loading, refresh } = useCustomer()
  const { toast } = useToast()
  const router = useRouter()

  const [form, setForm] = useState({ name: '', phone: '', address: '' })
  const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' })
  const [showPw, setShowPw] = useState(false)
  const [saving, setSaving] = useState(false)
  const [savingPw, setSavingPw] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!loading && !customer) { router.replace('/conta/login'); return }
    if (customer) setForm({ name: customer.name, phone: customer.phone || '', address: customer.address || '' })
  }, [customer, loading, router])

  const handleProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const res = await fetch('/api/customer/me', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    if (res.ok) {
      await refresh()
      setSaved(true)
      toast('Perfil actualizado com sucesso!', 'success')
      setTimeout(() => setSaved(false), 2000)
    } else {
      toast('Erro ao actualizar perfil', 'error')
    }
    setSaving(false)
  }

  const handlePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (pwForm.newPw !== pwForm.confirm) { toast('As senhas não coincidem', 'error'); return }
    if (pwForm.newPw.length < 6) { toast('A senha deve ter pelo menos 6 caracteres', 'error'); return }
    setSavingPw(true)
    const res = await fetch('/api/customer/password', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword: pwForm.current, newPassword: pwForm.newPw }),
    })
    if (res.ok) {
      toast('Senha alterada com sucesso!', 'success')
      setPwForm({ current: '', newPw: '', confirm: '' })
    } else {
      const d = await res.json()
      toast(d.error || 'Erro ao alterar senha', 'error')
    }
    setSavingPw(false)
  }

  if (loading || !customer) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#111111] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="bg-[#F8F8F6] min-h-screen pb-16">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">

        <div className="mb-8">
          <Link href="/conta" className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-400 hover:text-[#111111] transition-colors mb-2">
            <ArrowLeft className="w-3 h-3" /> Painel
          </Link>
          <h1 className="text-2xl font-black text-[#111111]">O Meu Perfil</h1>
        </div>

        {/* Profile form */}
        <form onSubmit={handleProfile} className="space-y-5 mb-6">
          <div className="bg-white rounded-3xl p-6 border border-gray-100 space-y-4">
            <h2 className="font-black text-[#111111] text-sm uppercase tracking-wider border-b border-gray-50 pb-3 flex items-center gap-2">
              <User className="w-4 h-4 text-[#C9A96E]" /> Dados Pessoais
            </h2>

            <div>
              <label className={labelCls}>Nome Completo</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
                <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required
                  className={`${inputCls} pl-10`} placeholder="O seu nome" />
              </div>
            </div>

            <div>
              <label className={labelCls}>Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
                <input value={customer.email} disabled
                  className={`${inputCls} pl-10 bg-gray-50 text-gray-400 cursor-not-allowed`} />
              </div>
              <p className="text-xs text-gray-400 mt-1">O email não pode ser alterado</p>
            </div>

            <div>
              <label className={labelCls}>Telefone</label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
                <input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                  className={`${inputCls} pl-10`} placeholder="+244 9XX XXX XXX" />
              </div>
            </div>

            <div>
              <label className={labelCls}>Endereço de Entrega</label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-300" />
                <textarea rows={2} value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))}
                  className={`${inputCls} pl-10 resize-none`} placeholder="Luanda, Bairro, Rua..." />
              </div>
            </div>
          </div>

          <button type="submit" disabled={saving}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-black text-sm transition-all duration-300 disabled:opacity-50 bg-[#111111] text-white hover:bg-[#FF6B35]">
            {saving
              ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> A guardar...</>
              : saved
              ? <><Check className="w-4 h-4" /> Guardado!</>
              : <><Save className="w-4 h-4" /> Guardar Alterações</>
            }
          </button>
        </form>

        {/* Password form */}
        <form onSubmit={handlePassword}>
          <div className="bg-white rounded-3xl p-6 border border-gray-100 space-y-4 mb-5">
            <h2 className="font-black text-[#111111] text-sm uppercase tracking-wider border-b border-gray-50 pb-3 flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#C9A96E]" /> Alterar Senha
            </h2>
            {[
              { key: 'current', label: 'Senha Actual', ph: '••••••••' },
              { key: 'newPw', label: 'Nova Senha', ph: 'Mín. 6 caracteres' },
              { key: 'confirm', label: 'Confirmar Nova Senha', ph: '••••••••' },
            ].map(f => (
              <div key={f.key}>
                <label className={labelCls}>{f.label}</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={pwForm[f.key as keyof typeof pwForm]}
                    onChange={e => setPwForm(p => ({ ...p, [f.key]: e.target.value }))}
                    className={`${inputCls} pl-10 pr-12`} placeholder={f.ph} />
                  {f.key === 'newPw' && (
                    <button type="button" onClick={() => setShowPw(v => !v)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500">
                      {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
          <button type="submit" disabled={savingPw || !pwForm.current || !pwForm.newPw}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-black text-sm transition-all duration-300 disabled:opacity-40 border-2 border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-white">
            {savingPw
              ? <><span className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" /> A alterar...</>
              : <><Lock className="w-4 h-4" /> Alterar Senha</>
            }
          </button>
        </form>

      </div>
    </div>
  )
}
