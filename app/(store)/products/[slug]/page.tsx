export const dynamic = 'force-dynamic'

import { notFound } from 'next/navigation'
import Image from 'next/image'
import type { Metadata } from 'next'
import { prisma } from '@/lib/db'
import Badge from '@/components/ui/Badge'
import ProductCard from '@/components/store/ProductCard'
import ProductActions from './ProductActions'

interface Props { params: { slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await prisma.product.findUnique({ where: { slug: params.slug } })
  if (!product) return {}
  return {
    title: product.metaTitle || product.name,
    description: product.metaDesc || product.shortDesc,
  }
}

export default async function ProductPage({ params }: Props) {
  const product = await prisma.product.findUnique({ where: { slug: params.slug } })
  if (!product || !product.isActive) notFound()

  const related = await prisma.product.findMany({
    where: { category: product.category, isActive: true, id: { not: product.id } },
    take: 4,
  })

  const discount = product.salePrice ? Math.round((1 - product.salePrice / product.price) * 100) : null

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
            <div className="relative aspect-square bg-gray-50">
              <Image src={product.mainImage} alt={product.name} fill className="object-cover" />
              {discount && (
                <span className="absolute top-4 right-4 bg-red-500 text-white font-bold px-3 py-1 rounded-full">
                  -{discount}% OFF
                </span>
              )}
            </div>
            <div className="p-8 lg:p-12">
              <Badge value={product.category} />
              <h1 className="text-3xl font-black text-gray-900 mt-3 leading-tight">{product.name}</h1>
              <div className="flex gap-2 mt-3">
                {product.isBestSeller && (
                  <span className="text-xs bg-yellow-100 text-yellow-700 font-medium px-2.5 py-1 rounded-full">⭐ Mais Vendido</span>
                )}
                {product.isFeatured && (
                  <span className="text-xs bg-blue-100 text-blue-700 font-medium px-2.5 py-1 rounded-full">🔥 Em Destaque</span>
                )}
              </div>
              <div className="mt-5 flex items-end gap-3">
                {product.salePrice ? (
                  <>
                    <span className="text-3xl font-black text-[#FF6B35]">{product.salePrice.toLocaleString('pt-AO')} Kz</span>
                    <span className="text-lg text-gray-400 line-through pb-1">{product.price.toLocaleString('pt-AO')} Kz</span>
                  </>
                ) : (
                  <span className="text-3xl font-black text-gray-900">{product.price.toLocaleString('pt-AO')} Kz</span>
                )}
              </div>
              <p className="text-gray-600 mt-5 leading-relaxed">{product.fullDesc}</p>
              <div className="mt-8">
                <ProductActions product={{ id: product.id, name: product.name }} />
              </div>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-14">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Produtos Relacionados</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              {related.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
