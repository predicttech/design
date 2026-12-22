import { cpSync } from "node:fs"
import { join } from "node:path"
import type { NextConfig } from "next"
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from "next/constants"

export default function nextConfig(phase: string): NextConfig {
  // Vercel packages public assets separately and cannot copy the cross-app symlinks.
  if (phase === PHASE_DEVELOPMENT_SERVER || phase === PHASE_PRODUCTION_BUILD) {
    for (const folder of ["app", "figure"]) {
      cpSync(
        join(__dirname, "../design/public", folder),
        join(__dirname, "public", folder),
        { recursive: true }
      )
    }
  }

  return { transpilePackages: ["@workspace/ui"] }
}
