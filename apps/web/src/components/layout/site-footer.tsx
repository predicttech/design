"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { GlassButton } from "@workspace/ui/components/liquid-glass/glass-button"
import { GlassTabs } from "@workspace/ui/components/liquid-glass/glass-tabs"
import { PredictLogo } from "@workspace/ui/predict/logo"

export function SiteFooter() {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const currentTheme = mounted && resolvedTheme === "dark" ? "dark" : "light"

  return (
    <footer className="mx-auto w-full max-w-[1440px] px-4 md:px-[48px]">
      <div className="flex flex-col gap-16 border-t border-[var(--pn-divider)] pb-10 pt-16">
        {/* Footer Top */}
        <div className="flex flex-col justify-between gap-12 lg:flex-row lg:items-start">
          <div className="flex flex-col items-start gap-[18px]">
            <h2 className="font-display-predict text-[36px] leading-[44px] font-normal text-[var(--pn-text-strong)] md:text-[44px] md:leading-[52px]">
              Join the waitlist
            </h2>
            <p className="text-[15px] text-[var(--pn-text-muted)]">
              Be the first to know when Predict is available near you.
            </p>
            <GlassButton
              asChild
              material="tinted"
              size="lg"
              className="rounded-full bg-[var(--pn-text-strong)] px-7 py-3.5 text-[12px] font-normal tracking-[1.08px] text-[var(--pn-bg)] uppercase"
            >
              <Link href="/waitlist">Join waitlist</Link>
            </GlassButton>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 sm:gap-x-10 lg:gap-[72px]">
            <div className="flex flex-col gap-3.5">
              <p className="text-[12px] tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
                Shop
              </p>
              <Link href="/device" className="text-[15px] text-[var(--pn-text-strong)] hover:underline">
                Predict X - 100C
              </Link>
              <Link href="/shop/predict-o" className="text-[15px] text-[var(--pn-text-strong)] hover:underline">
                Blood Test
              </Link>
              <Link href="/shop/predict-x" className="text-[15px] text-[var(--pn-text-strong)] hover:underline">
                Wearable
              </Link>
              <Link href="/shop/predict-plus" className="text-[15px] text-[var(--pn-text-strong)] hover:underline">
                Supplement
              </Link>
              <Link href="/shop/muscle-intelligence-bundle" className="text-[15px] text-[var(--pn-text-strong)] hover:underline">
                Bundles
              </Link>
            </div>

            <div className="flex flex-col gap-3.5">
              <p className="text-[12px] tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
                Science
              </p>
              <Link href="/science" className="text-[15px] text-[var(--pn-text-strong)] hover:underline">
                Science of Predict™
              </Link>
              <Link href="/science#how-it-works" className="text-[15px] text-[var(--pn-text-strong)] hover:underline">
                How Predict™ works
              </Link>
              <Link href="/science#muscle-intelligence" className="text-[15px] text-[var(--pn-text-strong)] hover:underline">
                Muscle Intelligence
              </Link>
              <Link href="/organisation" className="text-[15px] text-[var(--pn-text-strong)] hover:underline">
                For Organisations
              </Link>
              <Link href="/research" className="text-[15px] text-[var(--pn-text-strong)] hover:underline">
                Studies
              </Link>
            </div>

            <div className="col-span-2 flex flex-col gap-3.5 sm:col-span-1">
              <p className="text-[12px] tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
                Company
              </p>
              <Link href="/about" className="text-[15px] text-[var(--pn-text-strong)] hover:underline">
                About
              </Link>
              <Link href="/about#founders" className="text-[15px] text-[var(--pn-text-strong)] hover:underline">
                Meet the Founders
              </Link>
              <Link href="/about#vision" className="text-[15px] text-[var(--pn-text-strong)] hover:underline">
                Our Vision
              </Link>
              <Link href="/ecosystem" className="text-[15px] text-[var(--pn-text-strong)] hover:underline">
                FAQs
              </Link>
            </div>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <Link href="/" aria-label="PREDICT">
            <PredictLogo
              role="img"
              aria-label="PREDICT"
              className="h-[20px] w-[128px] text-[var(--pn-text-strong)]"
            />
          </Link>
          <p className="text-[12px] text-[var(--pn-text-muted)]">
            © 2026 Predict. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-6 text-[12px] text-[var(--pn-text-muted)]">
            <Link href="/privacy" className="hover:text-[var(--pn-text-strong)]">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-[var(--pn-text-strong)]">
              Terms
            </Link>
            <Link href="/privacy#cookies" className="hover:text-[var(--pn-text-strong)]">
              Cookies
            </Link>
            <GlassTabs<"light" | "dark">
              aria-label="Theme"
              size="sm"
              value={currentTheme}
              onValueChange={(next) => setTheme(next)}
              className="rounded-full bg-[var(--pn-toggle-bg)] p-0.5"
              highlightClassName="rounded-full bg-[var(--pn-bg)] shadow-xs"
              options={[
                {
                  value: "light",
                  label: (
                    <span className="inline-flex items-center gap-1.5 text-[11px] uppercase">
                      <Sun className="size-3" />
                      Light
                    </span>
                  ),
                },
                {
                  value: "dark",
                  label: (
                    <span className="inline-flex items-center gap-1.5 text-[11px] uppercase">
                      <Moon className="size-3" />
                      Dark
                    </span>
                  ),
                },
              ]}
            />
          </div>
        </div>
      </div>
    </footer>
  )
}
