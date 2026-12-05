"use client"

import React, { createContext, useContext, useMemo, useState } from "react"
import { PRODUCTS, REGIONS, type AudienceMode, type ProductItem, type RegionOption } from "@/src/lib/predict-data"

export type CartItem = {
  product: ProductItem
  quantity: number
}

export type OrderConfirmation = {
  orderNumber: string
  email: string
  items: CartItem[]
  subtotal: number
  shipping: number
  total: number
  region: RegionOption
}

type PredictStoreContextValue = {
  audience: AudienceMode
  setAudience: (mode: AudienceMode) => void
  region: RegionOption
  setRegionCode: (code: string) => void
  cart: CartItem[]
  cartCount: number
  cartSubtotal: number
  addToCart: (slug: string, qty?: number) => void
  updateQuantity: (slug: string, qty: number) => void
  removeFromCart: (slug: string) => void
  clearCart: () => void
  isCartOpen: boolean
  setCartOpen: (open: boolean) => void
  lastOrder: OrderConfirmation | null
  setLastOrder: (order: OrderConfirmation) => void
}

const PredictStoreContext = createContext<PredictStoreContextValue | null>(null)

export function PredictStoreProvider({ children }: { children: React.ReactNode }) {
  const [audience, setAudience] = useState<AudienceMode>("for-you")
  const [regionCode, setRegionCode] = useState<string>("US")
  const [cart, setCart] = useState<CartItem[]>([])
  const [isCartOpen, setCartOpen] = useState(false)
  const [lastOrder, setLastOrder] = useState<OrderConfirmation | null>(null)

  const region = useMemo(
    () => REGIONS.find((r) => r.code === regionCode) ?? REGIONS[0]!,
    [regionCode]
  )

  const addToCart = (slug: string, qty = 1) => {
    const product = PRODUCTS.find((p) => p.slug === slug || p.id === slug)
    if (!product) return
    setCart((prev) => {
      const existing = prev.find((i) => i.product.slug === product.slug)
      if (existing) {
        return prev.map((i) =>
          i.product.slug === product.slug ? { ...i, quantity: i.quantity + qty } : i
        )
      }
      return [...prev, { product, quantity: qty }]
    })
    setCartOpen(true)
  }

  const updateQuantity = (slug: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(slug)
      return
    }
    setCart((prev) =>
      prev.map((i) => (i.product.slug === slug ? { ...i, quantity: qty } : i))
    )
  }

  const removeFromCart = (slug: string) => {
    setCart((prev) => prev.filter((i) => i.product.slug !== slug))
  }

  const clearCart = () => setCart([])

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  )

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cart]
  )

  const value: PredictStoreContextValue = {
    audience,
    setAudience,
    region,
    setRegionCode,
    cart,
    cartCount,
    cartSubtotal,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    isCartOpen,
    setCartOpen,
    lastOrder,
    setLastOrder,
  }

  return (
    <PredictStoreContext.Provider value={value}>
      {children}
    </PredictStoreContext.Provider>
  )
}

export function usePredictStore() {
  const ctx = useContext(PredictStoreContext)
  if (!ctx) {
    throw new Error("usePredictStore must be used inside PredictStoreProvider")
  }
  return ctx
}
