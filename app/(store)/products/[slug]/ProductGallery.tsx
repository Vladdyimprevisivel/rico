'use client'
import { useState } from 'react'
import Image from 'next/image'
import { ZoomIn, ChevronLeft, ChevronRight, ShoppingBag } from 'lucide-react'

interface Props {
  images: string[]
  name: string
  discount: number | null
}

export default function ProductGallery({ images, name, discount }: Props) {
  const [active, setActive] = useState(0)
  const [zoomed, setZoomed] = useState(false)
  const [brokenSrcs, setBrokenSrcs] = useState<Set<string>>(new Set())

  const markBroken = (src: string) => setBrokenSrcs(prev => new Set(prev).add(src))
  const validImages = images.filter(s => !brokenSrcs.has(s))

  const prev = () => setActive(i => (i === 0 ? validImages.length - 1 : i - 1))
  const next = () => setActive(i => (i === validImages.length - 1 ? 0 : i + 1))

  // Corrige o índice activo se a imagem activa foi marcada como inválida
  const safeActive = Math.min(active, Math.max(validImages.length - 1, 0))

  if (!validImages.length) {
    return (
      <div className="aspect-square bg-[#F0EDEA] rounded-3xl flex items-center justify-center flex-col gap-3">
        <ShoppingBag className="w-12 h-12 text-[#C9A96E] opacity-30" />
        <p className="text-gray-400 text-sm font-medium">Sem imagem</p>
      </div>
    )
  }

  return (
    <>
      <div className="flex flex-col gap-4">
        {/* Main image */}
        <div className="relative aspect-square bg-[#F5F0E8] rounded-3xl overflow-hidden group">
          <Image
            src={validImages[safeActive]}
            alt={name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            priority
            onError={() => markBroken(validImages[safeActive])}
          />

          {discount && (
            <span className="absolute top-4 left-4 bg-[#FF6B35] text-white text-xs font-black px-3 py-1.5 rounded-full z-10">
              -{discount}%
            </span>
          )}

          {/* Zoom button */}
          <button
            onClick={() => setZoomed(true)}
            className="absolute top-4 right-4 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center shadow hover:bg-white transition-colors z-10 opacity-0 group-hover:opacity-100">
            <ZoomIn className="w-4 h-4 text-[#111111]" />
          </button>

          {/* Prev/Next arrows (only if multiple images) */}
          {validImages.length > 1 && (
            <>
              <button onClick={prev}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 rounded-full flex items-center justify-center shadow hover:bg-white transition-colors z-10 opacity-0 group-hover:opacity-100">
                <ChevronLeft className="w-4 h-4 text-[#111111]" />
              </button>
              <button onClick={next}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 rounded-full flex items-center justify-center shadow hover:bg-white transition-colors z-10 opacity-0 group-hover:opacity-100">
                <ChevronRight className="w-4 h-4 text-[#111111]" />
              </button>
            </>
          )}
        </div>

        {/* Thumbnails */}
        {validImages.length > 1 && (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {validImages.map((src, i) => (
              <button
                key={src}
                onClick={() => setActive(i)}
                className={`relative w-20 h-20 shrink-0 rounded-2xl overflow-hidden border-2 transition-all duration-200 ${
                  i === safeActive
                    ? 'border-[#111111] scale-95'
                    : 'border-transparent hover:border-gray-300'
                }`}>
                <Image src={src} alt={`${name} ${i + 1}`} fill className="object-cover"
                  onError={() => markBroken(src)} />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {zoomed && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setZoomed(false)}>
          <div className="relative w-full max-w-3xl aspect-square" onClick={e => e.stopPropagation()}>
            <Image src={validImages[safeActive]} alt={name} fill className="object-contain" />
            {validImages.length > 1 && (
              <>
                <button onClick={prev}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/40 transition-colors">
                  <ChevronLeft className="w-5 h-5 text-white" />
                </button>
                <button onClick={next}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/40 transition-colors">
                  <ChevronRight className="w-5 h-5 text-white" />
                </button>
              </>
            )}
          </div>
          <button className="absolute top-5 right-5 text-white/70 hover:text-white text-3xl font-light" onClick={() => setZoomed(false)}>✕</button>
        </div>
      )}
    </>
  )
}
