export const dynamic = 'force-dynamic'

import { Package, CheckCircle, Inbox, Bell } from 'lucide-react'
import Link from 'next/link'
import { prisma } from '@/lib/db'
import Badge from '@/components/ui/Badge'

function formatDate(d: Date) {
  return new Intl.DateTimeFormat('pt-AO', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(d)
}

export default async function DashboardPage() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const [totalProducts, activeProducts, totalLeads, leadsToday, recentLeads, recentProducts] = await Promise.all([
    prisma.product.count(),
    prisma.product.count({ where: { isActive: true } }),
    prisma.lead.count(),
    prisma.lead.count({ where: { createdAt: { gte: today } } }),
    prisma.lead.findMany({ take: 5, orderBy: { createdAt: 'desc' }, include: { product: { select: { name: true } } } }),
    prisma.product.findMany({ take: 5, orderBy: { createdAt: 'desc' } }),
  ])

  const stats = [
    { label: 'Total Produtos', value: totalProducts, icon: Package, color: 'bg-blue-100 text-blue-600', href: '/admin/products' },
    { label: 'Produtos Ativos', value: activeProducts, icon: CheckCircle, color: 'bg-green-100 text-green-600', href: '/admin/products' },
    { label: 'Total Leads', value: totalLeads, icon: Inbox, color: 'bg-purple-100 text-purple-600', href: '/admin/leads' },
    { label: 'Leads Hoje', value: leadsToday, icon: Bell, color: 'bg-orange-100 text-orange-600', href: '/admin/leads' },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <Link key={s.label} href={s.href} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${s.color}`}>
              <s.icon className="w-5 h-5" />
            </div>
            <div className="text-2xl font-black text-gray-900">{s.value}</div>
            <div className="text-sm text-gray-500 mt-0.5">{s.label}</div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Últimos Leads</h2>
            <Link href="/admin/leads" className="text-xs text-[#FF6B35] hover:underline">Ver todos</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                <tr>
                  <th className="px-4 py-2 text-left">Nome</th>
                  <th className="px-4 py-2 text-left">Tipo</th>
                  <th className="px-4 py-2 text-left">Status</th>
                  <th className="px-4 py-2 text-left">Data</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recentLeads.map(lead => (
                  <tr key={lead.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{lead.name}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${lead.type === 'order' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                        {lead.type === 'order' ? 'Pedido' : 'Contato'}
                      </span>
                    </td>
                    <td className="px-4 py-3"><Badge type="status" value={lead.status} /></td>
                    <td className="px-4 py-3 text-gray-400 text-xs">{formatDate(lead.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Últimos Produtos</h2>
            <Link href="/admin/products" className="text-xs text-[#FF6B35] hover:underline">Ver todos</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                <tr>
                  <th className="px-4 py-2 text-left">Produto</th>
                  <th className="px-4 py-2 text-left">Categoria</th>
                  <th className="px-4 py-2 text-left">Preço</th>
                  <th className="px-4 py-2 text-left">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recentProducts.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <img src={p.mainImage} alt={p.name} className="w-8 h-8 rounded object-cover" referrerPolicy="no-referrer" />
                        <span className="font-medium text-gray-900 truncate max-w-[120px]">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3"><Badge value={p.category} /></td>
                    <td className="px-4 py-3 text-gray-700">{p.price.toLocaleString('pt-AO')} Kz</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${p.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {p.isActive ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
