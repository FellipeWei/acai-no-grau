import { createContext, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react'

export type CartItem = {
  /** Chave única: o mesmo combo ou a mesma montagem somam quantidade. */
  key: string
  kind: 'combo' | 'custom'
  name: string
  /** Linhas de detalhe (tamanho, base, complementos…) usadas no carrinho e no WhatsApp. */
  details: string[]
  unitPrice: number
  qty: number
  /** Ingredientes para a miniatura 3D. */
  visuals?: string[]
  base?: string
  vessel?: string
}

type State = { items: CartItem[] }
type Action =
  | { type: 'add'; item: Omit<CartItem, 'qty'>; qty?: number }
  | { type: 'qty'; key: string; qty: number }
  | { type: 'remove'; key: string }
  | { type: 'clear' }

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'add': {
      const qty = action.qty ?? 1
      const found = state.items.find((i) => i.key === action.item.key)
      if (found)
        return { items: state.items.map((i) => (i.key === found.key ? { ...i, qty: Math.min(99, i.qty + qty) } : i)) }
      return { items: [...state.items, { ...action.item, qty }] }
    }
    case 'qty':
      if (action.qty <= 0) return { items: state.items.filter((i) => i.key !== action.key) }
      return { items: state.items.map((i) => (i.key === action.key ? { ...i, qty: Math.min(99, action.qty) } : i)) }
    case 'remove':
      return { items: state.items.filter((i) => i.key !== action.key) }
    case 'clear':
      return { items: [] }
  }
}

const STORAGE_KEY = 'acai-no-grau:cart:v1'

function load(): State {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as State
      if (Array.isArray(parsed.items)) return parsed
    }
  } catch {
    /* carrinho vazio */
  }
  return { items: [] }
}

/** Taxa de entrega: deixe 0 até a loja definir (ou troque por cálculo por bairro). */
export const DELIVERY_FEE = 0

type CartCtx = {
  items: CartItem[]
  count: number
  subtotal: number
  delivery: number
  total: number
  open: boolean
  setOpen: (v: boolean) => void
  add: (item: Omit<CartItem, 'qty'>, qty?: number) => void
  setQty: (key: string, qty: number) => void
  remove: (key: string) => void
  clear: () => void
  /** Último item adicionado (para o aviso "adicionado"). */
  lastAdded: { name: string; at: number } | null
}

const Ctx = createContext<CartCtx | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load)
  const [open, setOpen] = useState(false)
  const [lastAdded, setLastAdded] = useState<CartCtx['lastAdded']>(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      /* modo privado: segue sem salvar */
    }
  }, [state])

  const value = useMemo<CartCtx>(() => {
    const subtotal = state.items.reduce((s, i) => s + i.unitPrice * i.qty, 0)
    const count = state.items.reduce((s, i) => s + i.qty, 0)
    const delivery = state.items.length ? DELIVERY_FEE : 0
    return {
      items: state.items,
      count,
      subtotal,
      delivery,
      total: subtotal + delivery,
      open,
      setOpen,
      add: (item, qty) => {
        dispatch({ type: 'add', item, qty })
        setLastAdded({ name: item.name, at: Date.now() })
      },
      setQty: (key, qty) => dispatch({ type: 'qty', key, qty }),
      remove: (key) => dispatch({ type: 'remove', key }),
      clear: () => dispatch({ type: 'clear' }),
      lastAdded,
    }
  }, [state, open, lastAdded])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useCart fora do CartProvider')
  return c
}
