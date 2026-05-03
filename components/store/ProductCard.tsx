'use client'
import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ShoppingBag } from 'lucide-react'
import { formatKz } from '@/lib/format'

interface Product {
  id: number
  name: string
  slug: string
  category: string
  price: number
  salePrice?: number | null
  mainImage: string
}

export default function ProductCard({ product }: { product: Product }) {
  const [imgError, setImgError] = useState(false)

  const discount = product.salePrice
    ? Math.round((1 - product.salePrice / product.price) * 100)
    : null

  const href = product.slug ? `/products/${product.slug}` : '#'
  const hasImage = !!product.mainImage && !imgError

  return (
    <Link href={href} className="group block">
      <div className="bg-white rounded-3xl overflow-hidden border border-gray-100 hover:border-gray-200 hover:shadow-xl transition-all duration-300">
        {/* Image */}
        <div className="relative bg-[#F5F0E8] aspect-square overflow-hidden">
          {hasImage ? (
            <Image
              src={product.mainImage}
              alt={product.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-700"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <ShoppingBag className="w-10 h-10 text-[#C9A96E] opacity-30" />
            </div>
          )}
          {discount && (
            <span className="absolute top-3 left-3 bg-[#FF6B35] text-white text-xs font-bold px-3 py-1 rounded-full z-10">
              -{discount}%
            </span>
          )}
          {/* Hover overlay */}
          <div className="absolute inset-x-4 bottom-4 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0 z-10">
            <button className="w-full flex items-center justify-center gap-2 bg-[#111111] text-white text-xs font-bold py-2.5 rounded-full hover:bg-[#FF6B35] transition-colors duration-300">
              <ShoppingBag className="w-3.5 h-3.5" /> Adicionar
            </button>
          </div>
        </div>
        {/* Info */}
        <div className="p-4">
          <p className="text-[10px] font-bold text-[#FF6B35] uppercase tracking-widest mb-1">{product.category}</p>
          <h3 className="font-bold text-[#111111] text-sm leading-snug mb-2.5 line-clamp-2">{product.name}</h3>
          <div className="flex items-center gap-2">
            {product.salePrice ? (
              <>
                <span className="font-black text-[#111111] text-base">{formatKz(product.salePrice)} Kz</span>
                <span className="text-xs text-gray-400 line-through">{formatKz(product.price)} Kz</span>
              </>
            ) : (
              <span className="font-black text-[#111111] text-base">{formatKz(product.price)} Kz</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
