export const dynamic = 'force-dynamic'

import { Package, Inbox, TrendingUp, Users, ArrowUpRight, ShoppingBag, Eye } from 'lucide-react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

function formatDate(d: string) {
  return new Intl.DateTimeFormat('pt-AO', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(d))
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    new: 'bg-blue-100 text-blue-700',
    in_progress: 'bg-amber-100 text-amber-700',
    replied: 'bg-purple-100 text-purple-700',
    closed: 'bg-green-100 text-green-700',
  }
  const labels: Record<string, string> = {
    new: 'Novo', in_progress: 'Em Prog.', replied: 'Respondido', closed: 'Fechado',
  }
  return (
    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${map[status] || 'bg-gray-100 text-gray-600'}`}>
      {labels[status] || status}
    </span>
  )
}

export default async function DashboardPage() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const week = new Date(today)
  week.setDate(week.getDate() - 7)

  const [
    { count: totalProducts },
    { count: activeProducts },
    { count: totalLeads },
    { count: leadsToday },
    { count: leadsWeek },
    { count: orderLeads },
    { data: recentLeads },
    { data: topProducts },
  ] = await Promise.all([
    supabase.from('Product').select('*', { count: 'exact', head: true }),
    supabase.from('Product').select('*', { count: 'exact', head: true }).eq('isActive', true),
    supabase.from('Lead').select('*', { count: 'exact', head: true }),
    supabase.from('Lead').select('*', { count: 'exact', head: true }).gte('createdAt', today.toISOString()),
    supabase.from('Lead').select('*', { count: 'exact', head: true }).gte('createdAt', week.toISOString()),
    supabase.from('Lead').select('*', { count: 'exact', head: true }).eq('type', 'order'),
    supabase.from('Lead').select('*').order('createdAt', { ascending: false }).limit(8),
    supabase.from('Product').select('*').eq('isActive', true).eq('isBestSeller', true).limit(5),
  ])

  const kpis = [
    {
      label: 'Produtos Activos', value: activeProducts ?? 0, sub: `de ${totalProducts ?? 0} total`,
      icon: Package, color: 'bg-blue-50 text-blue-600', href: '/admin/products',
    },
    {
      label: 'Pedidos & Leads', value: orderLeads ?? 0, sub: 'pedidos de compra',
      icon: ShoppingBag, color: 'bg-[#FFF4F0] text-[#FF6B35]', href: '/admin/leads',
    },
    {
      label: 'Leads Hoje', value: leadsToday ?? 0, sub: `${leadsWeek ?? 0} esta semana`,
      icon: TrendingUp, color: 'bg-green-50 text-green-600', href: '/admin/leads',
    },
    {
      label: 'Total Leads', value: totalLeads ?? 0, sub: 'todos os contactos',
      icon: Users, color: 'bg-purple-50 text-purple-600', href: '/admin/leads',
    },
  ]

  return (
    <div className="space-y-8">

      {/* Welcome */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-[#111111]">Dashboard</h1>
          <p className="text-gray-400 text-sm mt-0.5">
            {new Intl.DateTimeFormat('pt-AO', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())}
          </p>
        </div>
        <Link href="/admin/products/new"
          className="inline-flex items-center gap-2 bg-[#111111] text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-[#FF6B35] transition-colors">
          + Novo Produto
        </Link>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(k => (
          <Link key={k.label} href={k.href}
            className="bg-white rounded-2xl p-5 border border-gray-100 hover:shadow-md hover:border-gray-200 transition-all duration-200 group">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${k.color}`}>
              <k.icon className="w-5 h-5" />
            </div>
            <div className="text-3xl font-black text-[#111111]">{k.value}</div>
            <div className="text-sm font-semibold text-[#111111] mt-0.5">{k.label}</div>
            <div className="text-xs text-gray-400 mt-0.5">{k.sub}</div>
            <div className="flex items-center gap-1 mt-3 text-xs text-gray-400 group-hover:text-[#FF6B35] transition-colors">
              Ver detalhes <ArrowUpRight className="w-3 h-3" />
            </div>
          </Link>
        ))}
      </div>

      {/* Content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Recent leads (2/3) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
            <h2 className="font-black text-[#111111]">Últimos Pedidos &amp; Leads</h2>
            <Link href="/admin/leads" className="text-xs text-[#FF6B35] font-semibold hover:underline flex items-center gap-1">
              Ver todos <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-gray-400 text-xs font-bold uppercase">
                  <th className="px-5 py-3 text-left">Nome</th>
                  <th className="px-5 py-3 text-left">Tipo</th>
                  <th className="px-5 py-3 text-left">Status</th>
                  <th className="px-5 py-3 text-left">Data</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {(recentLeads || []).map(lead => (
                  <tr key={lead.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-[#111111]">{lead.name}</div>
                      <div className="text-xs text-gray-400">{lead.email}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        lead.type === 'order' ? 'bg-[#FFF4F0] text-[#FF6B35]' : 'bg-blue-50 text-blue-600'
                      }`}>
                        {lead.type === 'order' ? '🛍 Pedido' : '💬 Contato'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5"><StatusBadge status={lead.status} /></td>
                    <td className="px-5 py-3.5 text-xs text-gray-400 whitespace-nowrap">{formatDate(lead.createdAt)}</td>
                    <td className="px-5 py-3.5">
                      <Link href={`/admin/leads/${lead.id}`}
                        className="text-xs text-gray-400 hover:text-[#FF6B35] transition-colors font-semibold flex items-center gap-0.5">
                        <Eye className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
                {(!recentLeads || recentLeads.length === 0) && (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-gray-400 text-sm">
                      Nenhum lead ainda.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top products (1/3) */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
            <h2 className="font-black text-[#111111]">Mais Vendidos</h2>
            <Link href="/admin/products" className="text-xs text-[#FF6B35] font-semibold hover:underline">
              Ver todos
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {(topProducts || []).map((p, i) => (
              <div key={p.id} className="flex items-center gap-3 px-5 py-3.5">
                <span className="text-xs font-black text-gray-300 w-4">{i + 1}</span>
                <img src={p.mainImage} alt={p.name} className="w-10 h-10 rounded-xl object-cover bg-gray-50 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-[#111111] truncate">{p.name}</p>
                  <p className="text-[10px] text-gray-400">{p.category}</p>
                </div>
                <span className="text-xs font-black text-[#111111] whitespace-nowrap">
                  {(p.salePrice ?? p.price).toLocaleString('pt-AO')} Kz
                </span>
              </div>
            ))}
            {(!topProducts || topProducts.length === 0) && (
              <div className="px-5 py-10 text-center text-gray-400 text-sm">
                Nenhum produto em destaque.
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Adicionar Produto', desc: 'Criar novo produto na loja', icon: Package, href: '/admin/products/new', color: 'bg-[#111111] text-white hover:bg-[#FF6B35]' },
          { label: 'Ver Pedidos', desc: 'Gerir pedidos e leads', icon: Inbox, href: '/admin/leads', color: 'bg-white border border-gray-100 text-[#111111] hover:border-[#111111]' },
          { label: 'Visitar Loja', desc: 'Ver a loja como cliente', icon: Eye, href: '/', color: 'bg-white border border-gray-100 text-[#111111] hover:border-[#111111]' },
        ].map(a => (
          <Link key={a.label} href={a.href} target={a.label === 'Visitar Loja' ? '_blank' : undefined}
            className={`flex items-center gap-4 p-5 rounded-2xl transition-all duration-200 ${a.color}`}>
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
              <a.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="font-black text-sm">{a.label}</p>
              <p className="text-xs opacity-60 mt-0.5">{a.desc}</p>
            </div>
          </Link>
        ))}
      </div>

    </div>
  )
}
