'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Eye, EyeOff, Mail, Lock, User, Phone, ArrowRight } from 'lucide-react'
import { useCustomer } from '@/contexts/CustomerContext'

export default function ContaLoginPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' })
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { customer, login, register } = useCustomer()
  const router = useRouter()

  useEffect(() => {
    if (customer) router.replace('/conta')
  }, [customer, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const err = mode === 'login'
      ? await login(form.email, form.password)
      : await register(form.name, form.email, form.password, form.phone)

    if (err) setError(err)
    else router.replace('/conta')
    setLoading(false)
  }

  const inputCls = 'w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#111111] transition-all bg-white'

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-[#F8F8F6]">
      <div className="w-full max-w-sm">

        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-4">
            <span className="text-3xl font-black text-[#111111]">RICO</span>
            <span className="text-[10px] text-[#FF6B35] font-black uppercase tracking-[0.2em] border border-[#FF6B35] px-1.5 py-0.5 rounded-full">
              STORE
            </span>
          </Link>
          <h1 className="text-xl font-black text-[#111111]">
            {mode === 'login' ? 'Entrar na sua conta' : 'Criar nova conta'}
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            {mode === 'login' ? 'Aceda aos seus pedidos e perfil' : 'Registe-se para acompanhar os seus pedidos'}
          </p>
        </div>

        {/* Tabs */}
        <div className="flex bg-white rounded-2xl p-1 border border-gray-100 mb-6">
          {(['login', 'register'] as const).map(m => (
            <button key={m} onClick={() => { setMode(m); setError('') }}
              className={`flex-1 py-2.5 text-sm font-black rounded-xl transition-all duration-200 ${
                mode === m ? 'bg-[#111111] text-white shadow-sm' : 'text-gray-400 hover:text-[#111111]'
              }`}>
              {m === 'login' ? 'Entrar' : 'Registar'}
            </button>
          ))}
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl border border-gray-100 p-7">
          <form onSubmit={handleSubmit} className="space-y-4">

            {mode === 'register' && (
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
                <input type="text" required value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  placeholder="Nome completo *"
                  className={inputCls} />
              </div>
            )}

            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
              <input type="email" required value={form.email}
                onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                placeholder="Email *"
                className={inputCls} />
            </div>

            {mode === 'register' && (
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
                <input type="tel" value={form.phone}
                  onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                  placeholder="Telefone (opcional)"
                  className={inputCls} />
              </div>
            )}

            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
              <input type={showPw ? 'text' : 'password'} required value={form.password}
                onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                placeholder={mode === 'register' ? 'Senha (mín. 6 caracteres) *' : 'Senha *'}
                className={`${inputCls} pr-12`} />
              <button type="button" onClick={() => setShowPw(v => !v)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500">
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-3 rounded-xl">
                {error}
              </div>
            )}

            <button type="submit" disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-[#111111] text-white py-3.5 rounded-xl font-black text-sm hover:bg-[#FF6B35] transition-colors duration-300 disabled:opacity-60 mt-2">
              {loading
                ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> A processar...</>
                : <>{mode === 'login' ? 'Entrar' : 'Criar Conta'} <ArrowRight className="w-4 h-4" /></>
              }
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-gray-400 mt-5">
          {mode === 'login' ? 'Não tem conta? ' : 'Já tem conta? '}
          <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}
            className="text-[#FF6B35] font-bold hover:underline">
            {mode === 'login' ? 'Registar agora' : 'Entrar'}
          </button>
        </p>

        <p className="text-center mt-4">
          <Link href="/" className="text-xs text-gray-300 hover:text-gray-500 transition-colors">
            ← Continuar sem conta
          </Link>
        </p>
      </div>
    </div>
  )
}
