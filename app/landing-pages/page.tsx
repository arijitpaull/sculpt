import type { Metadata } from "next"
import LandingPagesView from "@/components/landing-pages/landing-pages-view"
import { StructuredData } from "@/components/seo/structured-data"
import { faqs, included, landingPrice, LANDING_URL, priceRange } from "@/data/landing-pages"
import { sampleImage, sampleSites } from "@/data/sample-sites"

const SITE = "https://www.sculptvisions.in"
const title = `Landing Page Design Agency | Live in 7 Days, ${priceRange}`
const description =
  `Custom animated landing pages at AI speed, with the service of an agency. Designed, built and live in 7 days for ${priceRange} by an AI-native agency.`

export const metadata: Metadata = {
  title: { absolute: `${title} | SCULPT` },
  description,
  keywords: [
    "landing page design agency",
    "landing page design services",
    "custom landing page",
    "animated landing page",
    "affordable landing page design",
    "small business website design",
    "website design in 7 days",
    "landing page cost",
    "landing page examples",
  ],
  alternates: { canonical: LANDING_URL, languages: {} },
  openGraph: {
    type: "website",
    siteName: "SCULPT",
    title,
    description,
    url: LANDING_URL,
    locale: "en_US",
    images: [{ url: "/images/samples/og-landing-pages.jpg", width: 1200, height: 630, alt: "Landing pages designed and built by SCULPT" }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@sculptvisions",
    title,
    description,
    images: ["/images/samples/og-landing-pages.jpg"],
  },
}

const org = { "@id": `${SITE}/#organization` }

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${LANDING_URL}#webpage`,
      url: LANDING_URL,
      name: title,
      description,
      inLanguage: "en",
      isPartOf: { "@id": `${SITE}/#website` },
      about: { "@id": `${LANDING_URL}#service` },
      breadcrumb: { "@id": `${LANDING_URL}#breadcrumbs` },
      primaryImageOfPage: `${SITE}/images/samples/og-landing-pages.jpg`,
    },
    {
      "@type": "Service",
      "@id": `${LANDING_URL}#service`,
      name: "Landing page design and development",
      serviceType: "Landing page design",
      description,
      url: LANDING_URL,
      provider: org,
      areaServed: "Worldwide",
      offers: {
        "@type": "Offer",
        url: LANDING_URL,
        availability: "https://schema.org/InStock",
        priceCurrency: landingPrice.currency,
        priceSpecification: {
          "@type": "PriceSpecification",
          minPrice: landingPrice.min,
          maxPrice: landingPrice.max,
          priceCurrency: landingPrice.currency,
        },
      },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Included with every landing page",
        itemListElement: included.map((l) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: l.item, description: l.note },
        })),
      },
    },
    {
      "@type": "ItemList",
      name: "Landing page examples by SCULPT",
      itemListElement: sampleSites.map((s, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "CreativeWork",
          name: `${s.name} (sample ${s.kind.toLowerCase()})`,
          description: s.moves,
          image: `${SITE}${sampleImage(s.id)}`,
          creator: org,
        },
      })),
    },
    {
      "@type": "FAQPage",
      "@id": `${LANDING_URL}#faq`,
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${LANDING_URL}#breadcrumbs`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE },
        { "@type": "ListItem", position: 2, name: "Landing pages", item: LANDING_URL },
      ],
    },
  ],
}

export default function LandingPagesPage() {
  return (
    <>
      <StructuredData data={structuredData} />
      <LandingPagesView />
    </>
  )
}
