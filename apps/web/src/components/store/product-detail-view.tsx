"use client"

import React, { useState } from "react"
import Link from "next/link"
import { Minus, Plus } from "lucide-react"
import { GlassButton } from "@workspace/ui/components/liquid-glass/glass-button"
import { GlassBadge } from "@workspace/ui/components/liquid-glass/glass-badge"
import { GlassCard } from "@workspace/ui/components/liquid-glass/glass-card"
import { Button } from "@workspace/ui/components/button"
import { Separator } from "@workspace/ui/components/separator"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@workspace/ui/components/accordion"
import { PRODUCTS, type ProductItem } from "@/src/lib/predict-data"
import { usePredictStore } from "@/src/components/store/predict-store"

export function ProductDetailView({ product }: { product: ProductItem }) {
  const { region, addToCart } = usePredictStore()
  const [qty, setQty] = useState(1)

  const related = PRODUCTS.filter((p) => p.slug !== product.slug).slice(0, 3)

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-20 px-4 pb-20 pt-8 md:px-[48px]">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-[12px] tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
        <Link href="/shop" className="hover:text-[var(--pn-text-strong)]">
          Shop
        </Link>
        <span>/</span>
        <span className="text-[var(--pn-text-strong)]">{product.name}</span>
      </div>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        {/* Left Image */}
        <div className="relative h-[460px] overflow-hidden rounded-[8px] bg-[var(--pn-surface)] md:h-[680px] lg:col-span-7">
          <img
            src={product.image}
            alt={product.name}
            className="size-full object-cover"
          />
          <GlassBadge className="absolute left-6 top-6 bg-[#1f1f1a] text-[11px] font-normal tracking-[1.08px] text-[var(--pn-bg)] uppercase">
            {product.badge}
          </GlassBadge>
        </div>

        {/* Right Purchase Info */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          <div className="flex items-center gap-2 text-[13px] text-[var(--pn-text-muted)]">
            <img src="/figma-assets/02128.svg" alt="" className="size-4" />
            <span>
              {product.rating} ({product.reviewsCount} reviews)
            </span>
          </div>

          <h1 className="font-display-predict text-[40px] leading-[46px] font-normal text-[var(--pn-text-strong)] md:text-[52px] md:leading-[58px]">
            {product.name}
          </h1>

          <p className="font-display-predict text-[28px] text-[var(--pn-text-strong)]">
            {region.currency}
            {product.price}
          </p>

          <p className="text-[16px] leading-[24px] text-[var(--pn-text-muted)]">
            {product.longDescription}
          </p>

          <Separator className="bg-[var(--pn-divider)]" />

          {/* Highlights */}
          <ul className="flex flex-col gap-3">
            {product.highlights.map((item) => (
              <li key={item} className="flex items-start gap-3 text-[14px] text-[var(--pn-text)]">
                <img
                  src="/figma-assets/d39e9.svg"
                  alt=""
                  className="mt-0.5 size-[18px] shrink-0"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {/* Quantity + Add to cart */}
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <div className="flex h-12 items-center justify-between rounded-full border border-[var(--pn-divider)] px-2 sm:w-[136px]">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                <Minus className="size-4" />
              </Button>
              <span className="text-[15px] font-medium">{qty}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setQty((q) => q + 1)}
                aria-label="Increase quantity"
              >
                <Plus className="size-4" />
              </Button>
            </div>

            <GlassButton
              material="tinted"
              size="lg"
              onClick={() => addToCart(product.slug, qty)}
              className="h-12 flex-1 rounded-full bg-[var(--pn-text-strong)] text-[12px] font-normal tracking-[1.08px] text-[var(--pn-bg)] uppercase"
            >
              Add to cart · {region.currency}
              {product.price * qty}
            </GlassButton>
          </div>

          {/* Specs Card */}
          <GlassCard className="mt-4 rounded-[8px] p-6">
            <p className="mb-4 text-[12px] tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
              Specifications
            </p>
            <div className="flex flex-col gap-3">
              {product.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="flex items-center justify-between border-b border-[var(--pn-divider)]/50 pb-2.5 last:border-0 last:pb-0"
                >
                  <span className="text-[13px] text-[var(--pn-text-muted)]">
                    {spec.label}
                  </span>
                  <span className="text-[13px] font-medium text-[var(--pn-text-strong)]">
                    {spec.value}
                  </span>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>

      {/* FAQs */}
      <section className="grid grid-cols-1 gap-8 border-t border-[var(--pn-divider)] pt-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="text-[12px] tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
            Questions
          </p>
          <h2 className="font-display-predict mt-2 text-[36px] leading-[44px] font-normal text-[var(--pn-text-strong)]">
            Frequently asked
          </h2>
        </div>
        <div className="lg:col-span-8">
          <Accordion className="w-full">
            {product.faqs.map((faq, idx) => (
              <AccordionItem key={faq.q} value={`faq-${idx}`}>
                <AccordionTrigger className="font-display-predict text-left text-[20px] font-normal text-[var(--pn-text-strong)]">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-[15px] leading-[23px] text-[var(--pn-text-muted)]">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Related Products */}
      <section className="flex flex-col gap-8 border-t border-[var(--pn-divider)] pt-14">
        <h2 className="font-display-predict text-[36px] leading-[44px] font-normal text-[var(--pn-text-strong)]">
          Complete your ecosystem
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {related.map((item) => (
            <Link
              key={item.slug}
              href={`/shop/${item.slug}`}
              className="group flex flex-col gap-3"
            >
              <div className="relative h-[320px] w-full overflow-hidden rounded-[6px] bg-[var(--pn-surface)]">
                <img
                  src={item.image}
                  alt={item.name}
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex items-center justify-between">
                <p className="text-[16px] font-medium text-[var(--pn-text-strong)]">
                  {item.name}
                </p>
                <p className="text-[14px] text-[var(--pn-text)]">
                  {region.currency}
                  {item.price}
                </p>
              </div>
              <p className="text-[13px] text-[var(--pn-text-muted)]">
                {item.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
