'use client'
import { useEffect } from 'react'
import { useCustomer } from '@/contexts/CustomerContext'
import { initPixel, pixelViewContent } from '@/lib/pixel'

interface Props {
  pixelId: string
  productId: number
  productName: string
  price: number
  salePrice?: number | null
  category?: string
}

export default function MetaPixelTracker({
  pixelId, productId, productName, price, salePrice, category
}: Props) {
  const { customer } = useCustomer()

  useEffect(() => {
    // Advanced Matching: usa email/tel do cliente se estiver logado
    const am = customer
      ? { em: customer.email, ph: customer.phone }
      : undefined

    initPixel(pixelId, am)

    pixelViewContent({ id: productId, name: productName, price, salePrice, category })
  }, [pixelId, productId, productName, price, salePrice, category, customer])

  return null
}
