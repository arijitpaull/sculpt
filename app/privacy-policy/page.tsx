import Link from "next/link"
import LegalPage, { LegalSection } from "@/components/legal-page"
import { siteConfig } from "@/data/site-config"

export const metadata = {
  title: "Privacy Policy",
  description:
    "What SCULPT collects when you contact us, book a call or work with us, who it is shared with, and how to ask for it to be corrected or deleted.",
  alternates: {
    canonical: "https://www.sculptvisions.in/privacy-policy",
  },
}

const email = siteConfig.contact.supportEmail

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      intro={
        <p>
          SCULPT is an app and web development studio based in Delhi, India. This policy explains what we collect when
          you visit this website, send us a project request, book a call or work with us, and what happens to it. The
          short version: we only collect what we need to talk to you about your project and deliver it, we never sell
          it, and we do not run advertising trackers.
        </p>
      }
    >
      <LegalSection title="1. Who is responsible for your information">
        <p>
          SCULPT (&ldquo;we&rdquo;, &ldquo;us&rdquo;) decides how the information described here is used. You can reach us
          about anything in this policy at <a href={`mailto:${email}`}>{email}</a>.
        </p>
      </LegalSection>

      <LegalSection title="2. What we collect">
        <p>
          <strong>What you give us.</strong> When you fill in a form on this site, we receive what you type into it.
          Depending on the form, that is:
        </p>
        <ul>
          <li>your name, email address, phone number with country code and, if you add it, your company name;</li>
          <li>
            details about your project: what you want built, the platforms, the features you need, existing designs or
            code, references and competitors, your timeline, and your budget, currency or chosen package.
          </li>
        </ul>
        <p>
          When you book a call, the booking is made through Cal.com, and it collects your name, email address, the
          time you pick and anything you write in the notes. When you email us or message us on WhatsApp, we receive
          what you send.
        </p>
        <p>
          <strong>Voice dictation.</strong> The project inquiry form has an optional Speak button. It uses your
          browser&apos;s built-in speech recognition, so your audio is handled by your browser and its provider (for
          example Google in Chrome or Apple in Safari), not by us. We never receive a recording, only the text that
          ends up in the form when you submit it.
        </p>
        <p>
          <strong>What is collected automatically.</strong> We use Vercel Web Analytics to count page views. It works
          without cookies and reports in aggregate: pages visited, the site that referred you, device and browser type,
          and country. It does not identify you or follow you across other websites. Our hosting provider, Vercel, also
          keeps short-lived server logs, including IP addresses, to run the site and protect it from abuse.
        </p>
        <p>
          <strong>When you become a client.</strong> During a project we also handle what you share to get the work
          done, such as files, brand assets, content, and access to accounts like your app store, hosting or
          analytics, plus the billing details needed to invoice you.
        </p>
      </LegalSection>

      <LegalSection title="3. How we use it">
        <ul>
          <li>to reply to you and send an automatic confirmation that your request arrived;</li>
          <li>to understand your project before a call, so we can tell early whether we are a good fit;</li>
          <li>to schedule and run calls, prepare proposals and deliver the work you hire us for;</li>
          <li>to invoice you and keep the records that tax and accounting law require;</li>
          <li>to keep this website secure and understand, in aggregate, which pages are useful.</li>
        </ul>
        <p>
          We do not sell your information, share it with advertisers, or add you to a marketing list. If we ever want
          to send you something unrelated to your enquiry or project, we will ask first.
        </p>
      </LegalSection>

      <LegalSection title="4. Who we share it with">
        <p>We use a small number of providers to run the site and the business. Each one only gets what it needs:</p>
        <ul>
          <li>
            <strong>Vercel</strong> hosts this website and provides the page-view analytics described above.
          </li>
          <li>
            <strong>Resend</strong> delivers form submissions to our inbox and sends your confirmation email.
          </li>
          <li>
            <strong>Google</strong> provides the email inbox where those submissions arrive.
          </li>
          <li>
            <strong>Cal.com</strong> handles call bookings, under its own privacy policy.
          </li>
          <li>
            <strong>WhatsApp (Meta)</strong> carries any messages you choose to send us there.
          </li>
          <li>
            Banks and payment providers process payments. We never see or store your full card details.
          </li>
          <li>
            If you hire us through <strong>Fiverr</strong> or <strong>Upwork</strong>, that platform also holds your
            information under its own policy.
          </li>
        </ul>
        <p>
          We will also disclose information if the law requires it, or if it is needed to protect our rights or
          someone&apos;s safety.
        </p>
      </LegalSection>

      <LegalSection title="5. Cookies">
        <p>
          This website does not set advertising or tracking cookies, and our analytics work without cookies. When you
          open the booking calendar, it loads from Cal.com, which may set the cookies its scheduler needs to work.
        </p>
      </LegalSection>

      <LegalSection title="6. Where your information is stored">
        <p>
          We are based in India, and several of our providers store data on servers in other countries, including the
          United States. Wherever it is stored, we rely on providers that protect it with industry-standard security.
        </p>
      </LegalSection>

      <LegalSection title="7. How long we keep it">
        <ul>
          <li>
            Requests that do not turn into a project stay in our inbox so we can follow up later, and we delete them
            whenever you ask.
          </li>
          <li>
            Client records are kept for as long as we work together, and invoices and payment records for as long as
            tax and accounting law requires.
          </li>
          <li>Account access you give us for a project is removed or handed back when the project ends.</li>
        </ul>
      </LegalSection>

      <LegalSection title="8. Data inside the products we build">
        <p>
          When we build or maintain an app or website for a client, the client decides what data their product
          collects from its own users. We only work with that data as needed to build, test and maintain the product,
          following the client&apos;s instructions. Users of those products should contact the client about their data.
        </p>
      </LegalSection>

      <LegalSection title="9. Testimonials and case studies">
        <p>
          We publish client reviews, video testimonials, names and project work only with the client&apos;s
          permission. If you appear on this site and want something changed or removed, email us and we will take care
          of it.
        </p>
      </LegalSection>

      <LegalSection title="10. Your rights">
        <p>
          You can ask us at any time to show you what we hold about you, correct it, delete it, or stop using it for a
          particular purpose. Where you gave consent, you can withdraw it. These rights apply under India&apos;s
          Digital Personal Data Protection Act, 2023, and, if you are in the EU, UK or another region with similar
          laws, under those laws too.
        </p>
        <p>
          Email <a href={`mailto:${email}`}>{email}</a> and we will reply within 30 days. If you are not happy with our
          answer, you can complain to the data protection authority where you live.
        </p>
      </LegalSection>

      <LegalSection title="11. Security">
        <p>
          The whole site runs over encrypted connections, and only the people working on your project can see your
          information. No system is perfectly secure, but if
          something goes wrong that affects your information, we will tell you promptly.
        </p>
      </LegalSection>

      <LegalSection title="12. Children">
        <p>
          This website and our services are meant for businesses and adults. We do not knowingly collect information
          from anyone under 18.
        </p>
      </LegalSection>

      <LegalSection title="13. Changes to this policy">
        <p>
          If we change how we handle information, we will update this page and the date at the top. For changes that
          matter, we will also tell current clients directly.
        </p>
      </LegalSection>

      <LegalSection title="14. Contact">
        <p>
          Questions, requests or complaints about privacy go to <a href={`mailto:${email}`}>{email}</a>. You can also
          read our <Link href="/terms-and-conditions">Terms &amp; Conditions</Link>.
        </p>
      </LegalSection>
    </LegalPage>
  )
}
