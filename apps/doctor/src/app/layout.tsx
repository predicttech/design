import { GlassStyles } from "@workspace/ui/components/liquid-glass/glass-layer"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { ClinicSession } from "@/src/components/session"
import { Navigation } from "@/src/components/navigation"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})
export const metadata: Metadata = {
  title: "Predict · Clinic",
  icons: { icon: "/predict-mark.svg" },
  robots: { index: false, follow: false },
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={inter.variable}>
      <body className="font-sans antialiased">
        <GlassStyles />
        <ClinicSession>
          <Navigation />
          {children}
        </ClinicSession>
      </body>
    </html>
  )
}
