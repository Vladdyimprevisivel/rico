import Header from '@/components/store/Header'
import Footer from '@/components/store/Footer'
import CartDrawer from '@/components/store/CartDrawer'
import { CartProvider } from '@/contexts/CartContext'
import { CustomerProvider } from '@/contexts/CustomerContext'

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <CustomerProvider>
      <CartProvider>
        <Header />
        <CartDrawer />
        <main className="pt-24">{children}</main>
        <Footer />
      </CartProvider>
    </CustomerProvider>
  )
}
