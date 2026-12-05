export type AudienceMode = "for-you" | "for-providers"

export type RegionOption = {
  code: string
  label: string
  currency: string
}

export const REGIONS: RegionOption[] = [
  { code: "US", label: "United States (USD)", currency: "$" },
  { code: "UK", label: "United Kingdom (GBP)", currency: "£" },
  { code: "EU", label: "European Union (EUR)", currency: "€" },
  { code: "IN", label: "India (INR)", currency: "₹" },
]

export type ProductItem = {
  slug: string
  id: string
  name: string
  subtitle: string
  badge: string
  description: string
  longDescription: string
  price: number
  rating: string
  reviewsCount: string
  image: string
  category: "Blood Test" | "Wearable" | "Supplement" | "Bundle"
  highlights: string[]
  specs: { label: string; value: string }[]
  faqs: { q: string; a: string }[]
}

export const PRODUCTS: ProductItem[] = [
  {
    slug: "predict-o",
    id: "predict-o",
    name: "Predict O Biomarker",
    subtitle: "Biomarker",
    badge: "Invasive",
    description: "40 Biomarkers tested in single draw",
    longDescription:
      "A comprehensive single-draw blood test analysing 40 muscle, metabolic, hormonal, and longevity biomarkers — powering the world's first Muscle Age Clock.",
    price: 120,
    rating: "4.8",
    reviewsCount: "1,240",
    image: "/figma-assets/5c4fe.png",
    category: "Blood Test",
    highlights: [
      "24 novel muscle-specific biomarkers + 16 core clinical markers",
      "Grouped across 7 interconnected body systems",
      "Includes 1-on-1 clinician review call and biological age report",
      "At-home phlebotomy or partner clinic draw",
    ],
    specs: [
      { label: "Sample Type", value: "Venous blood draw (single tube)" },
      { label: "Turnaround", value: "5–7 business days in Predict Lab" },
      { label: "Biomarkers", value: "40 total (24 novel + 16 clinical)" },
      { label: "Follow-up", value: "Included clinician walkthrough" },
    ],
    faqs: [
      {
        q: "How is the sample collected?",
        a: "Book an at-home phlebotomy visit or drop into a partner clinic near you. The draw takes under 10 minutes.",
      },
      {
        q: "Do I need to fast beforehand?",
        a: "Yes, an 8–10 hour overnight fast (water allowed) gives the cleanest baseline for metabolic and lipid markers.",
      },
      {
        q: "How often should I retest?",
        a: "Most members retest every 3 to 6 months to track changes in their Muscle Age Clock.",
      },
    ],
  },
  {
    slug: "predict-x",
    id: "predict-x",
    name: "Predict X Biosensor",
    subtitle: "Biosensor",
    badge: "Non-invasive",
    description: "World’s First sENMG Wearable with Recovery",
    longDescription:
      "A featherweight surface electromyography (sENMG) band that reads neuromuscular fatigue, fibre recruitment, and recovery readiness 24/7.",
    price: 800,
    rating: "4.7",
    reviewsCount: "860",
    image: "/figma-assets/5f923.png",
    category: "Wearable",
    highlights: [
      "Continuous sENMG neuromuscular load and recovery sensing",
      "24/7 muscle readiness score synced with the Predict app",
      "7-day battery life, IP68 waterproof, medical-grade elastomer",
      "Zero screen distractions — designed to be forgotten",
    ],
    specs: [
      { label: "Sensors", value: "Dual-channel sENMG + optical PPG + IMU" },
      { label: "Battery", value: "Up to 7 days continuous wear" },
      { label: "Water Resistance", value: "IP68 (swim & shower safe)" },
      { label: "Connectivity", value: "Bluetooth 5.3 · iOS & Android" },
    ],
    faqs: [
      {
        q: "Where do I wear Predict X?",
        a: "Predict X sits comfortably on the upper thigh or forearm depending on your training focus.",
      },
      {
        q: "How does it differ from a smartwatch?",
        a: "Smartwatches estimate heart rate and steps. Predict X measures direct electrical activation and fatigue of your muscle fibres.",
      },
    ],
  },
  {
    slug: "predict-plus",
    id: "predict-plus",
    name: "Predict + Bio Supplement",
    subtitle: "Bio Supplement",
    badge: "Oral",
    description: "Muscle Intelligence in orange flavour",
    longDescription:
      "Daily cellular muscle support formulated around clinical amino-acid, creatine, and mitochondrial co-factors — in a crisp natural orange sachet.",
    price: 100,
    rating: "4.6",
    reviewsCount: "2,150",
    image: "/figma-assets/6910a.png",
    category: "Supplement",
    highlights: [
      "Clinically dosed myo-protective amino matrix",
      "Supports mitochondrial ATP turnover and post-session recovery",
      "30 daily single-serve sachets · zero artificial sweeteners",
      "Third-party batch tested for purity",
    ],
    specs: [
      { label: "Format", value: "30 daily sachets (30-day supply)" },
      { label: "Flavour", value: "Natural Blood Orange" },
      { label: "Testing", value: "Informed-Sport & heavy-metal screened" },
      { label: "Diet", value: "Vegan · Gluten-free · Sugar-free" },
    ],
    faqs: [
      {
        q: "When should I take Predict +?",
        a: "Mix one sachet with 250ml cold water every morning or within 30 minutes post-training.",
      },
      {
        q: "Can I stack it with Predict O and Predict X?",
        a: "Yes — the Muscle Intelligence Bundle pairs all three so you can measure baseline, daily load, and recovery together.",
      },
    ],
  },
  {
    slug: "muscle-intelligence-bundle",
    id: "muscle-intelligence-bundle",
    name: "Muscle Intelligence Bundle",
    subtitle: "Bundle",
    badge: "Bundle",
    description: "Predict O, Predict X and Bio Supplement together",
    longDescription:
      "The complete Predict ecosystem in one box: baseline blood biomarker panel, 24/7 sENMG biosensor, and a 30-day Bio Supplement supply.",
    price: 990,
    rating: "4.9",
    reviewsCount: "640",
    image: "/figma-assets/ebad9.png",
    category: "Bundle",
    highlights: [
      "Includes Predict O Biomarker kit + clinician consultation",
      "Includes Predict X sENMG Biosensor + charging dock",
      "Includes Predict + Bio Supplement (30-day supply)",
      "Save $30 compared to purchasing individually",
    ],
    specs: [
      { label: "Included", value: "Predict O + Predict X + Predict +" },
      { label: "App Access", value: "12 months Predict Intelligence included" },
      { label: "Shipping", value: "Express tracked delivery" },
      { label: "Savings", value: "$30 bundle discount" },
    ],
    faqs: [
      {
        q: "Do all items ship together?",
        a: "Yes, your Predict X wearable, Predict O blood kit, and Predict + sachets arrive together in one presentation box.",
      },
    ],
  },
]

export type NavLinkItem = {
  label: string
  href: string
  description?: string
  image?: string
}

export type MegaMenuKey =
  | "shop"
  | "science"
  | "ecosystem"
  | "about"
  | "research"
  | "collaboration"
  | "predict-lab"

export const MEGA_MENUS: Record<
  MegaMenuKey,
  {
    title: string
    links: NavLinkItem[]
    featured: { title: string; subtitle: string; image: string; href: string }[]
  }
> = {
  shop: {
    title: "Shop Predict",
    links: [
      { label: "Predict X - 100C Device", href: "/device", description: "Interactive 3D wearable pre-order" },
      { label: "Blood Test", href: "/shop/predict-o", description: "Predict O · 40 biomarkers" },
      { label: "Wearable", href: "/shop/predict-x", description: "Predict X · sENMG biosensor" },
      { label: "Supplement", href: "/shop/predict-plus", description: "Predict + · Daily cellular support" },
      { label: "Bundles", href: "/shop/muscle-intelligence-bundle", description: "Complete Muscle Intelligence" },
      { label: "Shop All", href: "/shop", description: "Explore all Predict products" },
    ],
    featured: [
      {
        title: "Predict O Biomarker",
        subtitle: "40 biomarkers in a single draw · $120",
        image: "/figma-assets/5c4fe.png",
        href: "/shop/predict-o",
      },
      {
        title: "Predict X Biosensor",
        subtitle: "World's first sENMG wearable · $800",
        image: "/figma-assets/5f923.png",
        href: "/shop/predict-x",
      },
    ],
  },
  science: {
    title: "Science",
    links: [
      { label: "Science of Predict™", href: "/science", description: "24 novel muscle biomarkers" },
      { label: "How it works", href: "/science#how-it-works", description: "From draw to Muscle Age Clock" },
      { label: "Muscle Intelligence", href: "/science#muscle-intelligence", description: "Why muscle is the organ of longevity" },
      { label: "Clinical Studies", href: "/research", description: "Peer-reviewed validation" },
    ],
    featured: [
      {
        title: "The Muscle Age Clock",
        subtitle: "Built on 7 body systems and 24 novel markers",
        image: "/figma-assets/e3149.png",
        href: "/science",
      },
    ],
  },
  ecosystem: {
    title: "Ecosystem",
    links: [
      { label: "Predict App", href: "/ecosystem", description: "Your daily muscle command centre" },
      { label: "Predict O + X", href: "/ecosystem#hardware", description: "Blood meets continuous sENMG" },
      { label: "Clinician Follow-up", href: "/predict-care", description: "1-on-1 medical guidance" },
    ],
    featured: [
      {
        title: "One connected loop",
        subtitle: "Blood tests, wearable sensing, and daily supplementation",
        image: "/figma-assets/cd227.png",
        href: "/ecosystem",
      },
    ],
  },
  about: {
    title: "About",
    links: [
      { label: "Our Story", href: "/about", description: "Muscle-first preventive healthcare" },
      { label: "Founding Team", href: "/about#founders", description: "Researchers, engineers, clinicians" },
      { label: "Latest News", href: "/#latest-news", description: "Updates from Predict" },
    ],
    featured: [
      {
        title: "Muscle-first healthcare",
        subtitle: "Making biological age measurable for everyone",
        image: "/figma-assets/f6c69.png",
        href: "/about",
      },
    ],
  },
  research: {
    title: "Research",
    links: [
      { label: "For Clinicians", href: "/research#clinicians", description: "Clinical biomarker panels & protocols" },
      { label: "For Organisations", href: "/research#organisations", description: "Population & team longevity" },
      { label: "For Independent Researchers", href: "/research#independent", description: "Open dataset collaborations" },
    ],
    featured: [
      {
        title: "Clinical Evidence",
        subtitle: "Validated across endurance, strength & biological age",
        image: "/figma-assets/56c11.png",
        href: "/research",
      },
    ],
  },
  collaboration: {
    title: "Collaboration",
    links: [
      { label: "Hospital Integration", href: "/collaboration#hospital", description: "HL7/FHIR lab & EHR pipelines" },
      { label: "Service Catalogue", href: "/collaboration#catalogue", description: "Assays and sENMG deployment" },
      { label: "Plan a Visit", href: "/collaboration#visit", description: "Tour the Predict Lab" },
    ],
    featured: [
      {
        title: "Hospital & Clinic Partners",
        subtitle: "Bringing muscle intelligence into routine care",
        image: "/figma-assets/7bf3a.png",
        href: "/collaboration",
      },
    ],
  },
  "predict-lab": {
    title: "Predict Lab",
    links: [
      { label: "Lab Services", href: "/predict-lab", description: "High-throughput biomarker processing" },
      { label: "Biotech Consultation", href: "/predict-lab#biotech", description: "Custom assay development" },
      { label: "Predict Care", href: "/predict-care", description: "Provider clinical portal" },
    ],
    featured: [
      {
        title: "Inside Predict Lab",
        subtitle: "From blood draw to muscle age in 5 days",
        image: "/figma-assets/0a5ad.png",
        href: "/predict-lab",
      },
    ],
  },
}

export const COMMUNITY_REVIEWS = [
  {
    type: "photo" as const,
    image: "/figma-assets/5f923.png",
  },
  {
    type: "quote" as const,
    quote: "“Finally, numbers for my muscles”",
    body: "Predict O showed me what my yearly check-up never did. I changed how I train within a week.",
    author: "Ananya R.",
    role: "Verified buyer",
  },
  {
    type: "photo" as const,
    image: "/figma-assets/6910a.png",
  },
  {
    type: "quote" as const,
    quote: "“The band I forget I’m wearing”",
    body: "Predict X sits quietly under my shorts, and the app tells me when to push and when to rest.",
    author: "Karan M.",
    role: "Verified buyer",
  },
  {
    type: "photo" as const,
    image: "/figma-assets/5c4fe.png",
  },
  {
    type: "quote" as const,
    quote: "“Part of my morning now”",
    body: "One sachet of Bio Supplement with breakfast. Easy to stick with, and I feel steadier on long runs.",
    author: "Meera S.",
    role: "Verified buyer",
  },
  {
    type: "photo" as const,
    image: "/figma-assets/e060f.png",
  },
  {
    type: "quote" as const,
    quote: "“A score worth chasing”",
    body: "Seeing my muscle age come down at my three-month retest kept me going.",
    author: "Rohit K.",
    role: "Verified buyer",
  },
  {
    type: "photo" as const,
    image: "/figma-assets/5f923.png",
  },
  {
    type: "quote" as const,
    quote: "“Clear and genuinely kind”",
    body: "A Predict clinician walked me through every biomarker on a call the same week.",
    author: "Fatima A.",
    role: "Verified buyer",
  },
  {
    type: "photo" as const,
    image: "/figma-assets/cd227.png",
  },
  {
    type: "quote" as const,
    quote: "“Data I actually use”",
    body: "Endurance trends from Predict X now shape every session I plan for my clients.",
    author: "Vikram N.",
    role: "Verified buyer",
  },
]

export const LATEST_NEWS = [
  {
    category: "Science",
    title: "Why muscle is the organ of longevity",
    image: "/figma-assets/e3149.png",
    href: "/science",
  },
  {
    category: "Research",
    title: "What 24 novel biomarkers reveal about how you age",
    image: "/figma-assets/56c11.png",
    href: "/research",
  },
  {
    category: "Inside Predict",
    title: "From blood draw to muscle age: a day in the Predict Lab",
    image: "/figma-assets/0a5ad.png",
    href: "/predict-lab",
  },
  {
    category: "Company",
    title: "Our vision for muscle-first healthcare",
    image: "/figma-assets/f6c69.png",
    href: "/about",
  },
  {
    category: "Partnerships",
    title: "Bringing muscle testing into hospitals",
    image: "/figma-assets/7bf3a.png",
    href: "/collaboration",
  },
  {
    category: "Health",
    title: "GLP-1 medicines and muscle loss: what to watch for",
    image: "/figma-assets/ee5e4.png",
    href: "/predict-care",
  },
]
