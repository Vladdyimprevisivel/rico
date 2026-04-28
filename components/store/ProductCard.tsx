import Link from 'next/link'
import Image from 'next/image'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'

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
  const discount = product.salePrice
    ? Math.round((1 - product.salePrice / product.price) * 100)
    : null

  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden transition-all duration-200 group-hover:-translate-y-1 group-hover:shadow-xl">
        <div className="relative aspect-square bg-gray-50">
          <Image
            src={product.mainImage}
            alt={product.name}
            fill
            className="object-cover"
            onError={() => {}}
          />
          {discount && (
            <span className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
              -{discount}%
            </span>
          )}
        </div>
        <div className="p-4">
          <Badge value={product.category} />
          <h3 className="mt-2 font-semibold text-gray-900 text-sm leading-snug line-clamp-2">{product.name}</h3>
          <div className="mt-2 flex items-center gap-2">
            {product.salePrice ? (
              <>
                <span className="text-[#FF6B35] font-bold">{product.salePrice.toLocaleString('pt-AO')} Kz</span>
                <span className="text-gray-400 text-xs line-through">{product.price.toLocaleString('pt-AO')} Kz</span>
              </>
            ) : (
              <span className="text-gray-900 font-bold">{product.price.toLocaleString('pt-AO')} Kz</span>
            )}
          </div>
          <div className="mt-3">
            <Button variant="outline" size="sm" className="w-full">Ver Produto</Button>
          </div>
        </div>
      </div>
    </Link>
  )
}
