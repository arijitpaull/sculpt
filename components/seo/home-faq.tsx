import { StructuredData } from "@/components/seo/structured-data"

// The home page's FAQ, for search and AI engines. Only the home page renders it:
// a page with its own FAQ must not carry a second one.
const faq = {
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
}

export default function HomeFaq() {
  return <StructuredData data={faq} />
}
