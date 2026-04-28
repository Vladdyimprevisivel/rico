'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ShoppingCart, Menu, X } from 'lucide-react'
import { clsx } from 'clsx'

const links = [
  { href: '/', label: 'Home' },
  { href: '/products', label: 'Produtos' },
  { href: '/about', label: 'Sobre' },
  { href: '/contact', label: 'Contato' },
  { href: '/faq', label: 'FAQ' },
]

export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={clsx(
      'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
      scrolled ? 'bg-[#1A1A2E]/90 backdrop-blur-md shadow-lg' : 'bg-[#1A1A2E]'
    )}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="text-2xl font-black text-[#FF6B35] tracking-tight">RICO</Link>

          <nav className="hidden md:flex items-center gap-8">
            {links.map(l => (
              <Link key={l.href} href={l.href} className="text-gray-300 hover:text-white transition-colors text-sm font-medium">
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <button className="text-gray-300 hover:text-white transition-colors">
              <ShoppingCart className="w-5 h-5" />
            </button>
            <button className="md:hidden text-gray-300 hover:text-white" onClick={() => setOpen(!open)}>
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="md:hidden pb-4 border-t border-gray-700 mt-2 pt-4">
            {links.map(l => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)}
                className="block py-2 text-gray-300 hover:text-white text-sm font-medium">
                {l.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </header>
  )
}
