/**
 * Rico Store — Meta Pixel helper
 *
 * Estratégia: o pixelId é carregado na página do produto e guardado em
 * sessionStorage para que os eventos AddToCart / InitiateCheckout / Purchase
 * possam ser disparados nas páginas seguintes sem passar o ID manualmente.
 */

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void
    _fbq?: unknown
    __ricoPixelId?: string
  }
}

const SESSION_KEY = 'rico_pixel_id'

// ── Bootstrap ─────────────────────────────────────────────────────────────────

export function initPixel(pixelId: string, advancedMatching?: { em?: string; ph?: string }) {
  if (typeof window === 'undefined') return
  if (window.__ricoPixelId === pixelId) return // já inicializado

  // Guarda em sessão para outras páginas usarem
  sessionStorage.setItem(SESSION_KEY, pixelId)
  window.__ricoPixelId = pixelId

  if (!window.fbq) {
    /* eslint-disable */
    ;(function (f: Window, b: Document, e: string, v: string) {
      const n: any = (f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments)
      })
      if (!f._fbq) f._fbq = n
      n.push = n; n.loaded = true; n.version = '2.0'; n.queue = []
      const t = b.createElement(e) as HTMLScriptElement
      t.async = true; t.src = v
      b.head?.appendChild(t)
    })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js')
    /* eslint-enable */
  }

  // Advanced Matching: passa email/tel se disponíveis (Meta hasha automaticamente)
  const am: Record<string, string> = {}
  if (advancedMatching?.em) am.em = advancedMatching.em
  if (advancedMatching?.ph) am.ph = advancedMatching.ph.replace(/\D/g, '') // só dígitos

  window.fbq?.('init', pixelId, Object.keys(am).length ? am : undefined)
  window.fbq?.('track', 'PageView')
}

// ── Get active pixelId ─────────────────────────────────────────────────────────

function getPixelId(): string | null {
  if (typeof window === 'undefined') return null
  return window.__ricoPixelId || sessionStorage.getItem(SESSION_KEY)
}

/**
 * Re-inicializa o pixel a partir do sessionStorage.
 * Chamar nas páginas que não têm MetaPixelTracker (ex: carrinho, checkout)
 * para garantir que window.fbq está carregado mesmo em hard-navigation.
 */
export function ensurePixelLoaded() {
  if (typeof window === 'undefined') return
  const stored = sessionStorage.getItem(SESSION_KEY)
  if (stored && !window.__ricoPixelId) {
    initPixel(stored)
  }
}

/**
 * Actualiza o Advanced Matching do pixel com os dados do formulário.
 * Meta faz o hash automaticamente (SHA-256) — nunca enviamos dados em claro.
 * Chamar antes de disparar InitiateCheckout / Purchase.
 */
export function updatePixelMatching(em?: string, ph?: string) {
  const pixelId = getPixelId()
  if (!pixelId || typeof window === 'undefined') return
  const am: Record<string, string> = {}
  if (em?.trim()) am.em = em.trim().toLowerCase()
  if (ph?.trim()) am.ph = ph.trim().replace(/\D/g, '') // só dígitos
  if (!Object.keys(am).length) return
  // Re-init com novos dados de matching (Meta acumula, não substitui)
  window.fbq?.('init', pixelId, am)
}

// ── Standard events ────────────────────────────────────────────────────────────

export function pixelViewContent(product: {
  id: number; name: string; price: number; salePrice?: number | null; category?: string
}) {
  if (!getPixelId()) return
  window.fbq?.('track', 'ViewContent', {
    content_ids: [String(product.id)],
    content_name: product.name,
    content_category: product.category ?? '',
    content_type: 'product',
    value: product.salePrice ?? product.price,
    currency: 'AOA',
  })
}

export function pixelAddToCart(product: {
  id: number; name: string; price: number; salePrice?: number | null; qty?: number
}) {
  if (!getPixelId()) return
  window.fbq?.('track', 'AddToCart', {
    content_ids: [String(product.id)],
    content_name: product.name,
    content_type: 'product',
    value: (product.salePrice ?? product.price) * (product.qty ?? 1),
    currency: 'AOA',
  })
}

export function pixelInitiateCheckout(params: {
  value: number; numItems: number; contentIds: string[]
}) {
  if (!getPixelId()) return
  window.fbq?.('track', 'InitiateCheckout', {
    content_ids: params.contentIds,
    content_type: 'product',
    value: params.value,
    currency: 'AOA',
    num_items: params.numItems,
  })
}

export function pixelPurchase(params: {
  orderId: string; value: number; numItems: number; contentIds: string[]
}) {
  if (!getPixelId()) return
  window.fbq?.('track', 'Purchase', {
    content_ids: params.contentIds,
    content_type: 'product',
    value: params.value,
    currency: 'AOA',
    num_items: params.numItems,
    order_id: params.orderId,
  })
}
