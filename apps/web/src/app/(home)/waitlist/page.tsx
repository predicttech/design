"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { GlassButton } from "@workspace/ui/components/liquid-glass/glass-button"
import { GlassSelect } from "@workspace/ui/components/liquid-glass/glass-select"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Separator } from "@workspace/ui/components/separator"
import { Button } from "@workspace/ui/components/button"

const COUNTRY_CODES = [
  { value: "+1", label: "+1 (US)" },
  { value: "+44", label: "+44 (UK)" },
  { value: "+91", label: "+91 (IN)" },
  { value: "+49", label: "+49 (DE)" },
]

export default function WaitlistPage() {
  const router = useRouter()
  const [countryCode, setCountryCode] = useState("+1")
  const [phone, setPhone] = useState("")
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <div className="mx-auto flex min-h-[75vh] w-full max-w-[1440px] flex-col px-4 pb-20 pt-6 md:px-[48px]">
      <div className="flex items-center">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
          className="gap-2 px-3 text-[12px] font-normal tracking-[1.08px] text-[var(--pn-text)] uppercase"
        >
          <img src="/figma-assets/401be.svg" alt="" className="size-[16px] dark:invert" />
          <span>Back</span>
        </Button>
      </div>

      <div className="mx-auto mt-12 flex w-full max-w-[400px] flex-col items-center">
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="text-[12px] tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
            Waitlist
          </p>
          <h1 className="font-display-predict text-[44px] leading-[52px] font-normal text-[var(--pn-text-strong)] md:text-[52px] md:leading-[60px]">
            Join the waitlist
          </h1>
          <p className="text-[16px] leading-[24px] text-[var(--pn-text-muted)]">
            Be the first to know when Predict is available near you.
          </p>
        </div>

        {submitted ? (
          <div className="mt-10 flex w-full flex-col items-center gap-5 rounded-[10px] border border-[var(--pn-divider)] bg-[var(--pn-surface)] p-8 text-center">
            <img src="/figma-assets/d39e9.svg" alt="Confirmed" className="size-8" />
            <h2 className="font-display-predict text-[28px] text-[var(--pn-text-strong)]">
              You’re on the list
            </h2>
            <p className="text-[14px] text-[var(--pn-text-muted)]">
              We’ll reach out to {countryCode} {phone || "your account"} as soon as spots open in your region.
            </p>
            <GlassButton
              asChild
              material="tinted"
              size="lg"
              className="w-full rounded-full bg-[var(--pn-text-strong)] text-[12px] font-normal tracking-[1.08px] text-[var(--pn-bg)] uppercase"
            >
              <Link href="/shop">Explore Predict Shop</Link>
            </GlassButton>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-10 flex w-full flex-col">
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => setSubmitted(true)}
              className="h-[52px] w-full justify-center gap-3 border-[var(--pn-divider)] bg-white text-[15px] font-medium text-black/80 hover:bg-neutral-50"
            >
              <img src="/figma-assets/37b06.svg" alt="" className="size-[20px]" />
              <span>Continue with Google</span>
            </Button>

            <div className="h-3" />

            <Button
              type="button"
              size="lg"
              onClick={() => setSubmitted(true)}
              className="h-[52px] w-full justify-center gap-3 bg-black text-[15px] font-medium text-white hover:bg-black/90"
            >
              <img src="/figma-assets/9833f.svg" alt="" className="size-[20px]" />
              <span>Continue with Apple</span>
            </Button>

            <div className="my-7 flex items-center gap-4">
              <Separator className="flex-1 bg-[var(--pn-divider)]" />
              <span className="text-[12px] tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
                or
              </span>
              <Separator className="flex-1 bg-[var(--pn-divider)]" />
            </div>

            <div className="flex flex-col gap-2">
              <Label
                htmlFor="waitlist-phone"
                className="text-[12px] font-normal tracking-[1.08px] text-[var(--pn-text-muted)] uppercase"
              >
                Phone number
              </Label>
              <div className="flex h-[52px] items-center overflow-hidden rounded-[6px] border border-[var(--pn-divider)] bg-white dark:bg-[var(--pn-surface)]">
                <GlassSelect
                  label="Code"
                  aria-label="Country code"
                  value={countryCode}
                  onValueChange={(v) => {
                    if (v) setCountryCode(v)
                  }}
                  options={COUNTRY_CODES}
                  className="h-full rounded-none border-0 bg-[var(--pn-toggle-bg)] px-3 text-[14px]"
                />
                <Input
                  id="waitlist-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone number"
                  className="h-full flex-1 border-0 bg-transparent px-4 text-[15px] shadow-none focus-visible:ring-0"
                />
              </div>
            </div>

            <div className="h-4" />

            <GlassButton
              type="submit"
              material="tinted"
              size="lg"
              className="h-[52px] w-full rounded-full bg-[var(--pn-text-strong)] text-[15px] font-medium text-[var(--pn-bg)]"
            >
              Join waitlist
            </GlassButton>

            <p className="mt-4 text-center text-[12px] leading-[18px] text-[var(--pn-text-muted)]">
              By joining, you agree to our Terms and Privacy Policy.
            </p>
          </form>
        )}
      </div>
    </div>
  )
}
