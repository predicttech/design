import type { Metadata } from "next"
import { cn } from "@workspace/ui/lib/utils"
import { GlassStyles } from "@workspace/ui/components/liquid-glass/glass-layer"
import { ThemeProvider } from "@/src/components/theme-provider"
import { PredictStoreProvider } from "@/src/components/store/predict-store"
import { TopNav } from "@/src/components/layout/top-nav"
import { SiteFooter } from "@/src/components/layout/site-footer"
import { CartDrawer } from "@/src/components/store/cart-drawer"
import { fontSans } from "@/src/lib/fonts"

export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en-GB"
      suppressHydrationWarning
      className={cn("antialiased font-sans", fontSans.variable)}
    >
      <body className="min-h-screen bg-[var(--pn-bg)] text-[var(--pn-text)]">
        <GlassStyles />
        <ThemeProvider>
          <PredictStoreProvider>
            <TopNav />
            <main>{children}</main>
            <SiteFooter />
            <CartDrawer />
          </PredictStoreProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
