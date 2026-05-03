'use client'
export const dynamic = 'force-dynamic'

import { Suspense, useState, useEffect, useCallback } from 'react'
import { Search, X } from 'lucide-react'
import ProductCard from '@/components/store/ProductCard'
import { ProductCardSkeleton } from '@/components/ui/Skeleton'
import { useSearchParams } from 'next/navigation'

const CATEGORIES = ['Todos', 'Moda', 'Casa', 'Beleza', 'Lifestyle', 'Tecnologia', 'Gear', 'Áudio', 'Acessórios']
const SORT_OPTIONS = [
  { value: 'newest',    label: 'Mais Recentes' },
  { value: 'price_asc', label: 'Preço: Menor' },
  { value: 'price_desc', label: 'Preço: Maior' },
]

interface Product {
  id: number; name: string; slug: string; category: string
  price: number; salePrice?: number | null; mainImage: string
  isBestSeller: boolean; isFeatured: boolean
}

function ProductsContent() {
  const searchParams = useSearchParams()

  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading]   = useState(true)
  const [category, setCategory] = useState(searchParams.get('category') || 'Todos')
  const [search, setSearch]     = useState('')
  const [sort, setSort]         = useState('newest')

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ limit: '100', active: 'active' })
    if (category !== 'Todos') params.set('category', category)
    try {
      const res  = await fetch(`/api/products?${params}`)
      const data = await res.json()
      setProducts(data.products || [])
    } catch {
      setProducts([])
    } finally {
      setLoading(false)
    }
  }, [category])

  useEffect(() => { fetchProducts() }, [fetchProducts])

  const filtered = products
    .filter(p => !search || p.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sort === 'price_asc')  return (a.salePrice ?? a.price) - (b.salePrice ?? b.price)
      if (sort === 'price_desc') return (b.salePrice ?? b.price) - (a.salePrice ?? a.price)
      return 0
    })

  return (
    <div className="min-h-screen bg-[#F8F8F6]">
      {/* Page hero */}
      <div className="bg-[#111111] py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold text-[#FF6B35] uppercase tracking-widest mb-2">Catálogo</p>
          <h1 className="text-3xl sm:text-4xl font-black text-white">Todos os Produtos</h1>
          <p className="text-gray-400 mt-2 text-sm">
            {loading ? '...' : `${filtered.length} produtos disponíveis`}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Toolbar */}
        <div className="flex flex-col gap-4 mb-8">
          {/* Category pills */}
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap scrollbar-none">
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-black whitespace-nowrap transition-all duration-200 shrink-0 ${
                  category === cat
                    ? 'bg-[#111111] text-white shadow-sm'
                    : 'bg-white text-gray-500 border border-gray-200 hover:border-[#111111] hover:text-[#111111]'
                }`}>
                {cat}
              </button>
            ))}
          </div>

          {/* Search + Sort */}
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text" value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Pesquisar..."
                className="w-full pl-10 pr-9 py-2.5 border border-gray-200 bg-white rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#111111] transition-all"
              />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <select value={sort} onChange={e => setSort(e.target.value)}
              className="border border-gray-200 bg-white rounded-xl px-3 py-2.5 text-xs font-bold text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#111111] cursor-pointer">
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <span className="hidden sm:block text-xs text-gray-400 font-medium ml-auto whitespace-nowrap">
              {filtered.length} resultado{filtered.length !== 1 ? 's' : ''}
            </span>
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {[...Array(10)].map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-2xl bg-white border border-gray-100 flex items-center justify-center mb-4">
              <Search className="w-7 h-7 text-gray-300" />
            </div>
            <h3 className="font-black text-[#111111] text-lg mb-1">Sem resultados</h3>
            <p className="text-gray-400 text-sm mb-5">Nenhum produto encontrado para &quot;{search || category}&quot;</p>
            <button onClick={() => { setSearch(''); setCategory('Todos') }}
              className="bg-[#111111] text-white px-6 py-2.5 rounded-full font-bold text-sm hover:bg-[#FF6B35] transition-colors">
              Ver todos os produtos
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filtered.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </div>
  )
}

// Suspense obrigatório para useSearchParams() durante SSR
export default function ProductsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#F8F8F6]">
        <div className="bg-[#111111] py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-bold text-[#FF6B35] uppercase tracking-widest mb-2">Catálogo</p>
            <h1 className="text-3xl sm:text-4xl font-black text-white">Todos os Produtos</h1>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {[...Array(10)].map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        </div>
      </div>
    }>
      <ProductsContent />
    </Suspense>
  )
}
