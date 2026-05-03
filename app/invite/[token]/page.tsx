'use client'
import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Eye, EyeOff, Lock, CheckCircle, AlertCircle, Loader } from 'lucide-react'

type State = 'loading' | 'valid' | 'invalid' | 'expired' | 'done'

export default function InvitePage() {
  const { token } = useParams<{ token: string }>()
  const router = useRouter()

  const [state, setState]     = useState<State>('loading')
  const [user, setUser]       = useState<{ name: string; email: string } | null>(null)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError]     = useState('')

  useEffect(() => {
    fetch(`/api/admin/invite?token=${token}`)
      .then(r => r.json())
      .then(data => {
        if (data.error) {
          setState(data.error.includes('expirou') ? 'expired' : 'invalid')
        } else {
          setUser({ name: data.name, email: data.email })
          setState('valid')
        }
      })
      .catch(() => setState('invalid'))
  }, [token])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (password.length < 6) return setError('A senha deve ter pelo menos 6 caracteres')
    if (password !== confirm) return setError('As senhas não coincidem')

    setSubmitting(true)
    const res = await fetch('/api/admin/invite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password }),
    })
    const data = await res.json()
    setSubmitting(false)

    if (!res.ok) return setError(data.error || 'Erro ao definir senha')
    setState('done')
    setTimeout(() => router.push('/admin/login'), 3000)
  }

  return (
    <div className="min-h-screen bg-[#F5F0E8] flex items-center justify-center px-4">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-2">
            <span className="text-3xl font-black text-[#111111]">RICO</span>
            <span className="text-[10px] text-[#FF6B35] font-black uppercase tracking-[0.2em] border border-[#FF6B35] px-1.5 py-0.5 rounded-full">
              ADMIN
            </span>
          </div>
          <p className="text-gray-500 text-sm">Convite de Acesso</p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl p-8">

          {/* Loading */}
          {state === 'loading' && (
            <div className="flex flex-col items-center py-8 gap-4">
              <Loader className="w-8 h-8 text-[#FF6B35] animate-spin" />
              <p className="text-gray-500 text-sm">A verificar convite...</p>
            </div>
          )}

          {/* Invalid */}
          {(state === 'invalid' || state === 'expired') && (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-red-500" />
              </div>
              <h2 className="font-black text-[#111111] text-xl mb-2">
                {state === 'expired' ? 'Convite Expirado' : 'Convite Inválido'}
              </h2>
              <p className="text-gray-400 text-sm">
                {state === 'expired'
                  ? 'Este convite expirou (válido por 48h). Peça ao administrador que envie um novo.'
                  : 'Este link de convite não é válido ou já foi utilizado.'}
              </p>
            </div>
          )}

          {/* Done */}
          {state === 'done' && (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
              <h2 className="font-black text-[#111111] text-xl mb-2">Conta Activada!</h2>
              <p className="text-gray-400 text-sm">A sua senha foi definida com sucesso. A redirecionar para o login...</p>
            </div>
          )}

          {/* Valid — set password form */}
          {state === 'valid' && user && (
            <>
              <div className="mb-7">
                <h2 className="font-black text-[#111111] text-2xl mb-1">Bem-vindo, {user.name.split(' ')[0]}! 👋</h2>
                <p className="text-gray-400 text-sm">
                  Convidado como <strong className="text-[#111111]">{user.email}</strong>.<br />
                  Defina uma senha para activar a sua conta de administrador.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                    Nova Senha
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type={showPwd ? 'text' : 'password'}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="Mínimo 6 caracteres"
                      required
                      className="w-full pl-11 pr-11 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#111111] transition-all"
                    />
                    <button type="button" onClick={() => setShowPwd(v => !v)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                    Confirmar Senha
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type={showPwd ? 'text' : 'password'}
                      value={confirm}
                      onChange={e => setConfirm(e.target.value)}
                      placeholder="Repita a senha"
                      required
                      className="w-full pl-11 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#111111] transition-all"
                    />
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 px-4 py-3 rounded-xl">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {error}
                  </div>
                )}

                <button type="submit" disabled={submitting}
                  className="w-full flex items-center justify-center gap-2 bg-[#111111] text-white py-3.5 rounded-xl font-black text-sm hover:bg-[#FF6B35] transition-colors duration-300 disabled:opacity-60 mt-2">
                  {submitting
                    ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> A activar...</>
                    : 'Activar Conta'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
