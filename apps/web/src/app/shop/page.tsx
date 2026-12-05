"use client"

import React, { useState } from "react"
import Link from "next/link"
import { GlassBadge } from "@workspace/ui/components/liquid-glass/glass-badge"
import { GlassButton } from "@workspace/ui/components/liquid-glass/glass-button"
import { Button } from "@workspace/ui/components/button"
import { PRODUCTS } from "@/src/lib/predict-data"
import { usePredictStore } from "@/src/components/store/predict-store"

const FILTERS = ["All", "Blood Test", "Wearable", "Supplement", "Bundle"] as const
type FilterType = (typeof FILTERS)[number]

export default function ShopPage() {
  const { region, addToCart } = usePredictStore()
  const [activeFilter, setActiveFilter] = useState<FilterType>("All")

  const filtered =
    activeFilter === "All"
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === activeFilter)

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-10 px-4 pb-20 pt-10 md:px-[48px]">
      <div className="flex flex-col gap-4">
        <h1 className="font-display-predict text-[48px] leading-[56px] font-normal text-[var(--pn-text-strong)] md:text-[64px] md:leading-[72px]">
          Shop
        </h1>
        <p className="max-w-[640px] text-[16px] leading-[24px] text-[var(--pn-text-muted)]">
          Precision muscle diagnostics, continuous sENMG sensing, and daily cellular support — built to work as one connected system.
        </p>
      </div>

      {/* Filter Chips */}
      <div className="flex flex-wrap gap-3">
        {FILTERS.map((filter) => {
          const selected = activeFilter === filter
          return (
            <Button
              key={filter}
              type="button"
              variant={selected ? "default" : "outline"}
              onClick={() => setActiveFilter(filter)}
              className={`h-10 px-5 text-[12px] font-normal tracking-[1.08px] uppercase ${
                selected
                  ? "bg-[var(--pn-text-strong)] text-[var(--pn-bg)] hover:bg-[var(--pn-text-strong)]/90"
                  : "border-[var(--pn-divider)] text-[var(--pn-text-strong)]"
              }`}
            >
              {filter === "Bundle" ? "Bundles" : filter}
            </Button>
          )
        })}
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {filtered.map((product) => (
          <div key={product.slug} className="group flex flex-col gap-3">
            <Link
              href={`/shop/${product.slug}`}
              className="relative h-[398px] w-full overflow-hidden rounded-[6px] bg-[var(--pn-surface)]"
            >
              <img
                src={product.image}
                alt={product.name}
                className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <GlassBadge className="absolute left-4 top-4 bg-[#1f1f1a] text-[11px] font-normal tracking-[1.08px] text-[var(--pn-bg)] uppercase">
                {product.badge}
              </GlassBadge>
            </Link>

            <Link
              href={`/shop/${product.slug}`}
              className="flex items-start justify-between gap-2"
            >
              <p className="text-[17px] text-[var(--pn-text-strong)]">
                <span className="font-black">
                  {product.name.replace(` ${product.subtitle}`, "")}
                </span>
                {product.name !== product.subtitle && (
                  <span className="font-light">{` ${product.subtitle}`}</span>
                )}
              </p>
              <span className="shrink-0 text-[13px] text-[var(--pn-text)]">
                ★ {product.rating} ({product.reviewsCount})
              </span>
            </Link>

            <p className="text-[13px] text-[var(--pn-text)]">
              {product.description}
            </p>
            <div className="mt-auto flex items-center justify-between pt-2">
              <p className="text-[14px] font-medium text-[var(--pn-text-strong)]">
                {region.currency}
                {product.price}
              </p>
              <GlassButton
                size="sm"
                onClick={() => addToCart(product.slug, 1)}
                className="rounded-full bg-[var(--pn-toggle-bg)] px-4 text-[11px] font-normal tracking-[1.08px] text-[var(--pn-text-strong)] uppercase"
              >
                Add to cart
              </GlassButton>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
