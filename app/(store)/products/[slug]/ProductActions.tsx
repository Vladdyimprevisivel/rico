'use client'
import { useState } from 'react'
import { ShoppingBag, Heart, MessageCircle, Minus, Plus, Check } from 'lucide-react'
import { useCart } from '@/contexts/CartContext'
import { WA_MSG } from '@/lib/constants'
import { formatKz } from '@/lib/format'
import { pixelAddToCart } from '@/lib/pixel'

interface Variant {
  color: string
  hex: string
  stock: number
}

interface Props {
  product: {
    id: number
    name: string
    slug: string
    price: number
    salePrice?: number | null
    mainImage: string
    category: string
    freeShipping?: boolean
    variants?: Variant[]
  }
}

export default function ProductActions({ product }: Props) {
  const variants = (product.variants || []).filter(v => v.color)
  const hasVariants = variants.length > 0

  const [qty, setQty]           = useState(1)
  const [wishlist, setWishlist] = useState(false)
  const [added, setAdded]       = useState(false)
  const [selectedColor, setSelectedColor] = useState<Variant | null>(
    hasVariants ? variants[0] : null
  )
  const { addItem } = useCart()

  const activePrice = product.salePrice ?? product.price

  // Stock logic
  const currentStock = hasVariants
    ? (selectedColor?.stock ?? 0)
    : null // null means no variant system — always in stock

  const outOfStock = hasVariants && currentStock === 0

  const handleAddToCart = () => {
    if (outOfStock) return
    addItem({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      salePrice: product.salePrice,
      mainImage: product.mainImage,
      category: product.category,
      freeShipping: product.freeShipping,
      selectedColor: selectedColor?.color,
    }, qty)
    // Meta Pixel: AddToCart
    pixelAddToCart({ id: product.id, name: product.name, price: product.price, salePrice: product.salePrice, qty })
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  const handleWhatsApp = () => {
    const colorInfo = selectedColor ? ` | Cor: *${selectedColor.color}*` : ''
    const url = WA_MSG(
      `Olá! Tenho interesse no produto: *${product.name}*${colorInfo}\nPreço: ${formatKz(activePrice)} Kz\nQuantidade: ${qty}\n\nPode dar-me mais informações?`
    )
    window.open(url, '_blank')
  }

  return (
    <>
      {/* ── Colour selector ── */}
      {hasVariants && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-black text-[#111111]">
              Cor: <span className="text-[#FF6B35]">{selectedColor?.color}</span>
            </span>
            {selectedColor && (
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                currentStock === 0
                  ? 'bg-red-50 text-red-500'
                  : currentStock! < 5
                  ? 'bg-amber-50 text-amber-600'
                  : 'bg-green-50 text-green-600'
              }`}>
                {currentStock === 0
                  ? 'Esgotado'
                  : currentStock! < 5
                  ? `Apenas ${currentStock} em stock`
                  : `${currentStock} em stock`
                }
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-2.5">
            {variants.map((v, i) => {
              const isSelected = selectedColor?.color === v.color
              const empty = v.stock === 0
              return (
                <button key={i} type="button"
                  onClick={() => { setSelectedColor(v); setQty(1) }}
                  title={`${v.color}${empty ? ' — Esgotado' : ` (${v.stock} un.)`}`}
                  className={`relative flex items-center gap-2 px-3 py-2 rounded-xl border-2 text-sm font-bold transition-all duration-200 ${
                    isSelected
                      ? 'border-[#111111] bg-[#111111] text-white shadow-lg'
                      : empty
                      ? 'border-gray-100 text-gray-300 cursor-not-allowed bg-gray-50'
                      : 'border-gray-200 text-[#111111] hover:border-[#111111]'
                  }`}>

                  {/* Color dot */}
                  <span
                    className={`w-4 h-4 rounded-full border shrink-0 ${
                      isSelected ? 'border-white/50' : 'border-gray-300'
                    }`}
                    style={{ background: v.hex }}
                  />
                  {v.color}

                  {/* Out-of-stock strikethrough */}
                  {empty && (
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="absolute w-full h-px bg-gray-300 rotate-[-12deg]" />
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          {outOfStock && (
            <p className="mt-3 text-xs text-red-500 font-bold bg-red-50 px-4 py-2.5 rounded-xl">
              Esta cor está esgotada. Seleccione outra cor ou contacte-nos via WhatsApp.
            </p>
          )}
        </div>
      )}

      {/* ── Without variants — stock badge ── */}
      {!hasVariants && (
        <div className="flex items-center gap-2 mb-5">
          <span className="text-sm text-green-600 font-bold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-green-500 inline-block animate-pulse" />
            Em Stock
          </span>
        </div>
      )}

      {/* ── Quantity + stock (with variants) ── */}
      <div className="flex items-center gap-5 mb-6">
        <div className="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden">
          <button
            onClick={() => setQty(q => Math.max(1, q - 1))}
            disabled={outOfStock}
            className="w-11 h-11 flex items-center justify-center text-[#111111] hover:bg-gray-100 transition-colors disabled:opacity-40">
            <Minus className="w-4 h-4" />
          </button>
          <span className="w-12 text-center font-black text-[#111111] text-base">{qty}</span>
          <button
            onClick={() => setQty(q => hasVariants ? Math.min(currentStock!, q + 1) : q + 1)}
            disabled={outOfStock || (hasVariants && qty >= currentStock!)}
            className="w-11 h-11 flex items-center justify-center text-[#111111] hover:bg-gray-100 transition-colors disabled:opacity-40">
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {hasVariants && !outOfStock && currentStock! > 0 && (
          <span className="text-xs text-gray-400">
            Máx. <strong className="text-[#111111]">{currentStock}</strong> por encomenda
          </span>
        )}
      </div>

      {/* ── CTA buttons ── */}
      <div className="flex gap-3 mb-4">
        <button
          onClick={handleAddToCart}
          disabled={outOfStock}
          className={`flex-1 flex items-center justify-center gap-2.5 py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all duration-300 ${
            outOfStock
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : added
              ? 'bg-green-500 text-white'
              : 'bg-[#111111] text-white hover:bg-[#FF6B35]'
          }`}>
          {added
            ? <><Check className="w-5 h-5" /> Adicionado!</>
            : outOfStock
            ? 'Esgotado'
            : <><ShoppingBag className="w-5 h-5" /> Adicionar ao Carrinho</>
          }
        </button>
        <button
          onClick={() => setWishlist(w => !w)}
          className={`w-14 flex items-center justify-center rounded-2xl border-2 transition-colors duration-300 ${
            wishlist
              ? 'border-red-400 text-red-500 bg-red-50'
              : 'border-gray-200 text-gray-400 hover:border-red-300 hover:text-red-400'
          }`}>
          <Heart className={`w-5 h-5 ${wishlist ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* ── WhatsApp ── */}
      <button
        onClick={handleWhatsApp}
        className="w-full flex items-center justify-center gap-2.5 py-4 rounded-2xl border-2 border-gray-200 text-[#111111] font-black text-sm uppercase tracking-widest hover:border-[#25D366] hover:text-[#25D366] hover:bg-[#25D366]/5 transition-all duration-300">
        <MessageCircle className="w-5 h-5" />
        {outOfStock ? 'Notificar Disponibilidade' : 'Pedir via WhatsApp'}
      </button>
    </>
  )
}
