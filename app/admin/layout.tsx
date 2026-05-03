'use client'
import { useState } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { signOut, useSession } from 'next-auth/react'
import { LayoutDashboard, Package, Inbox, LogOut, ChevronRight, Store, Menu, X, BookOpen, Users } from 'lucide-react'
import { clsx } from 'clsx'
import SessionProvider from './SessionProvider'

const navItems = [
  { href: '/admin',          icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/admin/products', icon: Package,         label: 'Produtos' },
  { href: '/admin/leads',    icon: Inbox,           label: 'Pedidos & Leads' },
  { href: '/admin/blog',     icon: BookOpen,        label: 'Blog' },
  { href: '/admin/users',    icon: Users,           label: 'Utilizadores' },
]

function AdminLayoutInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { data: session } = useSession()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  if (pathname === '/admin/login') return <>{children}</>

  const pageTitle = () => {
    if (pathname === '/admin') return 'Dashboard'
    if (pathname === '/admin/products') return 'Produtos'
    if (pathname === '/admin/products/new') return 'Novo Produto'
    if (pathname.includes('/edit')) return 'Editar Produto'
    if (pathname === '/admin/leads') return 'Pedidos & Leads'
    if (pathname.includes('/leads/')) return 'Detalhe do Lead'
    if (pathname === '/admin/blog') return 'Blog'
    if (pathname === '/admin/blog/new') return 'Novo Artigo'
    if (pathname.includes('/blog/') && pathname.includes('/edit')) return 'Editar Artigo'
    if (pathname === '/admin/users') return 'Utilizadores'
    return 'Admin'
  }

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="px-6 py-5 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="text-xl font-black text-white">RICO</span>
          <span className="text-[10px] text-[#FF6B35] font-black uppercase tracking-[0.15em] border border-[#FF6B35] px-1.5 py-0.5 rounded-full">
            ADMIN
          </span>
        </div>
        {session?.user?.name && (
          <p className="text-gray-500 text-xs mt-1 truncate">Olá, {session.user.name}</p>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest px-3 mb-2 mt-1">Menu</p>
        {navItems.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || (href !== '/admin' && pathname.startsWith(href))
          return (
            <Link key={href} href={href}
              onClick={() => setSidebarOpen(false)}
              className={clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200',
                active
                  ? 'bg-[#FF6B35] text-white shadow-lg shadow-[#FF6B35]/20'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              )}>
              <Icon className="w-4 h-4 shrink-0" />
              <span className="flex-1">{label}</span>
              {active && <ChevronRight className="w-3.5 h-3.5 opacity-70" />}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-white/10 space-y-1">
        <Link href="/" target="_blank"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-400 hover:bg-white/5 hover:text-white transition-colors">
          <Store className="w-4 h-4" />
          Ver Loja
        </Link>
        <button onClick={() => signOut({ callbackUrl: '/admin/login' })}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-400 hover:bg-white/5 hover:text-white transition-colors w-full">
          <LogOut className="w-4 h-4" />
          Terminar Sessão
        </button>
      </div>
    </>
  )

  return (
    <div className="flex min-h-screen bg-[#F5F0E8]">

      {/* ── Desktop Sidebar (fixed, hidden on mobile) ── */}
      <aside className="hidden lg:flex w-64 bg-[#111111] flex-col shrink-0 fixed h-full z-30">
        <SidebarContent />
      </aside>

      {/* ── Mobile Overlay ── */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Mobile Drawer ── */}
      <aside className={clsx(
        'fixed top-0 left-0 h-full w-72 bg-[#111111] flex flex-col z-50 transition-transform duration-300 ease-in-out lg:hidden',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        {/* Close button */}
        <button
          onClick={() => setSidebarOpen(false)}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors">
          <X className="w-5 h-5" />
        </button>
        <SidebarContent />
      </aside>

      {/* ── Main content ── */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">

        {/* Top bar */}
        <header className="bg-white border-b border-gray-100 px-4 sm:px-8 py-4 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            {/* Hamburger — mobile only */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-gray-500 hover:bg-gray-100 transition-colors">
              <Menu className="w-5 h-5" />
            </button>

            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Link href="/admin" className="hover:text-[#111111] transition-colors font-medium hidden sm:block">Admin</Link>
              {pathname !== '/admin' && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 hidden sm:block" />
                  <span className="font-black text-[#111111]">{pageTitle()}</span>
                </>
              )}
              {pathname === '/admin' && (
                <span className="font-black text-[#111111] sm:hidden">{pageTitle()}</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#FF6B35] flex items-center justify-center text-white text-xs font-black shrink-0">
              {(session?.user?.name || 'A').charAt(0).toUpperCase()}
            </div>
            <span className="text-sm font-semibold text-[#111111] hidden sm:block">{session?.user?.name || 'Admin'}</span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  )
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <AdminLayoutInner>{children}</AdminLayoutInner>
    </SessionProvider>
  )
}
