import type { Metadata } from "next"
import { cn } from "@workspace/ui/lib/utils"
import { GlassStyles } from "@workspace/ui/components/liquid-glass/glass-layer"
import { ThemeProvider } from "@/src/components/theme-provider"
import { PredictStoreProvider } from "@/src/components/store/predict-store"
import { TopNav } from "@/src/components/layout/top-nav"
import { SiteFooter } from "@/src/components/layout/site-footer"
import { CartDrawer } from "@/src/components/store/cart-drawer"
import { fontRoboto, fontSans } from "@/src/lib/fonts"
import "./globals.css"

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://predict.fit"

export const metadata: Metadata = {
  title: { default: "PREDICT", template: "%s | PREDICT" },
  description:
    "PREDICT uses advanced biomarkers and personalised health insights to help you understand your biological age, muscle health, and long-term health risks.",
  metadataBase: new URL(siteUrl),
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en-GB"
      suppressHydrationWarning
      className={cn("antialiased font-sans", fontSans.variable, fontRoboto.variable)}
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
