'use client'
import { useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { X, Minus, Plus, ShoppingBag, Trash2, ArrowRight } from 'lucide-react'
import { useCart } from '@/contexts/CartContext'
import { formatKz } from '@/lib/format'

export default function CartDrawer() {
  const { items, open, setOpen, removeItem, updateQty, subtotal, totalItems } = useCart()

  // lock body scroll when open
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  if (!open) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
        onClick={() => setOpen(false)}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-50 flex flex-col shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#111111]" />
            <h2 className="font-black text-[#111111] text-lg">Carrinho</h2>
            {totalItems > 0 && (
              <span className="w-6 h-6 rounded-full bg-[#111111] text-white text-xs font-black flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </div>
          <button onClick={() => setOpen(false)}
            className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center gap-4 py-16">
              <div className="w-20 h-20 rounded-full bg-[#F5F0E8] flex items-center justify-center">
                <ShoppingBag className="w-8 h-8 text-[#C9A96E]" />
              </div>
              <div>
                <p className="font-black text-[#111111] text-lg">O seu carrinho está vazio</p>
                <p className="text-gray-400 text-sm mt-1">Adicione produtos para continuar</p>
              </div>
              <button onClick={() => setOpen(false)} className="mt-2">
                <Link href="/products"
                  className="inline-flex items-center gap-2 bg-[#111111] text-white px-7 py-3 rounded-full font-bold text-sm hover:bg-[#FF6B35] transition-colors">
                  Explorar Loja <ArrowRight className="w-4 h-4" />
                </Link>
              </button>
            </div>
          ) : (
            items.map(item => (
              <div key={item.id} className="flex gap-4 py-3 border-b border-gray-50 last:border-0">
                {/* Image */}
                <Link href={`/products/${item.slug}`} onClick={() => setOpen(false)}
                  className="relative w-20 h-20 rounded-2xl overflow-hidden bg-[#F5F0E8] shrink-0">
                  <Image src={item.mainImage} alt={item.name} fill className="object-cover" />
                </Link>
                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-bold text-[#C9A96E] uppercase tracking-wider mb-0.5">{item.category}</p>
                  <Link href={`/products/${item.slug}`} onClick={() => setOpen(false)}>
                    <p className="font-bold text-[#111111] text-sm leading-snug line-clamp-2 hover:text-[#FF6B35] transition-colors">{item.name}</p>
                  </Link>
                  {item.selectedColor && (
                    <p className="text-[10px] text-gray-400 mt-0.5">Cor: <span className="font-bold text-[#111111]">{item.selectedColor}</span></p>
                  )}
                  <p className="font-black text-[#111111] text-sm mt-1">
                    {formatKz(item.salePrice ?? item.price)} Kz
                  </p>
                  {/* Qty controls */}
                  <div className="flex items-center gap-3 mt-2">
                    <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                      <button onClick={() => updateQty(item.id, item.qty - 1, item.selectedColor)}
                        className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-100 transition-colors">
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center text-sm font-black text-[#111111]">{item.qty}</span>
                      <button onClick={() => updateQty(item.id, item.qty + 1, item.selectedColor)}
                        className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-100 transition-colors">
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <button onClick={() => removeItem(item.id, item.selectedColor)}
                      className="w-8 h-8 flex items-center justify-center text-red-400 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                {/* Line total */}
                <div className="text-right shrink-0">
                  <p className="font-black text-[#111111] text-sm">
                    {formatKz((item.salePrice ?? item.price) * item.qty)} Kz
                  </p>
                  {item.qty > 1 && (
                    <p className="text-[10px] text-gray-400 mt-0.5">{item.qty}× {formatKz(item.salePrice ?? item.price)}</p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-gray-100 bg-white space-y-4">
            {/* Free shipping notice */}
            {subtotal < 50000 && (
              <div className="bg-amber-50 rounded-2xl px-4 py-3 text-xs text-amber-700">
                Falta <strong>{formatKz(50000 - subtotal)} Kz</strong> para entrega grátis em Luanda
              </div>
            )}
            {subtotal >= 50000 && (
              <div className="bg-green-50 rounded-2xl px-4 py-3 text-xs text-green-700 font-medium">
                ✅ Parabéns! Tem entrega grátis em Luanda
              </div>
            )}

            {/* Subtotal */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Subtotal ({totalItems} {totalItems === 1 ? 'item' : 'itens'})</span>
              <span className="font-black text-[#111111] text-lg">{formatKz(subtotal)} Kz</span>
            </div>

            {/* Actions */}
            <div className="space-y-2">
              <Link href="/cart" onClick={() => setOpen(false)}
                className="w-full flex items-center justify-center gap-2 bg-[#111111] text-white py-4 rounded-2xl font-black text-sm hover:bg-[#FF6B35] transition-colors duration-300">
                Finalizar Compra <ArrowRight className="w-4 h-4" />
              </Link>
              <button onClick={() => setOpen(false)}
                className="w-full py-3 rounded-2xl border-2 border-gray-200 text-[#111111] font-bold text-sm hover:border-[#111111] transition-colors">
                Continuar a Comprar
              </button>
            </div>
            <p className="text-[10px] text-gray-400 text-center">Pagamento seguro · Entrega express em Angola</p>
          </div>
        )}
      </div>
    </>
  )
}
