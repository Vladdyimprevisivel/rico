'use client'
import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ChevronRight, Minus, Plus, Trash2, ShoppingBag, ArrowLeft, Check, MessageCircle, CreditCard, Truck } from 'lucide-react'
import { useCart } from '@/contexts/CartContext'
import { useToast } from '@/components/ui/Toast'
import { WA_MSG } from '@/lib/constants'
import { formatKz } from '@/lib/format'
import { ensurePixelLoaded, updatePixelMatching, pixelInitiateCheckout } from '@/lib/pixel'

const SHIPPING = 2500

export default function CartPage() {
  const { items, removeItem, updateQty, subtotal, totalItems, clearCart } = useCart()
  const { toast } = useToast()

  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '', notes: '' })
  const [payMethod, setPayMethod] = useState<'cod' | 'transfer' | 'multicaixa'>('cod')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  // Garante que fbq está carregado nesta página (hard-navigation / refresh)
  // e dispara InitiateCheckout quando o utilizador chega ao carrinho com itens
  useEffect(() => {
    ensurePixelLoaded()
  }, [])

  // Frete grátis se TODOS os itens têm freeShipping, ou se subtotal >= 50 000 Kz
  const allFreeShipping = items.length > 0 && items.every(i => i.freeShipping)
  const shippingFee = allFreeShipping || subtotal >= 50000 ? 0 : SHIPPING
  const total = subtotal + shippingFee

  const contentIds = items.map(i => String(i.id))

  const handleOrder = async (e: React.FormEvent) => {
    e.preventDefault()
    if (items.length === 0) return
    setLoading(true)

    // Meta Pixel: Advanced Matching + InitiateCheckout
    updatePixelMatching(form.email, form.phone)
    pixelInitiateCheckout({ value: total, numItems: totalItems, contentIds })

    const cartSummary = items.map(i =>
      `• ${i.name}${i.selectedColor ? ` (${i.selectedColor})` : ''} × ${i.qty} = ${formatKz((i.salePrice ?? i.price) * i.qty)} Kz`
    ).join('\n')

    const payLabels = { cod: 'Dinheiro na Entrega', transfer: 'Transferência Bancária', multicaixa: 'Multicaixa / TPA' }

    const message = [
      `📦 PEDIDO VIA CARRINHO`,
      ``,
      `PRODUTOS:`,
      cartSummary,
      ``,
      `Subtotal: ${formatKz(subtotal)} Kz`,
      `Entrega: ${shippingFee === 0 ? 'Grátis' : formatKz(shippingFee) + ' Kz'}`,
      `TOTAL: ${formatKz(total)} Kz`,
      ``,
      `PAGAMENTO: ${payLabels[payMethod]}`,
      `MORADA: ${form.address}`,
      form.notes ? `NOTAS: ${form.notes}` : '',
    ].filter(Boolean).join('\n')

    // Pixel data guardado no lead — Purchase dispara manualmente quando entregue
    const orderId = `RICO-${Date.now()}`
    const storedPixelId = typeof window !== 'undefined'
      ? (window.__ricoPixelId || sessionStorage.getItem('rico_pixel_id'))
      : null
    const pixelData = storedPixelId
      ? JSON.stringify({ pixelId: storedPixelId, orderId, value: total, numItems: totalItems, contentIds })
      : null

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          type: 'order',
          message,
          status: 'new',
          ...(pixelData ? { pixelData } : {}),
        }),
      })

      if (res.ok) {
        setDone(true)
        clearCart()
        toast('Pedido enviado com sucesso! Em breve entraremos em contacto.', 'success')
      } else {
        toast('Erro ao enviar pedido. Tente novamente.', 'error')
      }
    } catch {
      toast('Erro de conexão. Tente novamente.', 'error')
    }
    setLoading(false)
  }

  // ── Success screen ──────────────────────────────────────────
  if (done) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-24 h-24 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
            <Check className="w-12 h-12 text-green-500" />
          </div>
          <h1 className="text-3xl font-black text-[#111111] mb-3">Pedido Enviado!</h1>
          <p className="text-gray-500 mb-8 leading-relaxed">
            Recebemos o seu pedido com sucesso. A nossa equipa vai entrar em contacto em breve para confirmar a entrega.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/products"
              className="inline-flex items-center justify-center gap-2 bg-[#111111] text-white px-8 py-4 rounded-full font-black text-sm hover:bg-[#FF6B35] transition-colors">
              Continuar a Comprar
            </Link>
            <Link href="/"
              className="inline-flex items-center justify-center gap-2 border-2 border-gray-200 text-[#111111] px-8 py-4 rounded-full font-bold text-sm hover:border-[#111111] transition-colors">
              Voltar à Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // ── Empty cart ───────────────────────────────────────────────
  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <div className="w-20 h-20 rounded-full bg-[#F5F0E8] flex items-center justify-center mx-auto mb-5">
            <ShoppingBag className="w-9 h-9 text-[#C9A96E]" />
          </div>
          <h1 className="text-2xl font-black text-[#111111] mb-2">O seu carrinho está vazio</h1>
          <p className="text-gray-400 text-sm mb-7">Explore os nossos produtos e adicione ao carrinho</p>
          <Link href="/products"
            className="inline-flex items-center gap-2 bg-[#111111] text-white px-8 py-4 rounded-full font-black text-sm hover:bg-[#FF6B35] transition-colors">
            <ArrowLeft className="w-4 h-4" /> Explorar Loja
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-[#F8F8F6] min-h-screen pb-16">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <nav className="flex items-center gap-1.5 text-xs text-gray-400">
            <Link href="/" className="hover:text-[#111111] transition-colors">Início</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-[#111111] font-semibold">Carrinho ({totalItems} {totalItems === 1 ? 'item' : 'itens'})</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <h1 className="text-3xl font-black text-[#111111] mb-8">O Meu Carrinho</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Left — items + form */}
          <div className="lg:col-span-2 space-y-6">

            {/* Cart items */}
            <div className="bg-white rounded-3xl overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-50">
                <h2 className="font-black text-[#111111]">Produtos Seleccionados</h2>
              </div>
              <div className="divide-y divide-gray-50">
                {items.map(item => (
                  <div key={item.id} className="flex gap-4 p-5">
                    <Link href={`/products/${item.slug}`} className="relative w-24 h-24 rounded-2xl overflow-hidden bg-[#F5F0E8] shrink-0">
                      <Image src={item.mainImage} alt={item.name} fill className="object-cover" />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold text-[#C9A96E] uppercase tracking-wider mb-0.5">{item.category}</p>
                      <Link href={`/products/${item.slug}`}>
                        <p className="font-bold text-[#111111] text-sm leading-snug mb-1 hover:text-[#FF6B35] transition-colors">{item.name}</p>
                      </Link>
                      {item.selectedColor && (
                        <p className="text-xs text-gray-400 mb-2">Cor: <span className="font-bold text-[#111111]">{item.selectedColor}</span></p>
                      )}
                      <div className="flex items-center justify-between gap-4 flex-wrap">
                        <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                          <button onClick={() => updateQty(item.id, item.qty - 1, item.selectedColor)}
                            className="w-9 h-9 flex items-center justify-center hover:bg-gray-100 transition-colors">
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-10 text-center font-black text-[#111111] text-sm">{item.qty}</span>
                          <button onClick={() => updateQty(item.id, item.qty + 1, item.selectedColor)}
                            className="w-9 h-9 flex items-center justify-center hover:bg-gray-100 transition-colors">
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-black text-[#111111]">
                            {formatKz((item.salePrice ?? item.price) * item.qty)} Kz
                          </span>
                          {item.qty > 1 && (
                            <span className="text-xs text-gray-400">{formatKz(item.salePrice ?? item.price)} × {item.qty}</span>
                          )}
                          <button onClick={() => removeItem(item.id, item.selectedColor)}
                            className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Checkout form */}
            <form onSubmit={handleOrder} id="checkout-form">
              <div className="bg-white rounded-3xl p-6 space-y-5">
                <h2 className="font-black text-[#111111] text-lg">Dados de Entrega</h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Nome Completo *</label>
                    <input required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                      placeholder="João Silva"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#111111]" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Telefone *</label>
                    <input required value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                      placeholder="+244 9XX XXX XXX"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#111111]" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Email *</label>
                  <input required type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                    placeholder="joao@exemplo.com"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#111111]" />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Morada de Entrega *</label>
                  <input required value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))}
                    placeholder="Luanda, Bairro, Rua..."
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#111111]" />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Notas (opcional)</label>
                  <textarea rows={2} value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
                    placeholder="Instruções especiais para a entrega..."
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#111111] resize-none" />
                </div>
              </div>

              {/* Payment method */}
              <div className="bg-white rounded-3xl p-6 mt-5 space-y-4">
                <h2 className="font-black text-[#111111] text-lg">Método de Pagamento</h2>
                <div className="space-y-3">
                  {([
                    { id: 'cod', icon: '💵', label: 'Dinheiro na Entrega', desc: 'Paga quando receber o produto' },
                    { id: 'multicaixa', icon: '🏧', label: 'Multicaixa / TPA', desc: 'Cartão débito ou crédito na entrega' },
                    { id: 'transfer', icon: '🏦', label: 'Transferência Bancária', desc: 'IBAN enviado após confirmação' },
                  ] as const).map(m => (
                    <label key={m.id}
                      className={`flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all duration-200 ${
                        payMethod === m.id ? 'border-[#111111] bg-[#F5F0E8]' : 'border-gray-100 hover:border-gray-200'
                      }`}>
                      <input type="radio" name="payment" value={m.id} checked={payMethod === m.id}
                        onChange={() => setPayMethod(m.id)} className="sr-only" />
                      <span className="text-2xl">{m.icon}</span>
                      <div className="flex-1">
                        <p className="font-black text-[#111111] text-sm">{m.label}</p>
                        <p className="text-xs text-gray-400">{m.desc}</p>
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        payMethod === m.id ? 'border-[#111111] bg-[#111111]' : 'border-gray-300'
                      }`}>
                        {payMethod === m.id && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </form>
          </div>

          {/* Right — order summary */}
          <div className="space-y-5">
            <div className="bg-white rounded-3xl p-6 sticky top-28">
              <h2 className="font-black text-[#111111] text-lg mb-5">Resumo do Pedido</h2>

              <div className="space-y-3 mb-5">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Subtotal ({totalItems} itens)</span>
                  <span className="font-bold text-[#111111]">{formatKz(subtotal)} Kz</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5" /> Entrega
                  </span>
                  {shippingFee === 0
                    ? <span className="font-bold text-green-600">Grátis</span>
                    : <span className="font-bold text-[#111111]">{formatKz(shippingFee)} Kz</span>
                  }
                </div>
              </div>

              <div className="border-t border-gray-100 pt-4 mb-6">
                <div className="flex justify-between items-center">
                  <span className="font-black text-[#111111]">Total</span>
                  <span className="font-black text-[#111111] text-2xl">{formatKz(total)} Kz</span>
                </div>
              </div>

              {allFreeShipping ? (
                <div className="bg-green-50 rounded-2xl px-4 py-3 text-xs text-green-700 mb-4 flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 shrink-0" />
                  <span>Entrega <strong>grátis</strong> incluída neste produto</span>
                </div>
              ) : subtotal < 50000 && (
                <div className="bg-amber-50 rounded-2xl px-4 py-3 text-xs text-amber-700 mb-4">
                  Falta <strong>{formatKz(50000 - subtotal)} Kz</strong> para entrega grátis
                </div>
              )}

              <button
                type="submit"
                form="checkout-form"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-[#111111] text-white py-4 rounded-2xl font-black text-sm hover:bg-[#FF6B35] transition-colors duration-300 disabled:opacity-60">
                {loading
                  ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> A enviar...</>
                  : <><Check className="w-4 h-4" /> Confirmar Pedido</>
                }
              </button>

              {/* WhatsApp fallback */}
              <button
                type="button"
                onClick={() => {
                  const url = WA_MSG(`Olá! Quero fazer um pedido:\n\n${items.map(i => `• ${i.name} × ${i.qty} = ${formatKz((i.salePrice ?? i.price) * i.qty)} Kz`).join('\n')}\n\nTOTAL: ${formatKz(total)} Kz`)
                  window.open(url, '_blank')
                }}
                className="w-full flex items-center justify-center gap-2 mt-2 py-3.5 rounded-2xl border-2 border-gray-200 text-sm font-bold text-[#111111] hover:border-[#25D366] hover:text-[#25D366] transition-colors">
                <MessageCircle className="w-4 h-4" /> Pedir via WhatsApp
              </button>

              <p className="text-[10px] text-gray-400 text-center mt-4 flex items-center justify-center gap-1">
                <CreditCard className="w-3 h-3" /> Pagamento 100% seguro
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
