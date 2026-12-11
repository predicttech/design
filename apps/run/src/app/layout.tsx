import type { Metadata, Viewport } from "next"

import { fontSans } from "@/src/lib/fonts"

import "./globals.css"

export const metadata: Metadata = {
  title: "One run, decoded muscle by muscle · Predict",
  description:
    "A scrolling 3D story of one runner session recorded with four leg bands: twelve muscles, cadence, hops, landing impact, endurance and fatigue, left and right.",
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "dark",
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`dark ${fontSans.variable}`} suppressHydrationWarning>
      <body className="font-sans antialiased" suppressHydrationWarning>{children}</body>
    </html>
  )
}
