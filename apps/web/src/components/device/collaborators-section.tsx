import Image from "next/image"

const COLLABORATORS = [
  { name: "IIT Delhi", src: "/logos/iitd.jpg" },
  { name: "AIIMS", src: "/logos/aiims.jpg" },
  { name: "Indian Institute of Science", src: "/logos/iis.jpg" },
  {
    name: "Defence Institute of Advanced Technology",
    src: "/logos/deemed.jpg",
  },
  { name: "National Institute of Design", src: "/logos/td.jpg" },
  { name: "Stanford University", src: "/logos/su.jpg" },
  { name: "Harvard Business School Online", src: "/logos/hbso.jpg" },
  { name: "MIT Media Lab", src: "/logos/mit-media-lab.jpg" },
  { name: "Oxford Brookes University", src: "/logos/obu.jpg" },
  { name: "European Research Council", src: "/logos/erc.jpg" },
  { name: "American Academy of Pain Medicine", src: "/logos/aapm.jpg" },
  { name: "Nature", src: "/logos/nature.jpg" },
  { name: "Aging", src: "/logos/aging.jpg" },
  { name: "Geriatrics & Gerontology International", src: "/logos/ggi.jpg" },
  { name: "Wiley", src: "/logos/wiley.jpg" },
]

export function CollaboratorsSection() {
  return (
    <section
      aria-label="Predict collaborators"
      className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col gap-10 bg-background px-4 py-16 md:px-[48px]"
    >
      <div className="flex flex-col gap-1 text-[11px] tracking-[0.06em] text-muted-foreground uppercase sm:flex-row sm:items-center sm:justify-between sm:text-[12px]">
        <p>[ PREDICT · COLLABORATORS ]</p>
        <p>[ X-100C · BATCH 01 ]</p>
      </div>

      {/* Two copies of the row scroll as one loop; the second is hidden from
          screen readers. With reduced motion it becomes a still grid. */}
      <div className="group/logos flex gap-[var(--marquee-gap)] overflow-hidden [--marquee-duration:50s] [--marquee-gap:1rem] [--marquee-loop-count:infinite]">
        {[false, true].map((duplicate) => (
          <ul
            key={duplicate ? "repeat" : "original"}
            aria-hidden={duplicate}
            className="flex min-w-full shrink-0 justify-around gap-[var(--marquee-gap)] group-hover/logos:[animation-play-state:paused] motion-safe:animate-marquee-left motion-reduce:grid motion-reduce:grid-cols-2 motion-reduce:aria-hidden:hidden sm:motion-reduce:grid-cols-3 lg:motion-reduce:grid-cols-5"
          >
            {COLLABORATORS.map((org) => (
              <li
                key={org.src}
                className="shrink-0 overflow-hidden rounded-md border border-border bg-white motion-safe:w-40 sm:motion-safe:w-52"
              >
                <Image
                  src={org.src}
                  alt={duplicate ? "" : org.name}
                  title={org.name}
                  width={389}
                  height={189}
                  loading="lazy"
                  className="aspect-[389/189] size-full object-contain"
                />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  )
}
