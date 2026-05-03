'use client'
import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { Plus, Edit, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Toggle from '@/components/ui/Toggle'
import { TableRowSkeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/components/ui/Toast'

interface Product {
  id: number; name: string; slug: string; category: string
  price: number; salePrice?: number | null; mainImage: string
  isActive: boolean; isFeatured: boolean; isBestSeller: boolean
}

const categories = ['all', 'Moda', 'Casa', 'Beleza', 'Lifestyle', 'Tecnologia', 'Gear', 'Áudio', 'Acessórios']

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('all')
  const [statusFilter, setStatusFilter] = useState('active')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const { toast } = useToast()

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ page: String(page), limit: '10', active: statusFilter })
    if (category !== 'all') params.set('category', category)
    const res = await fetch(`/api/products?${params}`)
    const data = await res.json()
    setProducts(data.products || [])
    setTotalPages(data.totalPages || 1)
    setLoading(false)
  }, [page, category, statusFilter])

  useEffect(() => { fetchProducts() }, [fetchProducts])

  const toggleActive = async (product: Product) => {
    await fetch(`/api/products/${product.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !product.isActive }),
    })
    toast(product.isActive ? 'Produto desativado' : 'Produto ativado', 'success')
    fetchProducts()
  }

  const deleteProduct = async (id: number, name: string) => {
    if (!confirm(`Deletar "${name}"?`)) return
    await fetch(`/api/products/${id}`, { method: 'DELETE' })
    toast('Produto removido', 'success')
    fetchProducts()
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-3 flex-wrap">
          <select value={category} onChange={e => setCategory(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B35]">
            {categories.map(c => <option key={c} value={c}>{c === 'all' ? 'Todas categorias' : c}</option>)}
          </select>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B35]">
            <option value="active">Ativos</option>
            <option value="false">Inativos</option>
            <option value="all">Todos</option>
          </select>
        </div>
        <Link href="/admin/products/new">
          <Button size="sm" className="gap-1"><Plus className="w-4 h-4" /> Novo Produto</Button>
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
              <tr>
                <th className="px-4 py-3 text-left">Produto</th>
                <th className="px-4 py-3 text-left">Categoria</th>
                <th className="px-4 py-3 text-left">Preço</th>
                <th className="px-4 py-3 text-center">Destaque</th>
                <th className="px-4 py-3 text-center">Mais Vendido</th>
                <th className="px-4 py-3 text-center">Ativo</th>
                <th className="px-4 py-3 text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading
                ? [...Array(5)].map((_, i) => <TableRowSkeleton key={i} cols={7} />)
                : products.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={p.mainImage} alt={p.name} className="w-12 h-12 rounded object-cover" />
                        <div>
                          <div className="font-medium text-gray-900">{p.name}</div>
                          <div className="text-xs text-gray-400">{p.slug}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3"><Badge value={p.category} /></td>
                    <td className="px-4 py-3">
                      <div className="font-medium">{p.price.toLocaleString('pt-AO')} Kz</div>
                      {p.salePrice && <div className="text-xs text-[#FF6B35]">{p.salePrice.toLocaleString('pt-AO')} Kz</div>}
                    </td>
                    <td className="px-4 py-3 text-center">{p.isFeatured ? '✓' : '✗'}</td>
                    <td className="px-4 py-3 text-center">{p.isBestSeller ? '✓' : '✗'}</td>
                    <td className="px-4 py-3 text-center">
                      <Toggle checked={p.isActive} onChange={() => toggleActive(p)} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <Link href={`/admin/products/${p.id}/edit`}>
                          <button className="p-1.5 text-blue-500 hover:bg-blue-50 rounded"><Edit className="w-4 h-4" /></button>
                        </Link>
                        <button onClick={() => deleteProduct(p.id, p.name)} className="p-1.5 text-red-500 hover:bg-red-50 rounded">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500">
          <span>Página {page} de {totalPages}</span>
          <div className="flex gap-2">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-40"><ChevronLeft className="w-4 h-4" /></button>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-40"><ChevronRight className="w-4 h-4" /></button>
          </div>
        </div>
      </div>
    </div>
  )
}
