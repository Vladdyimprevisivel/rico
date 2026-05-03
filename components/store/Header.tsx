'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ShoppingBag, User, Menu, X, Search } from 'lucide-react'
import { clsx } from 'clsx'
import { useCart } from '@/contexts/CartContext'
import { useCustomer } from '@/contexts/CustomerContext'

const navLinks = [
  { href: '/',         label: 'Home' },
  { href: '/products', label: 'Produtos' },
  { href: '/about',    label: 'Sobre Nós' },
  { href: '/contact',  label: 'Contacto' },
  { href: '/blog',     label: 'Blog' },
  { href: '/faq',      label: 'FAQ' },
]

export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { totalItems, setOpen: openCart } = useCart()
  const { customer } = useCustomer()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={clsx(
      'fixed top-0 left-0 right-0 z-40 transition-all duration-300',
      scrolled ? 'bg-white/95 backdrop-blur-md shadow-sm' : 'bg-white'
    )}>
      {/* Top announcement bar */}
      <div className="bg-[#111111] text-white text-xs text-center py-2 px-4">
        <span className="opacity-80">Entrega Rápida em Luanda · </span>
        <span className="font-semibold">Compra Segura &amp; Garantida</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-1.5">
            <span className="text-2xl font-black text-[#111111] tracking-tight">RICO</span>
            <span className="text-[10px] text-[#FF6B35] font-black uppercase tracking-[0.2em] mt-1.5 border border-[#FF6B35] px-1.5 py-0.5 rounded-full">
              STORE
            </span>
          </Link>

          {/* Nav desktop */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map(l => (
              <Link key={l.href} href={l.href}
                className="px-4 py-2 text-sm font-semibold text-[#111111] hover:text-[#FF6B35] transition-colors">
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1">
            <button className="hidden sm:flex p-2.5 text-[#111111] hover:text-[#FF6B35] transition-colors">
              <Search className="w-5 h-5" />
            </button>
            <Link href="/conta" className="p-2.5 text-[#111111] hover:text-[#FF6B35] transition-colors relative group">
              {customer ? (
                <div className="w-7 h-7 rounded-full bg-[#111111] text-white flex items-center justify-center text-xs font-black">
                  {customer.name.charAt(0).toUpperCase()}
                </div>
              ) : (
                <User className="w-5 h-5" />
              )}
            </Link>

            {/* Cart button */}
            <button
              onClick={() => openCart(true)}
              className="relative p-2.5 text-[#111111] hover:text-[#FF6B35] transition-colors">
              <ShoppingBag className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute top-1 right-1 min-w-[18px] h-[18px] bg-[#FF6B35] text-white text-[10px] font-black rounded-full flex items-center justify-center px-1">
                  {totalItems > 99 ? '99+' : totalItems}
                </span>
              )}
            </button>

            <button
              className="md:hidden p-2.5 text-[#111111]"
              onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {mobileOpen && (
          <div className="md:hidden border-t border-gray-100 py-4 space-y-1">
            {navLinks.map(l => (
              <Link key={l.href} href={l.href} onClick={() => setMobileOpen(false)}
                className="block px-4 py-2.5 text-sm font-semibold text-[#111111] hover:text-[#FF6B35] transition-colors rounded-xl hover:bg-gray-50">
                {l.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </header>
  )
}
