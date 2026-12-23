// Copy that /landing-pages shows on the page AND in its structured data,
// kept in one place so the two can never disagree.

export const LANDING_URL = "https://www.sculptvisions.in/landing-pages"

export const landingPrice = { min: 700, max: 1200, currency: "USD" }
export const priceRange = `$${landingPrice.min}–$${landingPrice.max.toLocaleString("en-US")}`

export const included: { item: string; note: string }[] = [
  { item: "Custom animated design", note: "Phone and desktop" },
  { item: "Call booking", note: "Straight to your inbox" },
  { item: "SEO", note: "Ready for Google" },
  { item: "Launch", note: "On your own domain" },
]

export const faqs: { q: string; a: string }[] = [
  {
    q: "How much does a landing page cost?",
    a: `${priceRange}. We agree the exact price with you on a call before any work starts. It covers the design, the build, five rounds of changes, call booking, SEO and launch.`,
  },
  {
    q: "How long does it take to build a landing page?",
    a: "Up to 7 days from your kickoff call, including your changes. To hit that we need your logo, photos and feedback without long gaps.",
  },
  {
    q: "Can you make a website like one I found online?",
    a: "Yes, that is the best way to start. Send us the link and tell us what you like about it. We design a new site in that spirit with your brand, your words and your photos. It will feel close to what you loved without being a copy.",
  },
  {
    q: "Is this an AI website builder?",
    a: "No. You talk to a person from the first call to launch. Our designers and developers use AI to work faster, which is how a custom animated website fits into 7 days at this price. You never write a prompt or buy credits.",
  },
  {
    q: "Are there any hidden charges?",
    a: "No. The price we agree is the price you pay for everything on the list. Your domain name, and any paid hosting or tools you choose, are billed to you directly by the company that provides them, in your own account.",
  },
  {
    q: "Do you maintain the website after it is live?",
    a: "It is yours to run. If you would like us to look after it, there is an optional maintenance plan. It runs for 1 year at a monthly fee based on the price of your website, and the first month is free. We tell you the exact fee before you decide.",
  },
  {
    q: "Do I own the website?",
    a: "Yes. Once the final payment clears, the design and the code are yours.",
  },
]
