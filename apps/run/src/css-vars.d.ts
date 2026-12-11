import "react"

/** The story markup sets CSS custom properties (--g, --mc) inline. */
declare module "react" {
  interface CSSProperties {
    [key: `--${string}`]: string | number | undefined
  }
}
