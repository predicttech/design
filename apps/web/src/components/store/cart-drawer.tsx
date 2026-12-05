"use client"

import Link from "next/link"
import { Minus, Plus, Trash2 } from "lucide-react"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@workspace/ui/components/sheet"
import { Button } from "@workspace/ui/components/button"
import { Separator } from "@workspace/ui/components/separator"
import { GlassButton } from "@workspace/ui/components/liquid-glass/glass-button"
import { usePredictStore } from "./predict-store"

export function CartDrawer() {
  const {
    cart,
    cartSubtotal,
    isCartOpen,
    setCartOpen,
    updateQuantity,
    removeFromCart,
    region,
  } = usePredictStore()

  return (
    <Sheet open={isCartOpen} onOpenChange={setCartOpen}>
      <SheetContent
        side="right"
        className="w-full max-w-[520px] bg-[var(--pn-bg)] p-8 text-[var(--pn-text)] sm:max-w-[520px]"
      >
        <SheetHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <SheetTitle className="font-display-predict text-[28px] font-normal text-[var(--pn-text-strong)]">
            {cart.length === 0 ? "Your cart" : "Added to your cart"}
          </SheetTitle>
        </SheetHeader>

        {cart.length === 0 ? (
          <div className="mt-6 flex flex-col gap-6">
            <p className="text-[15px] text-[var(--pn-text-muted)]">
              Your cart is empty.
            </p>
            <GlassButton
              asChild
              material="tinted"
              size="lg"
              className="w-full rounded-full bg-[var(--pn-text-strong)] text-[12px] font-normal tracking-[1.08px] text-[var(--pn-bg)] uppercase"
              onClick={() => setCartOpen(false)}
            >
              <Link href="/shop">Shop products</Link>
            </GlassButton>
          </div>
        ) : (
          <div className="mt-6 flex flex-1 flex-col gap-6">
            <div className="flex max-h-[45vh] flex-col gap-5 overflow-y-auto pr-1">
              {cart.map(({ product, quantity }) => (
                <div
                  key={product.slug}
                  className="flex items-center gap-4"
                >
                  <div className="relative h-[120px] w-[96px] shrink-0 overflow-hidden rounded-[6px] bg-[var(--pn-surface)]">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="size-full object-cover"
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <p className="truncate text-[16px] font-medium text-[var(--pn-text-strong)]">
                      {product.name}
                    </p>
                    <p className="text-[13px] text-[var(--pn-text-muted)]">
                      Qty {quantity}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        onClick={() => updateQuantity(product.slug, quantity - 1)}
                        aria-label={`Decrease ${product.name} quantity`}
                      >
                        <Minus className="size-3.5" />
                      </Button>
                      <span className="w-5 text-center text-[13px]">
                        {quantity}
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        onClick={() => updateQuantity(product.slug, quantity + 1)}
                        aria-label={`Increase ${product.name} quantity`}
                      >
                        <Plus className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="ml-1 text-[var(--pn-text-muted)] hover:text-[var(--pn-text-strong)]"
                        onClick={() => removeFromCart(product.slug)}
                        aria-label={`Remove ${product.name}`}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-[16px] font-medium text-[var(--pn-text-strong)]">
                    {region.currency}
                    {product.price * quantity}
                  </p>
                </div>
              ))}
            </div>

            <Separator className="bg-[var(--pn-divider)]" />

            <div className="flex items-center justify-between text-[15px]">
              <span className="text-[var(--pn-text-strong)]">Subtotal</span>
              <span className="font-medium text-[var(--pn-text-strong)]">
                {region.currency}
                {cartSubtotal}
              </span>
            </div>

            <p className="text-[12px] text-[var(--pn-text-muted)]">
              Taxes and delivery calculated at checkout.
            </p>

            <div className="flex flex-col gap-3">
              <GlassButton
                asChild
                material="tinted"
                size="lg"
                className="w-full rounded-full bg-[var(--pn-text-strong)] text-[12px] font-normal tracking-[1.08px] text-[var(--pn-bg)] uppercase"
                onClick={() => setCartOpen(false)}
              >
                <Link href="/checkout">Checkout</Link>
              </GlassButton>
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="w-full border-[var(--pn-text-strong)] text-[12px] font-normal tracking-[1.08px] text-[var(--pn-text-strong)] uppercase"
                onClick={() => setCartOpen(false)}
              >
                Continue shopping
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
