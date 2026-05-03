'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useCustomer } from '@/contexts/CustomerContext'
import Link from 'next/link'
import { ShoppingBag, User, MapPin, ArrowRight, Package, LogOut } from 'lucide-react'

export default function ContaPage() {
  const { customer, loading, logout } = useCustomer()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !customer) router.replace('/conta/login')
  }, [customer, loading, router])

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#111111] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!customer) return null

  const handleLogout = async () => {
    await logout()
    router.push('/')
  }

  return (
    <div className="bg-[#F8F8F6] min-h-screen pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">

        {/* Welcome header */}
        <div className="bg-[#111111] rounded-3xl p-8 mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white/5 -translate-y-1/2 translate-x-1/4" />
          <div className="relative z-10 flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-[#FF6B35] flex items-center justify-center text-white text-2xl font-black">
                {customer.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-gray-400 text-sm">Bem-vindo de volta,</p>
                <h1 className="text-white font-black text-2xl">{customer.name}</h1>
                <p className="text-gray-500 text-xs mt-0.5">{customer.email}</p>
              </div>
            </div>
            <button onClick={handleLogout}
              className="flex items-center gap-2 text-gray-400 hover:text-white text-sm font-bold transition-colors border border-gray-700 px-4 py-2 rounded-xl hover:border-gray-500">
              <LogOut className="w-4 h-4" /> Sair
            </button>
          </div>
        </div>

        {/* Quick nav cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          {[
            {
              icon: ShoppingBag, label: 'Os Meus Pedidos',
              desc: 'Histórico de todas as encomendas',
              href: '/conta/pedidos',
              color: 'bg-[#FFF4F0] text-[#FF6B35]',
            },
            {
              icon: User, label: 'O Meu Perfil',
              desc: 'Nome, email e dados pessoais',
              href: '/conta/perfil',
              color: 'bg-blue-50 text-blue-600',
            },
            {
              icon: MapPin, label: 'Endereço de Entrega',
              desc: 'Morada guardada para entregas',
              href: '/conta/perfil',
              color: 'bg-green-50 text-green-600',
            },
          ].map(card => (
            <Link key={card.label} href={card.href}
              className="bg-white rounded-2xl p-5 border border-gray-100 hover:shadow-md hover:border-gray-200 transition-all group">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${card.color}`}>
                <card.icon className="w-5 h-5" />
              </div>
              <h3 className="font-black text-[#111111] text-sm mb-1">{card.label}</h3>
              <p className="text-xs text-gray-400">{card.desc}</p>
              <div className="flex items-center gap-1 mt-3 text-xs font-bold text-gray-300 group-hover:text-[#FF6B35] transition-colors">
                Ver <ArrowRight className="w-3 h-3" />
              </div>
            </Link>
          ))}
        </div>

        {/* Address summary if exists */}
        {customer.address && (
          <div className="bg-white rounded-2xl p-5 border border-gray-100 mb-8 flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-[#F5F0E8] flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5 text-[#C9A96E]" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Endereço Guardado</p>
              <p className="text-sm font-semibold text-[#111111]">{customer.address}</p>
            </div>
            <Link href="/conta/perfil"
              className="text-xs font-bold text-[#FF6B35] hover:underline shrink-0">Editar</Link>
          </div>
        )}

        {/* CTA to shop */}
        <div className="bg-[#F5F0E8] rounded-3xl p-8 flex items-center justify-between gap-6 flex-wrap">
          <div>
            <h2 className="font-black text-[#111111] text-xl mb-1">Pronto para comprar?</h2>
            <p className="text-gray-500 text-sm">Explore os nossos produtos premium</p>
          </div>
          <Link href="/products"
            className="inline-flex items-center gap-2 bg-[#111111] text-white px-7 py-3.5 rounded-full font-black text-sm hover:bg-[#FF6B35] transition-colors">
            <Package className="w-4 h-4" /> Ver Produtos
          </Link>
        </div>

      </div>
    </div>
  )
}
