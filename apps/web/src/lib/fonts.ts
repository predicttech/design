import { Inter, Roboto } from "next/font/google"

/**
 * Inter & Roboto for PREDICT.
 * `globals.css` maps `--font-inter` and `--font-roboto` so both `@workspace/ui`
 * and the Figma Nav/Page typography render cleanly.
 */
export const fontSans = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})

export const fontRoboto = Roboto({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700", "900"],
  variable: "--font-roboto",
  display: "swap",
})
