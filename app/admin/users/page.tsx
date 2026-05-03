'use client'
import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { Plus, Trash2, Copy, Check, RefreshCw, UserCheck, Clock, AlertTriangle } from 'lucide-react'
import { useToast } from '@/components/ui/Toast'

interface AdminUser {
  id: number
  name: string
  email: string
  createdAt: string
  inviteToken: string | null
  inviteExpiry: string | null
  mustChangePassword: boolean
}

function formatDate(d: string) {
  return new Intl.DateTimeFormat('pt-AO', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(d))
}

function InviteLink({ token, onCopied }: { token: string; onCopied: () => void }) {
  const [copied, setCopied] = useState(false)
  const url = typeof window !== 'undefined'
    ? `${window.location.origin}/invite/${token}`
    : `/invite/${token}`

  const copy = async () => {
    await navigator.clipboard.writeText(url)
    setCopied(true)
    onCopied()
    setTimeout(() => setCopied(false), 3000)
  }

  return (
    <div className="flex items-center gap-2 mt-1">
      <code className="text-[10px] bg-gray-100 px-2 py-1 rounded-lg text-gray-600 truncate max-w-[200px]">
        /invite/{token.slice(0, 12)}...
      </code>
      <button onClick={copy}
        className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-400 hover:text-[#111111]">
        {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
      </button>
    </div>
  )
}

export default function AdminUsersPage() {
  const { data: session } = useSession()
  const { toast } = useToast()

  const [users, setUsers]   = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm]     = useState({ name: '', email: '' })
  const [creating, setCreating] = useState(false)
  const [newToken, setNewToken] = useState<{ userId: number; token: string } | null>(null)

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    const res  = await fetch('/api/admin/users')
    const data = await res.json()
    setUsers(data.users || [])
    setLoading(false)
  }, [])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  const createInvite = async (e: React.FormEvent) => {
    e.preventDefault()
    setCreating(true)
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    const data = await res.json()
    setCreating(false)

    if (!res.ok) return toast(data.error || 'Erro ao criar convite', 'error')

    setNewToken({ userId: data.user.id, token: data.inviteToken })
    setForm({ name: '', email: '' })
    setShowForm(false)
    fetchUsers()
    toast('Convite criado! Copie o link e envie ao novo administrador.', 'success')
  }

  const deleteUser = async (user: AdminUser) => {
    if (user.email === session?.user?.email) return toast('Não podes eliminar a tua própria conta', 'error')
    if (!confirm(`Eliminar "${user.name}"? Esta acção é irreversível.`)) return
    await fetch(`/api/admin/users/${user.id}`, { method: 'DELETE' })
    toast('Utilizador eliminado', 'success')
    fetchUsers()
    if (newToken?.userId === user.id) setNewToken(null)
  }

  const isExpired = (expiry: string | null) => expiry ? new Date(expiry) < new Date() : false

  return (
    <div className="space-y-6 max-w-4xl">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-[#111111]">Administradores</h1>
          <p className="text-gray-400 text-sm mt-0.5">Gerir contas com acesso ao painel</p>
        </div>
        <button onClick={() => setShowForm(v => !v)}
          className="inline-flex items-center gap-2 bg-[#111111] text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-[#FF6B35] transition-colors">
          <Plus className="w-4 h-4" /> Convidar Admin
        </button>
      </div>

      {/* Invite form */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="font-black text-[#111111] mb-1">Enviar Convite</h3>
          <p className="text-gray-400 text-xs mb-5">
            Preencha os dados. Será gerado um link de convite válido por 48h que deve enviar manualmente via WhatsApp ou email.
          </p>
          <form onSubmit={createInvite} className="flex flex-col sm:flex-row gap-3">
            <input required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
              placeholder="Nome completo"
              className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#111111]" />
            <input required type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
              placeholder="email@exemplo.com"
              className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#111111]" />
            <button type="submit" disabled={creating}
              className="px-6 py-2.5 bg-[#111111] text-white rounded-xl font-bold text-sm hover:bg-[#FF6B35] transition-colors disabled:opacity-60 whitespace-nowrap">
              {creating ? 'A criar...' : 'Gerar Link'}
            </button>
          </form>
        </div>
      )}

      {/* New invite banner */}
      {newToken && (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-5">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-green-100 flex items-center justify-center shrink-0">
              <UserCheck className="w-5 h-5 text-green-600" />
            </div>
            <div className="flex-1">
              <p className="font-black text-green-800 text-sm mb-1">Link de convite gerado!</p>
              <p className="text-green-600 text-xs mb-3">Copie e envie este link ao novo administrador. Expira em 48 horas.</p>
              <div className="flex items-center gap-3 flex-wrap">
                <code className="text-xs bg-white border border-green-200 px-3 py-2 rounded-xl text-green-800 break-all flex-1">
                  {typeof window !== 'undefined' ? `${window.location.origin}/invite/${newToken.token}` : `/invite/${newToken.token}`}
                </code>
                <button
                  onClick={async () => {
                    const url = `${window.location.origin}/invite/${newToken.token}`
                    await navigator.clipboard.writeText(url)
                    toast('Link copiado!', 'success')
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl text-xs font-bold hover:bg-green-700 transition-colors whitespace-nowrap">
                  <Copy className="w-3.5 h-3.5" /> Copiar Link
                </button>
              </div>
            </div>
            <button onClick={() => setNewToken(null)} className="text-green-400 hover:text-green-600 text-lg leading-none">×</button>
          </div>
        </div>
      )}

      {/* Users table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
          <h2 className="font-black text-[#111111]">{users.length} administrador{users.length !== 1 ? 'es' : ''}</h2>
          <button onClick={fetchUsers} className="text-gray-400 hover:text-[#111111] transition-colors">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {loading ? (
          <div className="p-8 text-center text-gray-400 text-sm">A carregar...</div>
        ) : (
          <div className="divide-y divide-gray-50">
            {users.map(user => {
              const isSelf  = user.email === session?.user?.email
              const pending = !!user.inviteToken && !isExpired(user.inviteExpiry)
              const expired = !!user.inviteToken && isExpired(user.inviteExpiry)

              return (
                <div key={user.id} className="px-6 py-4 flex items-center gap-4 hover:bg-gray-50 transition-colors">
                  {/* Avatar */}
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-black shrink-0 ${isSelf ? 'bg-[#FF6B35]' : 'bg-[#111111]'}`}>
                    {user.name.charAt(0).toUpperCase()}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-[#111111] text-sm">{user.name}</span>
                      {isSelf && (
                        <span className="text-[10px] font-bold bg-[#FF6B35] text-white px-2 py-0.5 rounded-full">Você</span>
                      )}
                      {pending && (
                        <span className="text-[10px] font-bold bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Clock className="w-2.5 h-2.5" /> Convite pendente
                        </span>
                      )}
                      {expired && (
                        <span className="text-[10px] font-bold bg-red-100 text-red-600 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <AlertTriangle className="w-2.5 h-2.5" /> Convite expirado
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">{user.email}</p>
                    {pending && user.inviteToken && (
                      <InviteLink token={user.inviteToken} onCopied={() => toast('Link copiado!', 'success')} />
                    )}
                  </div>

                  {/* Date */}
                  <div className="text-xs text-gray-400 hidden sm:block whitespace-nowrap">
                    {formatDate(user.createdAt)}
                  </div>

                  {/* Actions */}
                  <button
                    onClick={() => deleteUser(user)}
                    disabled={isSelf}
                    title={isSelf ? 'Não podes eliminar a tua própria conta' : 'Eliminar'}
                    className="p-2 text-red-400 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-20 disabled:cursor-not-allowed">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Info note */}
      <div className="bg-[#F5F0E8] rounded-2xl p-5 flex items-start gap-3">
        <div className="w-8 h-8 rounded-xl bg-[#C9A96E]/20 flex items-center justify-center shrink-0 mt-0.5">
          <UserCheck className="w-4 h-4 text-[#C9A96E]" />
        </div>
        <div>
          <p className="font-black text-[#111111] text-sm mb-1">Como funciona o convite?</p>
          <p className="text-gray-500 text-xs leading-relaxed">
            Ao criar um convite, é gerado um link único válido por 48 horas. Envie-o ao novo administrador via WhatsApp ou email.
            Ao abrir o link, ele define a própria senha e acede ao painel imediatamente. O link expira após uso ou após 48h.
          </p>
        </div>
      </div>
    </div>
  )
}
