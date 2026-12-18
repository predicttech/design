"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { GlassButton } from "@workspace/ui/components/liquid-glass/glass-button"
import { GlassCard } from "@workspace/ui/components/liquid-glass/glass-card"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Separator } from "@workspace/ui/components/separator"
import { PRODUCTS } from "@/src/lib/predict-data"
import { usePredictStore } from "@/src/components/store/predict-store"

export default function CheckoutPage() {
  const router = useRouter()
  const { cart, cartSubtotal, region, clearCart, setLastOrder } = usePredictStore()

  const items =
    cart.length > 0
      ? cart
      : [{ product: PRODUCTS[0]!, quantity: 1 }]
  const subtotal =
    cart.length > 0 ? cartSubtotal : PRODUCTS[0]!.price
  const shipping = 0
  const total = subtotal + shipping

  const [email, setEmail] = useState("alex@predict.fit")
  const [phone, setPhone] = useState("+1 415 555 0142")
  const [firstName, setFirstName] = useState("Alex")
  const [lastName, setLastName] = useState("Morgan")
  const [address, setAddress] = useState("420 Townsend St")
  const [city, setCity] = useState("San Francisco")
  const [postalCode, setPostalCode] = useState("94107")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setLastOrder({
      orderNumber: `PR-${Math.floor(100000 + Math.random() * 900000)}`,
      email,
      items,
      subtotal,
      shipping,
      total,
      region,
    })
    clearCart()
    router.push("/order-confirmed")
  }

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-10 px-4 pb-20 pt-10 md:px-[48px]">
      <div className="flex flex-col gap-2">
        <Link
          href="/shop"
          className="text-[12px] tracking-[1.08px] text-[var(--pn-text-muted)] uppercase hover:text-[var(--pn-text-strong)]"
        >
          ← Back to shop
        </Link>
        <h1 className="font-display-predict text-[44px] leading-[52px] font-normal text-[var(--pn-text-strong)] md:text-[56px] md:leading-[64px]">
          Checkout
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-12 lg:grid-cols-12"
      >
        {/* Left Form */}
        <div className="flex flex-col gap-8 lg:col-span-7">
          {/* Contact */}
          <section className="flex flex-col gap-4">
            <h2 className="font-display-predict text-[26px] font-normal text-[var(--pn-text-strong)]">
              Contact
            </h2>
            <div className="flex flex-col gap-2">
              <Label className="text-[12px] font-normal tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
                Email
              </Label>
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-[50px] rounded-[6px] border-[var(--pn-divider)] bg-white px-4 text-[15px] dark:bg-[var(--pn-surface)]"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label className="text-[12px] font-normal tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
                Phone (country code)
              </Label>
              <Input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="h-[50px] rounded-[6px] border-[var(--pn-divider)] bg-white px-4 text-[15px] dark:bg-[var(--pn-surface)]"
              />
            </div>
          </section>

          {/* Delivery */}
          <section className="flex flex-col gap-4">
            <h2 className="font-display-predict text-[26px] font-normal text-[var(--pn-text-strong)]">
              Delivery
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label className="text-[12px] font-normal tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
                  First name
                </Label>
                <Input
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="h-[50px] rounded-[6px] border-[var(--pn-divider)] bg-white px-4 text-[15px] dark:bg-[var(--pn-surface)]"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label className="text-[12px] font-normal tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
                  Last name
                </Label>
                <Input
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="h-[50px] rounded-[6px] border-[var(--pn-divider)] bg-white px-4 text-[15px] dark:bg-[var(--pn-surface)]"
                />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label className="text-[12px] font-normal tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
                Address
              </Label>
              <Input
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="h-[50px] rounded-[6px] border-[var(--pn-divider)] bg-white px-4 text-[15px] dark:bg-[var(--pn-surface)]"
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label className="text-[12px] font-normal tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
                  City
                </Label>
                <Input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="h-[50px] rounded-[6px] border-[var(--pn-divider)] bg-white px-4 text-[15px] dark:bg-[var(--pn-surface)]"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label className="text-[12px] font-normal tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
                  PIN / ZIP code
                </Label>
                <Input
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="h-[50px] rounded-[6px] border-[var(--pn-divider)] bg-white px-4 text-[15px] dark:bg-[var(--pn-surface)]"
                />
              </div>
            </div>
          </section>

          {/* Payment */}
          <section className="flex flex-col gap-4">
            <h2 className="font-display-predict text-[26px] font-normal text-[var(--pn-text-strong)]">
              Payment
            </h2>
            <div className="flex flex-col gap-2">
              <Label className="text-[12px] font-normal tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
                Card number
              </Label>
              <Input
                required
                defaultValue="4242 •••• •••• 4242"
                className="h-[50px] rounded-[6px] border-[var(--pn-divider)] bg-white px-4 text-[15px] dark:bg-[var(--pn-surface)]"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label className="text-[12px] font-normal tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
                  Expiry
                </Label>
                <Input
                  required
                  defaultValue="09/28"
                  className="h-[50px] rounded-[6px] border-[var(--pn-divider)] bg-white px-4 text-[15px] dark:bg-[var(--pn-surface)]"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label className="text-[12px] font-normal tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
                  CVC
                </Label>
                <Input
                  required
                  defaultValue="424"
                  className="h-[50px] rounded-[6px] border-[var(--pn-divider)] bg-white px-4 text-[15px] dark:bg-[var(--pn-surface)]"
                />
              </div>
            </div>
          </section>

          <GlassButton
            type="submit"
            material="tinted"
            size="lg"
            className="h-[54px] w-full rounded-full bg-[var(--pn-text-strong)] text-[12px] font-normal tracking-[1.08px] text-[var(--pn-bg)] uppercase"
          >
            Place order · {region.currency}
            {total}
          </GlassButton>
        </div>

        {/* Right Summary */}
        <div className="lg:col-span-5">
          <GlassCard className="sticky top-32 flex flex-col gap-5 rounded-[10px] p-8">
            <h2 className="font-display-predict text-[24px] font-normal text-[var(--pn-text-strong)]">
              Order summary
            </h2>
            <div className="flex flex-col gap-4">
              {items.map(({ product, quantity }) => (
                <div key={product.slug} className="flex items-center gap-4">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-20 w-16 rounded-[6px] object-cover"
                  />
                  <div className="flex-1">
                    <p className="text-[15px] font-medium text-[var(--pn-text-strong)]">
                      {product.name}
                    </p>
                    <p className="text-[13px] text-[var(--pn-text-muted)]">
                      Qty {quantity}
                    </p>
                  </div>
                  <p className="text-[15px] font-medium text-[var(--pn-text-strong)]">
                    {region.currency}
                    {product.price * quantity}
                  </p>
                </div>
              ))}
            </div>

            <Separator className="bg-[var(--pn-divider)]" />

            <div className="flex flex-col gap-2 text-[14px]">
              <div className="flex justify-between">
                <span className="text-[var(--pn-text-muted)]">Subtotal</span>
                <span>
                  {region.currency}
                  {subtotal}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--pn-text-muted)]">Delivery</span>
                <span>Free</span>
              </div>
            </div>

            <Separator className="bg-[var(--pn-divider)]" />

            <div className="flex justify-between text-[17px] font-medium text-[var(--pn-text-strong)]">
              <span>Total</span>
              <span>
                {region.currency}
                {total}
              </span>
            </div>
          </GlassCard>
        </div>
      </form>
    </div>
  )
}
