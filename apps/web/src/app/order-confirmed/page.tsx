"use client"

import Link from "next/link"
import { GlassButton } from "@workspace/ui/components/liquid-glass/glass-button"
import { GlassCard } from "@workspace/ui/components/liquid-glass/glass-card"
import { usePredictStore } from "@/src/components/store/predict-store"

export default function OrderConfirmedPage() {
  const { lastOrder } = usePredictStore()

  return (
    <div className="mx-auto flex min-h-[65vh] w-full max-w-[1440px] flex-col items-center justify-center px-4 py-20 md:px-[48px]">
      <GlassCard className="flex w-full max-w-[640px] flex-col items-center gap-5 rounded-[12px] p-8 text-center md:p-12">
        <img
          src="/figma-assets/d39e9.svg"
          alt="Order confirmed"
          className="size-[56px]"
        />
        <h1 className="font-display-predict text-[36px] leading-[44px] font-normal text-[var(--pn-text-strong)] md:text-[44px] md:leading-[52px]">
          Thank you, your order is confirmed
        </h1>
        <p className="text-[15px] leading-[23px] text-[var(--pn-text-muted)]">
          {lastOrder
            ? `Order ${lastOrder.orderNumber} has been received. A confirmation and tracking details have been sent to ${lastOrder.email}.`
            : "Your Predict order has been received. We’ve sent your confirmation and next steps to your email."}
        </p>
        <GlassButton
          asChild
          material="tinted"
          size="lg"
          className="mt-2 rounded-full bg-[var(--pn-text-strong)] px-7 py-4 text-[12px] font-normal tracking-[1.08px] text-[var(--pn-bg)] uppercase"
        >
          <Link href="/">Back to home</Link>
        </GlassButton>
      </GlassCard>
    </div>
  )
}
