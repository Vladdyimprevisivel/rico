'use client'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { signOut, useSession } from 'next-auth/react'
import { LayoutDashboard, Package, Inbox, LogOut } from 'lucide-react'
import { clsx } from 'clsx'
import SessionProvider from './SessionProvider'

const navItems = [
  { href: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/admin/products', icon: Package, label: 'Produtos' },
  { href: '/admin/leads', icon: Inbox, label: 'Leads' },
]

const pageTitles: Record<string, string> = {
  '/admin': 'Dashboard',
  '/admin/products': 'Produtos',
  '/admin/leads': 'Leads e Pedidos',
  '/admin/products/new': 'Novo Produto',
}

function AdminLayoutInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { data: session } = useSession()

  if (pathname === '/admin/login') return <>{children}</>

  const title = pageTitles[pathname] ||
    (pathname.includes('/edit') ? 'Editar Produto' : pathname.includes('/leads/') ? 'Detalhe do Lead' : 'Admin')

  return (
    <div className="flex min-h-screen bg-[#F8F9FA]">
      <aside className="w-60 bg-[#1A1A2E] flex flex-col shrink-0">
        <div className="px-6 py-5 border-b border-gray-700">
          <span className="text-xl font-black text-[#FF6B35]">RICO</span>
          <span className="text-gray-400 text-xs ml-1">Admin</span>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map(({ href, icon: Icon, label }) => (
            <Link key={href} href={href}
              className={clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                pathname === href
                  ? 'bg-[#FF6B35] text-white'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              )}>
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t border-gray-700">
          <button onClick={() => signOut({ callbackUrl: '/admin/login' })}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:bg-white/5 hover:text-white transition-colors w-full">
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">{title}</h1>
          <span className="text-sm text-gray-500">Olá, {session?.user?.name || 'Admin'}</span>
        </header>
        <main className="flex-1 p-6">{children}</main>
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
