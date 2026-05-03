'use client'
import { useEffect } from 'react'
import Link from 'next/link'
import { RefreshCw, Home } from 'lucide-react'

export default function StoreError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[RICO Store Error]', error)
  }, [error])

  return (
    <div className="min-h-screen bg-[#F8F8F6] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 rounded-full bg-[#F5F0E8] flex items-center justify-center mx-auto mb-6">
          <span className="text-4xl">😕</span>
        </div>
        <h1 className="text-2xl font-black text-[#111111] mb-2">Algo correu mal</h1>
        <p className="text-gray-400 text-sm mb-8">
          Ocorreu um erro inesperado. Tenta novamente ou volta à página inicial.
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={reset}
            className="flex items-center gap-2 bg-[#111111] text-white px-6 py-3 rounded-full font-bold text-sm hover:bg-[#FF6B35] transition-colors">
            <RefreshCw className="w-4 h-4" /> Tentar novamente
          </button>
          <Link
            href="/"
            className="flex items-center gap-2 border-2 border-gray-200 text-[#111111] px-6 py-3 rounded-full font-bold text-sm hover:border-[#111111] transition-colors">
            <Home className="w-4 h-4" /> Início
          </Link>
        </div>
      </div>
    </div>
  )
}
