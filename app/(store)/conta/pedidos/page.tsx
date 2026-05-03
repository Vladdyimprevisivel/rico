'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, ShoppingBag, ChevronDown, ChevronUp } from 'lucide-react'
import { useCustomer } from '@/contexts/CustomerContext'

interface Order {
  id: number
  type: string
  status: string
  message: string
  createdAt: string
  phone?: string
}

function formatDate(d: string) {
  return new Intl.DateTimeFormat('pt-AO', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(d))
}

const STATUS_MAP: Record<string, { label: string; cls: string }> = {
  new:         { label: 'Recebido',     cls: 'bg-blue-50 text-blue-700' },
  in_progress: { label: 'Em Preparação', cls: 'bg-amber-50 text-amber-700' },
  replied:     { label: 'Confirmado',   cls: 'bg-purple-50 text-purple-700' },
  closed:      { label: 'Entregue',     cls: 'bg-green-50 text-green-700' },
}

function OrderCard({ order }: { order: Order }) {
  const [expanded, setExpanded] = useState(false)
  const st = STATUS_MAP[order.status] || { label: order.status, cls: 'bg-gray-50 text-gray-600' }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      <div className="p-5 flex items-center justify-between gap-4 cursor-pointer" onClick={() => setExpanded(e => !e)}>
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-[#F5F0E8] flex items-center justify-center shrink-0">
            <ShoppingBag className="w-5 h-5 text-[#C9A96E]" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-black text-[#111111] text-sm">Pedido #{order.id}</span>
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${st.cls}`}>{st.label}</span>
              {order.type === 'order' && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFF4F0] text-[#FF6B35]">🛍 Compra</span>
              )}
            </div>
            <p className="text-xs text-gray-400 mt-0.5">{formatDate(order.createdAt)}</p>
          </div>
        </div>
        <button className="text-gray-300 shrink-0">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {expanded && (
        <div className="border-t border-gray-50 px-5 py-4">
          <div className="bg-[#F8F8F6] rounded-xl p-4 text-sm text-gray-600 leading-relaxed whitespace-pre-line max-h-48 overflow-y-auto">
            {order.message}
          </div>
        </div>
      )}
    </div>
  )
}

export default function PedidosPage() {
  const { customer, loading } = useCustomer()
  const [orders, setOrders] = useState<Order[]>([])
  const [fetching, setFetching] = useState(true)
  const router = useRouter()

  useEffect(() => {
    if (!loading && !customer) { router.replace('/conta/login'); return }
    if (customer) {
      fetch('/api/customer/orders').then(r => r.json()).then(d => {
        setOrders(d.orders || [])
        setFetching(false)
      })
    }
  }, [customer, loading, router])

  if (loading || fetching) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#111111] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="bg-[#F8F8F6] min-h-screen pb-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">

        <div className="flex items-center justify-between mb-8">
          <div>
            <Link href="/conta" className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-400 hover:text-[#111111] transition-colors mb-2">
              <ArrowLeft className="w-3 h-3" /> Painel
            </Link>
            <h1 className="text-2xl font-black text-[#111111]">Os Meus Pedidos</h1>
            <p className="text-gray-400 text-sm mt-0.5">{orders.length} {orders.length === 1 ? 'pedido' : 'pedidos'} no total</p>
          </div>
          <Link href="/products"
            className="inline-flex items-center gap-2 bg-[#111111] text-white px-5 py-2.5 rounded-full font-bold text-sm hover:bg-[#FF6B35] transition-colors">
            + Novo Pedido
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white rounded-3xl p-14 text-center border border-gray-100">
            <div className="w-16 h-16 rounded-2xl bg-[#F5F0E8] flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-8 h-8 text-[#C9A96E]" />
            </div>
            <h2 className="font-black text-[#111111] text-lg mb-2">Ainda sem pedidos</h2>
            <p className="text-gray-400 text-sm mb-6">Os seus pedidos aparecerão aqui após a compra</p>
            <Link href="/products"
              className="inline-flex items-center gap-2 bg-[#111111] text-white px-7 py-3.5 rounded-full font-black text-sm hover:bg-[#FF6B35] transition-colors">
              Explorar Loja
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map(order => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
