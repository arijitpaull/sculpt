import type React from "react"
import "./globals.css"
import { Analytics } from "@vercel/analytics/react"
import { Suspense } from "react"
import Script from "next/script"
import SmoothScroll from "@/components/smooth-scroll"

// Separate viewport export (required in Next.js 15+)
export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#EAEFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#101010" }
  ],
  colorScheme: "dark light",
}

export const metadata = {
  metadataBase: new URL('https://www.sculptvisions.in'),
  
  // Enhanced basic meta tags
  title: {
    default: "SCULPT - AI-Native Development Agency | Launch-Ready Apps in 30 Days",
    template: "%s | SCULPT - AI-Native Development Agency"
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48 32x32 16x16', type: 'image/x-icon' },
      { url: '/images/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/images/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/images/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/images/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/images/favicon-192x192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [
      { url: '/images/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
  },
  
  description: "SCULPT is an AI-native app development agency. We use AI to design, build and ship mobile apps and SaaS products, launch-ready in 30 days: design in week one, a working backend in week two, a usable app in week three, and a test build on your phone in week four.",
  
  keywords: [
    // Primary keywords
    "app development freelancing agency",
    "hire app developer",
    "mobile app development services",
    "custom software development",
    "AI development services",
    
    // Platform-specific keywords
    "fiverr app developer",
    "upwork mobile developer",
    "freelance app development",
    "app development company",
    
    // Service-specific keywords
    "flutter app development",
    "react native development",
    "web app development",
    "AI chatbot development",
    "UI UX design services",
    
    // Technology keywords
    "next.js development",
    "flutter development",
    "openai integration",
    "supabase development",
    
    // Business keywords
    "startup app development",
    "enterprise app solutions",
    "app development consultation",
    "digital transformation services",
    
    // Location + service
    "app developers india",
    "software agency delhi",
    "mobile app development delhi"
  ].join(", "),
  
  authors: [
    { name: "Arijit Paul", url: "https://www.sculptvisions.in" },
    { name: "SCULPT Team", url: "https://www.sculptvisions.in" }
  ],
  
  creator: "SCULPT - Arijit Paul",
  publisher: "SCULPT Software Agency",
  category: "Technology Services",
  classification: "Business Services",
  
  // Enhanced application info
  applicationName: "SCULPT Agency",
  generator: "Next.js 16",
  referrer: "origin-when-cross-origin",

  // Enhanced OpenGraph
  openGraph: {
    type: "website",
    siteName: "SCULPT - App Development Agency",
    title: "SCULPT - AI-Native Development Agency | Launch-Ready in 30 Days",
    description: "SCULPT is an AI-native development agency. AI does the heavy lifting and our engineers steer it, so your mobile app or SaaS goes from idea to launch-ready in 30 days.",
    url: "https://www.sculptvisions.in",
    locale: "en_US",
    images: [
      {
        url: "/images/s_banner.webp",
        width: 1200,
        height: 630,
        alt: "SCULPT - Expert App Development and Digital Solutions",
        type: "image/webp"
      },
      {
        url: "/images/sculpt-portfolio.png",
        width: 1200,
        height: 675,
        alt: "SCULPT Portfolio - Mobile Apps and Web Development",
        type: "image/webp"
      }
    ],
  },

  // Enhanced Twitter Card
  twitter: {
    card: "summary_large_image",
    site: "@sculptvisions",
    creator: "@sculptvisions",
    title: "SCULPT - AI-Native Development Agency",
    description: "AI-native agency building mobile apps and SaaS, launch-ready in 30 days.",
    images: ["/images/s_banner.webp"],
  },

  // Enhanced robots
  robots: {
    index: true,
    follow: true,
    noarchive: false,
    nosnippet: false,
    noimageindex: false,
    nocache: false,
    notranslate: false,
    indexifembedded: true,
    maxSnippet: -1,
    maxImagePreview: "large",
    maxVideoPreview: -1,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  // Manifest for PWA
  manifest: "/site.webmanifest",

  // Additional verification
  verification: {
    google: "your-google-verification-code",
    yandex: "your-yandex-verification-code",
    yahoo: "your-yahoo-verification-code",
    other: {
      "msvalidate.01": "your-bing-verification-code",
    },
  },

  // App-specific metadata
  alternates: {
    canonical: "https://www.sculptvisions.in",
    languages: {
      "en-US": "https://www.sculptvisions.in",
      "en-GB": "https://www.sculptvisions.in",
    },
  },

  // Additional meta tags
  other: {
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "black-translucent",
    "apple-mobile-web-app-title": "SCULPT",
    "mobile-web-app-capable": "yes",
    "msapplication-TileColor": "#101010",
    "msapplication-config": "/browserconfig.xml",
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <head>
        {/* Hero scale for large screens. The hero is laid out for a ~14" laptop
            (1512x900); bigger screens zoom the whole hero by the same factor,
            limited by width or height (whichever is tighter), with no upper cap.
            Runs before paint so the hero never jumps on load. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){function s(){var z=Math.max(1,Math.min(innerWidth/1512,innerHeight/900));document.documentElement.style.setProperty('--hero-zoom',String(z))}s();addEventListener('resize',s)})();`,
          }}
        />
        {/* Canonical Link */}
        <link rel="canonical" href="https://www.sculptvisions.in" />

        {/* Preload critical fonts — eliminates render-blocking on mobile */}
        <link rel="preload" as="font" href="/fonts/HelveticaNeue.woff2" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" as="font" href="/fonts/HelveticaNeue-Medium.woff2" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" as="font" href="/fonts/HelveticaNeue-Bold.woff2" type="font/woff2" crossOrigin="anonymous" />

        {/* DNS prefetch for third-party services */}
        <link rel="preconnect" href="https://app.cal.com" />
        <link rel="dns-prefetch" href="https://app.cal.com" />
        <link rel="dns-prefetch" href="https://va.vercel-scripts.com" />
        <link rel="dns-prefetch" href="https://vercel.live" />
        <link rel="dns-prefetch" href="https://snap.licdn.com" />

        {/* Enhanced JSON-LD Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "@id": "https://www.sculptvisions.in/#organization",
                  name: "SCULPT",
                  alternateName: "SCULPT Agency",
                  url: "https://www.sculptvisions.in",
                  logo: {
                    "@type": "ImageObject",
                    "@id": "https://www.sculptvisions.in/#logo",
                    url: "https://www.sculptvisions.in/images/sculpt_logo.webp",
                    contentUrl: "https://www.sculptvisions.in/images/sculpt_logo.webp",
                    width: 512,
                    height: 512,
                    caption: "SCULPT Logo"
                  },
                  image: {
                    "@type": "ImageObject",
                    "@id": "https://www.sculptvisions.in/#image",
                    url: "https://www.sculptvisions.in/images/s_banner.webp",
                    contentUrl: "https://www.sculptvisions.in/images/s_banner.webp",
                    width: 1200,
                    height: 630,
                    caption: "SCULPT - App Development Agency"
                  },
                  description: "SCULPT is a premium software development agency specializing in mobile app development, web development, and AI tools.",
                  slogan: "Chiseling Visions into Apps",
                  foundingDate: "2024",
                  foundingLocation: {
                    "@type": "Place",
                    name: "Delhi, India"
                  },
                  founder: {
                    "@type": "Person",
                    name: "Arijit Paul",
                    jobTitle: "Founder & Lead Developer",
                    url: "https://www.sculptvisions.in"
                  },
                  contactPoint: {
                    "@type": "ContactPoint",
                    telephone: "+91-9650639071",
                    email: "contact@sculpt.work",
                    contactType: "Customer Service",
                    availableLanguage: ["English", "Hindi"],
                    areaServed: "Worldwide"
                  },
                  address: {
                    "@type": "PostalAddress",
                    addressRegion: "Delhi",
                    addressCountry: "India"
                  },
                  sameAs: [
                    "https://www.linkedin.com/company/sculptvisions",
                    "https://instagram.com/sculptvisions",
                    "https://www.fiverr.com/arijitpaulll",
                    "https://www.upwork.com/agencies/sculpt"
                  ],
                  knowsAbout: [
                    "Mobile App Development",
                    "Web Development",
                    "AI Development",
                    "Flutter Development",
                    "React Native",
                    "Next.js",
                    "UI/UX Design",
                    "Custom Software Solutions"
                  ],
                  serviceArea: {
                    "@type": "Place",
                    name: "Worldwide"
                  }
                },
                {
                  "@type": "WebSite",
                  "@id": "https://www.sculptvisions.in/#website",
                  url: "https://www.sculptvisions.in",
                  name: "SCULPT - App Development Agency",
                  description: "Premium development agency for mobile app development, web development, and AI solutions.",
                  publisher: {
                    "@id": "https://www.sculptvisions.in/#organization"
                  },
                  potentialAction: [
                    {
                      "@type": "SearchAction",
                      target: {
                        "@type": "EntryPoint",
                        urlTemplate: "https://www.sculptvisions.in/search?q={search_term_string}"
                      },
                      "query-input": "required name=search_term_string"
                    }
                  ],
                  inLanguage: "en-US"
                },
                {
                  "@type": "Service",
                  "@id": "https://www.sculptvisions.in/#service",
                  name: "App Development Services",
                  description: "Comprehensive mobile app development, web development, and AI solution services for businesses worldwide.",
                  provider: {
                    "@id": "https://www.sculptvisions.in/#organization"
                  },
                  serviceType: [
                    "Mobile App Development",
                    "Web Development",
                    "AI Development",
                    "UI/UX Design",
                    "Custom Software Development"
                  ],
                  areaServed: {
                    "@type": "Place",
                    name: "Worldwide"
                  },
                  hasOfferCatalog: {
                    "@type": "OfferCatalog",
                    name: "App Development Services",
                    itemListElement: [
                      {
                        "@type": "Offer",
                        itemOffered: {
                          "@type": "Service",
                          name: "Mobile App Development",
                          description: "Custom mobile app development for iOS and Android using Flutter and React Native"
                        }
                      },
                      {
                        "@type": "Offer",
                        itemOffered: {
                          "@type": "Service",
                          name: "Web Development",
                          description: "Modern web application development using Next.js, React, and other cutting-edge technologies"
                        }
                      },
                      {
                        "@type": "Offer",
                        itemOffered: {
                          "@type": "Service",
                          name: "AI Development",
                          description: "AI-powered applications and chatbots using OpenAI, custom ML models, and AI integrations"
                        }
                      }
                    ]
                  }
                },
                {
                  "@type": "ProfessionalService",
                  "@id": "https://www.sculptvisions.in/#professional-service",
                  name: "SCULPT Development Agency",
                  image: "https://www.sculptvisions.in/images/s_banner.webp",
                  description: "Expert app development agency providing custom software solutions, mobile apps, and AI tools for businesses worldwide.",
                  priceRange: "$3000-$50000",
                  address: {
                    "@type": "PostalAddress",
                    addressRegion: "Delhi",
                    addressCountry: "India"
                  },
                  geo: {
                    "@type": "GeoCoordinates",
                    latitude: "28.7041",
                    longitude: "77.1025"
                  },
                  url: "https://www.sculptvisions.in",
                  telephone: "+91-9650639071",
                  email: "contact@sculpt.work",
                  openingHoursSpecification: {
                    "@type": "OpeningHoursSpecification",
                    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
                    opens: "09:00",
                    closes: "18:00",
                    validFrom: "2024-01-01",
                    validThrough: "2026-12-31"
                  },
                  aggregateRating: {
                    "@type": "AggregateRating",
                    ratingValue: "4.9",
                    reviewCount: "50",
                    bestRating: "5",
                    worstRating: "1"
                  }
                },
                {
                  "@type": "BreadcrumbList",
                  "@id": "https://www.sculptvisions.in/#breadcrumbs",
                  itemListElement: [
                    {
                      "@type": "ListItem",
                      position: 1,
                      name: "Home",
                      item: "https://www.sculptvisions.in"
                    },
                    {
                      "@type": "ListItem",
                      position: 2,
                      name: "Projects",
                      item: "https://www.sculptvisions.in/#projects"
                    },
                    {
                      "@type": "ListItem",
                      position: 3,
                      name: "Contact",
                      item: "https://www.sculptvisions.in/#contact"
                    }
                  ]
                }
              ]
            }),
          }}
        />

        {/* FAQ Schema for LLM optimization */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: [
                {
                  "@type": "Question",
                  name: "What services does SCULPT provide?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "SCULPT provides comprehensive app development services including mobile app development for iOS and Android, web development using modern frameworks like Next.js and React, AI development and chatbot creation, UI/UX design, and custom software solutions. We work with clients through Fiverr, Upwork, or direct hire."
                  }
                },
                {
                  "@type": "Question", 
                  name: "How can I hire SCULPT for my project?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "You can hire SCULPT through multiple channels: 1) Find us on Fiverr as a top-rated app developer, 2) Connect with us on Upwork for larger projects, 3) Contact us directly through our website at sculptvisions.in for custom quotes and enterprise solutions, or 4) Book a consultation call to discuss your project requirements."
                  }
                },
                {
                  "@type": "Question",
                  name: "What technologies does SCULPT use for app development?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "SCULPT uses cutting-edge technologies including Flutter and React Native for mobile apps, Next.js and React for web development, OpenAI and custom AI models for AI solutions, Supabase and Firebase for backend services, and modern design tools for UI/UX. We choose the best technology stack for each project's specific requirements."
                  }
                },
                {
                  "@type": "Question",
                  name: "Does SCULPT work with startups and enterprise clients?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Yes, SCULPT works with clients of all sizes - from individual entrepreneurs and startups to large enterprises. We offer scalable solutions and flexible engagement models to match your budget and requirements, whether you need a simple MVP or a complex enterprise application."
                  }
                },
                {
                  "@type": "Question",
                  name: "What is SCULPT's project delivery timeline?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Most apps are launch-ready in about 30 days. As an AI-native agency we use AI throughout the build: your app is designed in week one, the backend works in week two, the full app is usable in week three, and a test build is on your phone in week four. Larger platforms with heavy AI or infrastructure take longer, and we give you an exact timeline during the consultation."
                  }
                }
              ]
            })
          }}
        />
        {/* SoftwareApplication + ItemList + Review schemas for E-E-A-T */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "ItemList",
                  "@id": "https://www.sculptvisions.in/#projects",
                  name: "SCULPT App Development Portfolio",
                  description: "8 live apps and websites shipped across 5 countries by the SCULPT development agency",
                  numberOfItems: 8,
                  itemListElement: [
                    { "@type": "ListItem", position: 1, name: "Charmify - AI Dating App", url: "https://www.sculptvisions.in/#projects" },
                    { "@type": "ListItem", position: 2, name: "Woque - Wellness App", url: "https://www.sculptvisions.in/#projects" },
                    { "@type": "ListItem", position: 3, name: "IoT Weather Integration - IoT Automation Platform", url: "https://www.sculptvisions.in/#projects" },
                    { "@type": "ListItem", position: 4, name: "Dakkapel Offerte - Roof Measurement App", url: "https://www.sculptvisions.in/#projects" },
                    { "@type": "ListItem", position: 5, name: "Funutrition - Nutrition App", url: "https://www.sculptvisions.in/#projects" },
                    { "@type": "ListItem", position: 6, name: "MelodAI - AI Music App", url: "https://www.sculptvisions.in/#projects" },
                    { "@type": "ListItem", position: 7, name: "ACENAVI - HR SaaS Website", url: "https://www.sculptvisions.in/#projects" },
                    { "@type": "ListItem", position: 8, name: "KLMATM Digital - Brand & Web Design", url: "https://www.sculptvisions.in/#projects" }
                  ]
                },
                {
                  "@type": "SoftwareApplication",
                  name: "Charmify",
                  applicationCategory: "SocialNetworkingApplication",
                  operatingSystem: "iOS, Android",
                  description: "AI-powered dating app built with Flutter and OpenAI, developed by SCULPT",
                  author: { "@id": "https://www.sculptvisions.in/#organization" },
                  aggregateRating: { "@type": "AggregateRating", ratingValue: "4.8", ratingCount: "120", bestRating: "5" }
                },
                {
                  "@type": "SoftwareApplication",
                  name: "Woque",
                  applicationCategory: "HealthApplication",
                  operatingSystem: "iOS, Android",
                  description: "Wellness and habit-tracking mobile app built with Flutter, developed by SCULPT",
                  author: { "@id": "https://www.sculptvisions.in/#organization" }
                },
                {
                  "@type": "SoftwareApplication",
                  name: "Funutrition",
                  applicationCategory: "HealthApplication",
                  operatingSystem: "iOS, Android",
                  description: "Gamified nutrition tracking app built with Flutter, developed by SCULPT",
                  author: { "@id": "https://www.sculptvisions.in/#organization" }
                },
                {
                  "@type": "SoftwareApplication",
                  name: "MelodAI",
                  applicationCategory: "MusicApplication",
                  operatingSystem: "iOS, Android",
                  description: "AI-generated music app using OpenAI audio models, developed by SCULPT",
                  author: { "@id": "https://www.sculptvisions.in/#organization" }
                },
                {
                  "@type": "Review",
                  author: { "@type": "Person", name: "Sarah M." },
                  reviewBody: "SCULPT delivered our app in under 60 days. The quality was exceptional, it launched on the App Store and immediately hit our download targets.",
                  reviewRating: { "@type": "Rating", ratingValue: "5", bestRating: "5" },
                  itemReviewed: { "@id": "https://www.sculptvisions.in/#professional-service" }
                },
                {
                  "@type": "Review",
                  author: { "@type": "Person", name: "James K." },
                  reviewBody: "Best development agency I've worked with. Professional, fast, and the final product exceeded my expectations.",
                  reviewRating: { "@type": "Rating", ratingValue: "5", bestRating: "5" },
                  itemReviewed: { "@id": "https://www.sculptvisions.in/#professional-service" }
                },
                {
                  "@type": "Review",
                  author: { "@type": "Person", name: "Priya R." },
                  reviewBody: "SCULPT built our Flutter app from scratch. The UI was stunning and the code quality meant zero post-launch bugs.",
                  reviewRating: { "@type": "Rating", ratingValue: "5", bestRating: "5" },
                  itemReviewed: { "@id": "https://www.sculptvisions.in/#professional-service" }
                }
              ]
            })
          }}
        />
      </head>
      <body className="bg-[#101010] text-[#EAEFFF] font-helvetica antialiased">
        <SmoothScroll />
        {/* Enhanced SEO Header Content for LLM Understanding */}
        <div style={{ display: "none" }} itemScope itemType="https://schema.org/Organization">
          <h1 itemProp="name">SCULPT - Premium App Development Agency</h1>
          <h2 itemProp="slogan">Expert Mobile App, Web Development & AI Solutions</h2>
          
          <div itemProp="description">
            <p>SCULPT is a leading software agency specializing in custom mobile app development, modern web applications, and innovative AI solutions. Our expert team of developers creates high-quality digital experiences for startups, SMEs, and enterprise clients worldwide.</p>
            
            <p>Services include: Flutter and React Native mobile app development, Next.js and React web development, OpenAI and custom AI integrations, UI/UX design, and full-stack software solutions. Available for hire through Fiverr, Upwork, or direct consultation.</p>
            
            <p>Founded by Arijit Paul in 2024, SCULPT has delivered successful projects across industries including dating apps, health and wellness applications, business utilities, and educational platforms. We pride ourselves on combining technical expertise with creative design to deliver exceptional digital products.</p>
          </div>

          <div itemProp="knowsAbout">
            Mobile App Development, iOS Development, Android Development, Flutter Development, React Native, Web Development, Next.js Development, React Development, AI Development, OpenAI Integration, Chatbot Development, UI/UX Design, Custom Software Development, Startup App Development, Enterprise Software Solutions, Freelance Development Services, Fiverr App Developer, Upwork Mobile Developer
          </div>

          <address itemProp="address" itemScope itemType="https://schema.org/PostalAddress">
            <span itemProp="addressLocality">Delhi</span>,
            <span itemProp="addressCountry">India</span>
          </address>

          <div itemProp="contactPoint" itemScope itemType="https://schema.org/ContactPoint">
            <meta itemProp="contactType" content="Customer Service" />
            <meta itemProp="telephone" content="+91-9650639071" />
            <meta itemProp="email" content="contact@sculpt.work" />
          </div>
        </div>

        <noscript>
          <img height="1" width="1" style={{ display: "none" }} alt="" src="https://px.ads.linkedin.com/collect/?pid=9450204&fmt=gif" />
        </noscript>

        <Suspense>
          {children}
          <Analytics />
        </Suspense>

        <Script
          id="linkedin-insight-tag"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              _linkedin_partner_id = "9450204";
              window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
              window._linkedin_data_partner_ids.push(_linkedin_partner_id);
              (function(l) {
                if (!l) { window.lintrk = function(a,b) { window.lintrk.q.push([a,b]) }; window.lintrk.q = []; }
                var s = document.getElementsByTagName("script")[0];
                var b = document.createElement("script");
                b.type = "text/javascript"; b.async = true;
                b.src = "https://snap.licdn.com/li.lms-analytics/insight.min.js";
                s.parentNode.insertBefore(b, s);
              })(window.lintrk);
            `,
          }}
        />
      </body>
    </html>
  )
}