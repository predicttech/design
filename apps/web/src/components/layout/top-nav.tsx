"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { GlassTabs } from "@workspace/ui/components/liquid-glass/glass-tabs"
import { GlassButton } from "@workspace/ui/components/liquid-glass/glass-button"
import { GlassCard } from "@workspace/ui/components/liquid-glass/glass-card"
import {
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuTrigger,
} from "@workspace/ui/components/liquid-glass/glass-dropdown-menu"
import { Input } from "@workspace/ui/components/input"
import { PredictLogo, PredictMark } from "@workspace/ui/predict/logo"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
  MEGA_MENUS,
  PRODUCTS,
  REGIONS,
  type AudienceMode,
  type MegaMenuKey,
} from "@/src/lib/predict-data"
import { usePredictStore } from "@/src/components/store/predict-store"

const FOR_YOU_NAV: {
  key?: MegaMenuKey
  label: string
  href: string
  external?: boolean
}[] = [
    { key: "shop", label: "Shop", href: "/shop" },
    { key: "science", label: "Science", href: "/science" },
    { key: "ecosystem", label: "Ecosystem", href: "/ecosystem" },
    { key: "about", label: "About", href: "/about" },
    { label: "Join Waitlist", href: "/waitlist", external: true },
  ]

const FOR_PROVIDERS_NAV: {
  key?: MegaMenuKey
  label: string
  href: string
  external?: boolean
}[] = [
    { key: "research", label: "Research", href: "/research" },
    { key: "collaboration", label: "Collaboration", href: "/collaboration" },
    { key: "predict-lab", label: "Predict Lab", href: "/predict-lab" },
    { label: "Predict Care", href: "/predict-care" },
    { label: "Organisation", href: "/organisation" },
    { label: "Join Waitlist", href: "/waitlist", external: true },
  ]

export function TopNav() {
  const pathname = usePathname()
  const router = useRouter()
  const {
    audience,
    setAudience,
    region,
    setRegionCode,
    cartCount,
    setCartOpen,
  } = usePredictStore()

  const [openMenu, setOpenMenu] = useState<MegaMenuKey | null>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  // Sync audience toggle with route when navigating directly to /providers, /research, etc.
  useEffect(() => {
    if (
      pathname.startsWith("/providers") ||
      pathname.startsWith("/research") ||
      pathname.startsWith("/collaboration") ||
      pathname.startsWith("/predict-lab") ||
      pathname.startsWith("/organisation") ||
      pathname.startsWith("/predict-care")
    ) {
      setAudience("for-providers")
    } else if (pathname === "/") {
      setAudience("for-you")
    }
  }, [pathname, setAudience])

  useEffect(() => {
    setOpenMenu(null)
    setSearchOpen(false)
  }, [pathname])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null)
        setSearchOpen(false)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  const handleAudienceChange = (next: AudienceMode) => {
    setAudience(next)
    setOpenMenu(null)
    if (next === "for-providers") {
      router.push("/providers")
    } else {
      router.push("/")
    }
  }

  const navItems = audience === "for-you" ? FOR_YOU_NAV : FOR_PROVIDERS_NAV

  const searchResults = searchQuery.trim()
    ? PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase())
    )
    : PRODUCTS

  const audienceTabs = (
    <GlassTabs<AudienceMode>
      aria-label="Audience mode"
      value={audience}
      onValueChange={handleAudienceChange}
      size="md"
      className="rounded-[6px] bg-[var(--pn-toggle-bg)] p-1"
      highlightClassName="rounded-[4px] bg-[var(--pn-bg)] shadow-[0_6px_16px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.06)]"
      options={[
        {
          value: "for-you",
          label: (
            <span className="text-[11px] font-normal tracking-[1.08px] uppercase">
              For You
            </span>
          ),
        },
        {
          value: "for-providers",
          label: (
            <span className="text-[11px] font-normal tracking-[1.08px] uppercase">
              For Providers
            </span>
          ),
        },
      ]}
    />
  )

  return (
    <header className="sticky top-0 z-50 w-full bg-[var(--pn-bg)]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-4 pt-4 pb-[6px] sm:h-[112px] sm:justify-between sm:gap-0 sm:pt-[20px] md:px-[48px]">
        {/* Top Row */}
        <div className="relative flex h-[40px] w-full items-center justify-between">
          {/* Left: Store Toggle using Liquid Glass Tabs */}
          <div className="hidden items-center sm:flex">{audienceTabs}</div>

          {/* Phone: Logo on the left */}
          <Link
            href={audience === "for-providers" ? "/providers" : "/"}
            className="flex items-center sm:hidden"
            aria-label="PREDICT Home"
          >
            <PredictMark className="h-[18px] text-[var(--pn-text)]" />
          </Link>

          {/* Center: Predict Logo */}
          <Link
            href={audience === "for-providers" ? "/providers" : "/"}
            className="absolute top-1/2 left-1/2 hidden -translate-x-1/2 -translate-y-1/2 sm:block"
            aria-label="PREDICT Home"
          >
            <PredictLogo className="h-[20px] w-[128px] text-[var(--pn-text)]" />
          </Link>

          {/* Right: Utilities */}
          <div className="flex items-center gap-1 md:gap-6">
            {/* Region Dropdown */}
            <GlassDropdownMenu>
              <GlassDropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 gap-1.5 px-2 text-[12px] font-normal tracking-[1.08px] text-[var(--pn-text)] uppercase"
                >
                  <img
                    src="/figma-assets/6ce97.svg"
                    alt=""
                    className="size-[20px] dark:invert"
                  />
                  <span>{region.code}</span>
                </Button>
              </GlassDropdownMenuTrigger>
              <GlassDropdownMenuContent
                align="end"
                className="w-[210px] rounded-[8px] p-1.5"
              >
                {REGIONS.map((r) => (
                  <GlassDropdownMenuItem
                    key={r.code}
                    onClick={() => setRegionCode(r.code)}
                    className="flex items-center justify-between rounded-[4px] px-3 py-2 text-[13px] text-[var(--pn-text)]"
                  >
                    <span>{r.label}</span>
                    {r.code === region.code && (
                      <img
                        src="/figma-assets/c399c.svg"
                        alt="Selected"
                        className="size-[14px] dark:invert"
                      />
                    )}
                  </GlassDropdownMenuItem>
                ))}
              </GlassDropdownMenuContent>
            </GlassDropdownMenu>

            {/* Icons */}
            <div className="flex items-center md:gap-2">
              <Button
                render={<Link href="/waitlist" />}
                nativeButton={false}
                variant="ghost"
                size="icon"
                aria-label="Account"
              >
                <img
                  src="/figma-assets/e8aa5.svg"
                  alt=""
                  className="size-[22px] dark:invert"
                />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => {
                  setSearchOpen((prev) => !prev)
                  setOpenMenu(null)
                }}
                aria-label="Search"
              >
                <img
                  src="/figma-assets/7656c.svg"
                  alt=""
                  className="size-[22px] dark:invert"
                />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setCartOpen(true)}
                aria-label="Cart"
                className="relative"
              >
                <img
                  src="/figma-assets/d8c58.svg"
                  alt=""
                  className="size-[22px] dark:invert"
                />
                {cartCount > 0 && (
                  <Badge className="absolute top-0.5 right-0.5 flex size-4 items-center justify-center rounded-full bg-[var(--pn-accent)] p-0 text-[10px] text-white">
                    {cartCount}
                  </Badge>
                )}
              </Button>
            </div>

            {/* Book a Test CTA (For You mode) */}
            {audience === "for-you" && (
              <GlassButton
                asChild
                material="tinted"
                size="md"
                className="hidden bg-primary text-primary-foreground md:inline-flex"
              >
                <Link href="/shop/predict-o">Book a Test</Link>
              </GlassButton>
            )}
          </div>
        </div>

        {/* Phone: audience toggle gets its own full-width row */}
        <div className="flex sm:hidden [&>*]:w-full [&_[role=radio]]:flex-1 [&_[role=radio]]:px-1">
          {audienceTabs}
        </div>

        {/* Bottom Row: Main Menu */}
        <nav
          aria-label="Main navigation"
          className="-mx-4 no-scrollbar flex items-center justify-start gap-6 overflow-x-auto px-4 sm:mx-0 sm:justify-center-safe sm:px-0"
        >
          {navItems.map((item) => {
            const isActive = item.key
              ? openMenu === item.key
              : pathname === item.href
            const isFaded = openMenu !== null && item.key !== openMenu

            if (item.key) {
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() =>
                    setOpenMenu((prev) =>
                      prev === item.key ? null : item.key!
                    )
                  }
                  className={`group flex cursor-pointer flex-col items-start gap-[2px] transition-opacity ${isFaded ? "opacity-55" : "opacity-100"
                    }`}
                >
                  <span className="flex items-center gap-[2px] text-[12px] leading-[18px] font-normal tracking-[1.08px] whitespace-nowrap text-[var(--pn-text)] uppercase">
                    {item.label}
                  </span>
                  <span
                    className={`h-px w-full bg-[var(--pn-text)] transition-opacity ${isActive
                      ? "opacity-100"
                      : "opacity-0 group-hover:opacity-60"
                      }`}
                  />
                </button>
              )
            }

            return (
              <Link
                key={item.label}
                href={item.href}
                className={`group flex flex-col items-start gap-[2px] transition-opacity ${isFaded ? "opacity-55" : "opacity-100"
                  }`}
              >
                <span className="flex items-center gap-[2px] text-[12px] leading-[18px] font-normal tracking-[1.08px] whitespace-nowrap text-[var(--pn-text)] uppercase">
                  {item.label}
                  {item.external && (
                    <img
                      src="/figma-assets/325aa.svg"
                      alt=""
                      className="size-[16px] dark:invert"
                    />
                  )}
                </span>
                <span
                  className={`h-px w-full bg-[var(--pn-text)] transition-opacity ${isActive
                    ? "opacity-100"
                    : "opacity-0 group-hover:opacity-60"
                    }`}
                />
              </Link>
            )
          })}
        </nav>
      </div>

      {/* Mega Menu Drawer + Backdrop */}
      {openMenu && (
        <>
          <div
            className="absolute inset-x-0 top-full z-40 h-screen bg-[var(--pn-overlay)] backdrop-blur-sm"
            onClick={() => setOpenMenu(null)}
          />
          <div className="absolute inset-x-0 top-full z-50 max-h-[calc(100svh-8rem)] overflow-y-auto border-t border-dashed border-[var(--pn-divider)] bg-[var(--pn-bg)] shadow-xl">
            <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-8 px-4 py-10 md:grid-cols-12 md:px-[48px]">
              <div className="flex flex-col gap-3 md:col-span-5">
                <p className="text-[11px] tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
                  {MEGA_MENUS[openMenu].title}
                </p>
                <div className="flex flex-col gap-1">
                  {MEGA_MENUS[openMenu].links.map((link) => (
                    <Link
                      key={link.label}
                      href={link.href}
                      onClick={() => setOpenMenu(null)}
                      className="group flex items-center justify-between rounded-[6px] px-3 py-2.5 transition-colors hover:bg-[var(--pn-toggle-bg)]"
                    >
                      <div>
                        <p className="font-display-predict text-[22px] text-[var(--pn-text-strong)]">
                          {link.label}
                        </p>
                        {link.description && (
                          <p className="text-[13px] text-[var(--pn-text-muted)]">
                            {link.description}
                          </p>
                        )}
                      </div>
                      <img
                        src="/figma-assets/dc229.svg"
                        alt=""
                        className="size-[16px] opacity-40 transition-opacity group-hover:opacity-100 dark:invert"
                      />
                    </Link>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:col-span-7">
                {MEGA_MENUS[openMenu].featured.map((card) => (
                  <Link
                    key={card.title}
                    href={card.href}
                    onClick={() => setOpenMenu(null)}
                    className="group block"
                  >
                    <GlassCard className="overflow-hidden rounded-[12px] p-0 transition-transform group-hover:-translate-y-0.5">
                      <div className="relative h-[220px] w-full overflow-hidden">
                        <img
                          src={card.image}
                          alt={card.title}
                          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="p-4">
                        <p className="font-display-predict text-[20px] text-[var(--pn-text-strong)]">
                          {card.title}
                        </p>
                        <p className="mt-1 text-[13px] text-[var(--pn-text-muted)]">
                          {card.subtitle}
                        </p>
                      </div>
                    </GlassCard>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Search Overlay */}
      {searchOpen && (
        <>
          <div
            className="absolute inset-x-0 top-full z-40 h-screen bg-[var(--pn-overlay)] backdrop-blur-sm"
            onClick={() => setSearchOpen(false)}
          />
          <div className="absolute inset-x-0 top-full z-50 max-h-[calc(100svh-8rem)] overflow-y-auto border-t border-dashed border-[var(--pn-divider)] bg-[var(--pn-bg)] shadow-xl">
            <div className="mx-auto max-w-[1440px] px-4 py-8 md:px-[48px]">
              <div className="flex items-center gap-3 border-b border-[var(--pn-divider)] pb-4">
                <img
                  src="/figma-assets/7656c.svg"
                  alt=""
                  className="size-[22px] dark:invert"
                />
                <Input
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search biomarkers, Predict X, supplements, studies..."
                  className="border-0 bg-transparent text-[18px] shadow-none focus-visible:ring-0"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                >
                  <img
                    src="/figma-assets/a23f9.svg"
                    alt="Close"
                    className="size-[18px] dark:invert"
                  />
                </Button>
              </div>
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {searchResults.map((product) => (
                  <Link
                    key={product.slug}
                    href={`/shop/${product.slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center gap-3 rounded-[8px] p-2 transition-colors hover:bg-[var(--pn-toggle-bg)]"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="size-14 rounded-[6px] object-cover"
                    />
                    <div>
                      <p className="text-[14px] font-medium text-[var(--pn-text-strong)]">
                        {product.name}
                      </p>
                      <p className="text-[12px] text-[var(--pn-text-muted)]">
                        {region.currency}
                        {product.price}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </header>
  )
}
