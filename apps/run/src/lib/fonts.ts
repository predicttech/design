import { Inter } from "next/font/google"

/**
 * Inter, the only PREDICT typeface. `globals.css` maps `--font-inter` for
 * `@workspace/ui` and the Figma Nav/Page typography.
 */
export const fontSans = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})
