import Link from "next/link"
import LegalPage, { LegalSection } from "@/components/legal-page"
import { siteConfig } from "@/data/site-config"

export const metadata = {
  title: "Terms & Conditions",
  description:
    "How working with SCULPT works: proposals, the Blueprint, payments, ownership of your code, app store launches, support, maintenance plans and the rules for using this website.",
  alternates: {
    canonical: "https://www.sculptvisions.in/terms-and-conditions",
  },
}

const email = siteConfig.contact.supportEmail

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms & Conditions"
      updated="23 December 2026"
      intro={
        <p>
          These terms cover your use of this website and the services SCULPT provides: designing, building, launching
          and maintaining apps and websites. Every project also gets a written proposal. If your proposal or a signed
          agreement says something different from these terms, the proposal or agreement wins.
        </p>
      }
    >
      <LegalSection title="1. Using this website">
        <p>
          The content here is for general information. Prices shown as &ldquo;from&rdquo; are starting points, and slot
          availability and timelines are estimates, not offers. Your proposal sets the real price and dates.
        </p>
        <p>
          Please don&apos;t misuse the site: no attempts to break it, overload it, scrape it at scale, or send spam or
          harmful content through the forms. The design, copy, logo and case studies on this site belong to SCULPT or
          to the clients who allowed us to show them, and may not be copied without permission.
        </p>
      </LegalSection>

      <LegalSection title="2. Enquiries and calls">
        <p>
          Sending a project request or booking a call does not create a contract or commit either of us to anything.
          The details you share help us prepare, and we may decide a project is not the right fit for us.
        </p>
      </LegalSection>

      <LegalSection title="3. The Blueprint and your proposal">
        <p>
          Projects start with a Blueprint, a paid discovery sprint where we define the product, its users, features
          and timeline. If you go ahead with the build, the full Blueprint fee is credited towards it.
        </p>
        <p>
          The proposal that follows is fixed-scope and fixed-price: the number in it is the final price for the scope
          it describes, with no hidden fees. Anything beyond that scope is a change request. We quote it separately,
          and work on it starts only once you approve it in writing. Email counts.
        </p>
      </LegalSection>

      <LegalSection title="4. Payments">
        <ul>
          <li>
            <strong>50% advance.</strong> This confirms your project and reserves your slot in our build queue.
          </li>
          <li>
            <strong>25% at the mid-project milestone.</strong> Your proposal says what that milestone is.
          </li>
          <li>
            <strong>25% final payment.</strong> This is due when the work is finished, before handoff.
          </li>
          <li>Maintenance after launch is separate and optional. Section 11 explains how it is billed.</li>
          <li>
            Our fees do not include third-party costs such as Apple and Google developer accounts, hosting, domains,
            paid APIs, AI usage or other subscriptions. These are billed to accounts in your name wherever possible,
            so you own them.
          </li>
          <li>Taxes and bank or transfer charges are added where they apply.</li>
          <li>
            If a payment is overdue, we may pause work until it is settled. Timelines move by the length of the pause.
          </li>
          <li>
            The advance covers the work we schedule and start for you, so it is not refundable once work has begun,
            unless your proposal says otherwise.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="5. What we need from you">
        <p>
          To keep the project on time, we need prompt feedback and approvals, the content and assets the product
          needs, and access to the accounts we build on. You confirm that you have the right to use everything you
          give us, and that the product, its content and how it handles its users&apos; data comply with the laws that
          apply to your business. If we are waiting on you, the timeline moves accordingly.
        </p>
      </LegalSection>

      <LegalSection title="6. Design, development and timelines">
        <p>
          We design every screen in Figma and you approve the designs before development starts. Changes to approved
          designs are change requests. During development we send weekly progress updates. The timelines we give are
          our best honest estimates and we work hard to meet them, but they can shift with scope changes, feedback
          delays or third-party review times.
        </p>
      </LegalSection>

      <LegalSection title="7. Taking over existing products">
        <p>
          Much of our work is redesigning, rebuilding or extending apps and websites someone else started. In those
          projects we are responsible for the work we do, not for the existing code, design or infrastructure we
          inherit. Problems we find in it are reported to you, and fixing them is quoted as part of the scope or as a
          change request.
        </p>
      </LegalSection>

      <LegalSection title="8. Launch and app store review">
        <p>
          We handle App Store and Google Play submissions, hosting setup, domains and go-live. Apple and Google make
          the final call on approvals and set their own review times. We cannot guarantee approval or a launch date,
          but if a store rejects the build for something in our scope, we fix it and resubmit at no extra cost.
        </p>
      </LegalSection>

      <LegalSection title="9. Who owns the work">
        <ul>
          <li>
            Once the final payment clears, you own the custom code, designs and other deliverables we made for your
            project, with no strings attached. Until then, they remain ours.
          </li>
          <li>
            Our own reusable tools, components and know-how stay ours, and you get a permanent, royalty-free license
            to use them as part of your product. Open-source software stays under its own license.
          </li>
          <li>
            We may show the finished work in our portfolio, case studies and marketing, unless we have agreed in
            writing to keep it private. We never publish your confidential information.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="10. Confidentiality">
        <p>
          We keep your business information, plans, code and data confidential. We use them only to do your project
          and share them only with the people and providers who need them for it. We are happy to sign an NDA before
          you share anything sensitive.
        </p>
      </LegalSection>

      <LegalSection title="11. Support after launch and maintenance plans">
        <p>
          Every build includes 30 days of free support after handoff, covering bugs in the work we delivered. New
          features and changes are not included.
        </p>
        <p>
          After that, you can choose a maintenance plan, which covers bug fixes, performance monitoring and new
          feature releases. It works like this:
        </p>
        <ul>
          <li>The plan is a 1-year contract, billed monthly.</li>
          <li>The first month is free.</li>
          <li>
            The monthly fee is up to 20% of your project price. It starts from $250 a month for apps and SaaS
            platforms, and from $100 a month for landing pages and websites.
          </li>
          <li>
            Your exact fee, what is covered and the notice needed to end the plan are set out in your maintenance
            agreement before you sign up.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="12. Third-party services">
        <p>
          The products we build rely on outside services such as app stores, hosting, databases, payment processors
          and AI providers. We choose them carefully, but we are not responsible for their outages, policy changes or
          price changes.
        </p>
      </LegalSection>

      <LegalSection title="13. Our responsibility">
        <p>
          We do the work with reasonable skill and care and to the standard described in your proposal. We cannot
          promise business results such as downloads, revenue or rankings, because those depend on many things outside
          our control.
        </p>
        <p>
          As far as the law allows, our total liability for any claim connected to a project is limited to the fees
          you paid us for that project. We are not liable for indirect losses such as lost profits, lost data or lost
          business opportunities. Nothing in these terms limits liability that cannot be limited by law.
        </p>
      </LegalSection>

      <LegalSection title="14. Ending a project">
        <p>
          Either of us can end a project by giving written notice. You pay for the work done up to that point, and we
          hand over everything you have paid for. If we end a project without good reason, we refund the part of your
          payments that covers work we did not do.
        </p>
      </LegalSection>

      <LegalSection title="15. Freelance platforms">
        <p>
          If you hire us through Fiverr, Upwork or another platform, that platform&apos;s terms on payments, refunds and
          disputes apply to the project alongside these terms.
        </p>
      </LegalSection>

      <LegalSection title="16. Governing law">
        <p>
          These terms are governed by the laws of India. If a dispute comes up, we will first try to settle it by
          talking. If that fails, the courts of New Delhi, India will have jurisdiction.
        </p>
      </LegalSection>

      <LegalSection title="17. Changes and contact">
        <p>
          We may update these terms from time to time. The version on this page applies to new projects from the date
          at the top, and the terms in your signed proposal continue to apply to an existing project. Questions go to{" "}
          <a href={`mailto:${email}`}>{email}</a>. How we handle personal information is covered in our{" "}
          <Link href="/privacy-policy">Privacy Policy</Link>.
        </p>
      </LegalSection>
    </LegalPage>
  )
}
