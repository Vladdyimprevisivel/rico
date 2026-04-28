'use client'
import { useState } from 'react'
import Button from '@/components/ui/Button'
import OrderModal from '@/components/store/OrderModal'
import { ShoppingBag } from 'lucide-react'

interface Props {
  product: { id: number; name: string }
}

export default function ProductActions({ product }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button size="lg" onClick={() => setOpen(true)} className="gap-2">
        <ShoppingBag className="w-5 h-5" /> Fazer Pedido
      </Button>
      {open && <OrderModal product={product} onClose={() => setOpen(false)} />}
    </>
  )
}
