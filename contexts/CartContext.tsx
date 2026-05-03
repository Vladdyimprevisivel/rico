'use client'
import { createContext, useContext, useEffect, useReducer, useCallback } from 'react'

export interface CartItem {
  id: number
  name: string
  slug: string
  price: number
  salePrice?: number | null
  mainImage: string
  category: string
  qty: number
  selectedColor?: string   // optional — only when product has variants
  freeShipping?: boolean   // optional — produto com frete incluído
}

// Unique key per line item: same product but different colour = different line
function itemKey(item: Pick<CartItem, 'id' | 'selectedColor'>) {
  return `${item.id}::${item.selectedColor || ''}`
}

interface CartState { items: CartItem[]; open: boolean }

type CartAction =
  | { type: 'ADD';        item: Omit<CartItem, 'qty'>; qty?: number }
  | { type: 'REMOVE';     key: string }
  | { type: 'UPDATE_QTY'; key: string; qty: number }
  | { type: 'CLEAR' }
  | { type: 'SET_OPEN';   open: boolean }
  | { type: 'LOAD';       items: CartItem[] }

function reducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'LOAD':
      return { ...state, items: action.items }

    case 'ADD': {
      const key      = itemKey(action.item)
      const existing = state.items.find(i => itemKey(i) === key)
      if (existing) {
        return {
          ...state,
          items: state.items.map(i =>
            itemKey(i) === key ? { ...i, qty: i.qty + (action.qty ?? 1) } : i
          ),
          open: true,
        }
      }
      return {
        ...state,
        items: [...state.items, { ...action.item, qty: action.qty ?? 1 }],
        open: true,
      }
    }

    case 'REMOVE':
      return { ...state, items: state.items.filter(i => itemKey(i) !== action.key) }

    case 'UPDATE_QTY':
      if (action.qty < 1) return { ...state, items: state.items.filter(i => itemKey(i) !== action.key) }
      return {
        ...state,
        items: state.items.map(i => itemKey(i) === action.key ? { ...i, qty: action.qty } : i),
      }

    case 'CLEAR':
      return { ...state, items: [] }

    case 'SET_OPEN':
      return { ...state, open: action.open }

    default:
      return state
  }
}

interface CartContextValue {
  items: CartItem[]
  open: boolean
  totalItems: number
  subtotal: number
  addItem:    (item: Omit<CartItem, 'qty'>, qty?: number) => void
  removeItem: (id: number, selectedColor?: string) => void
  updateQty:  (id: number, qty: number, selectedColor?: string) => void
  clearCart:  () => void
  setOpen:    (open: boolean) => void
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { items: [], open: false })

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('rico_cart')
      if (saved) dispatch({ type: 'LOAD', items: JSON.parse(saved) })
    } catch {}
  }, [])

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem('rico_cart', JSON.stringify(state.items))
  }, [state.items])

  const addItem = useCallback(
    (item: Omit<CartItem, 'qty'>, qty = 1) => dispatch({ type: 'ADD', item, qty }),
    []
  )
  const removeItem = useCallback(
    (id: number, selectedColor?: string) => dispatch({ type: 'REMOVE', key: itemKey({ id, selectedColor }) }),
    []
  )
  const updateQty = useCallback(
    (id: number, qty: number, selectedColor?: string) => dispatch({ type: 'UPDATE_QTY', key: itemKey({ id, selectedColor }), qty }),
    []
  )
  const clearCart = useCallback(() => dispatch({ type: 'CLEAR' }), [])
  const setOpen   = useCallback((open: boolean) => dispatch({ type: 'SET_OPEN', open }), [])

  const totalItems = state.items.reduce((s, i) => s + i.qty, 0)
  const subtotal   = state.items.reduce((s, i) => s + (i.salePrice ?? i.price) * i.qty, 0)

  return (
    <CartContext.Provider value={{ items: state.items, open: state.open, totalItems, subtotal, addItem, removeItem, updateQty, clearCart, setOpen }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be inside CartProvider')
  return ctx
}
