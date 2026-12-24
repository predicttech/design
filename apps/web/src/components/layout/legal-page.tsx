import type { ReactNode } from "react"
import Link from "next/link"

export type LegalSection = {
  id: string
  title: string
  body: ReactNode
}

// Shared layout for the privacy notice and the terms: a heading, a list of
// sections to jump to, then the sections themselves.
export function LegalPage({
  title,
  lead,
  status,
  sections,
}: {
  title: string
  lead: string
  /** Shown under the heading, e.g. a draft notice and its date. */
  status: string
  sections: LegalSection[]
}) {
  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pt-8 pb-24 md:px-[48px]">
      <header className="flex max-w-[760px] flex-col gap-4">
        <p className="text-[12px] tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
          {status}
        </p>
        <h1 className="font-display-predict text-[44px] leading-[52px] font-normal text-[var(--pn-text-strong)] md:text-[64px] md:leading-[72px]">
          {title}
        </h1>
        <p className="text-[17px] leading-[1.6] text-[var(--pn-text-muted)]">
          {lead}
        </p>
      </header>

      <div className="mt-16 grid gap-12 border-t border-[var(--pn-divider)] pt-12 lg:grid-cols-[240px_minmax(0,760px)] lg:gap-[72px]">
        <nav aria-label="On this page" className="lg:sticky lg:top-28 lg:self-start">
          <p className="mb-4 text-[12px] tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
            On this page
          </p>
          <ol className="flex flex-col gap-2.5">
            {sections.map((section) => (
              <li key={section.id}>
                <Link
                  href={`#${section.id}`}
                  className="text-[14px] text-[var(--pn-text-strong)] hover:underline"
                >
                  {section.title}
                </Link>
              </li>
            ))}
          </ol>
        </nav>

        <div className="flex flex-col gap-12">
          {sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="flex scroll-mt-28 flex-col gap-4"
            >
              <h2 className="text-[22px] leading-[1.3] font-medium text-[var(--pn-text-strong)] md:text-[26px]">
                {section.title}
              </h2>
              <div className="flex flex-col gap-3 text-[15px] leading-[1.7] text-[var(--pn-text-muted)] [&_li]:pl-1 [&_strong]:font-medium [&_strong]:text-[var(--pn-text-strong)] [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-5">
                {section.body}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}

/** Marks a fact the team still has to confirm before the page goes live. */
export function ToConfirm({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-[4px] bg-[var(--pn-toggle-bg)] px-1.5 py-0.5 text-[13px] text-[var(--pn-text-strong)]">
      {children}
    </span>
  )
}
