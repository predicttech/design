import type { Metadata } from "next"
import Link from "next/link"
import { LegalPage, ToConfirm } from "@/src/components/layout/legal-page"

export const metadata: Metadata = {
  title: "Privacy notice",
  description:
    "What Predict collects, why, which companies receive it, how long we keep it and your rights.",
}

// From the app's privacy notice (draft for approval, 26 Nov 2026), with the
// website's own forms and storage added.
const companies = [
  {
    name: "Amazon Web Services",
    what: "What passes between your phone and Predict",
    why: "To run the app",
    where: "India (Mumbai)",
  },
  {
    name: "Supabase",
    what: "Everything in your account, report files and photos included",
    why: "To store it",
    where: "India (Mumbai)",
  },
  {
    name: "Google, on Vertex AI",
    what: "Your message, and what it needs from your record. Only after you say yes to Predict AI",
    why: "To answer you",
    where: "India (Mumbai)",
  },
  {
    name: "Claude, on Amazon Bedrock",
    what: "The same as Google, on Vertex AI. Only after you say yes to Predict AI",
    why: "To answer you",
    where: "India (Mumbai)",
  },
  {
    name: "Google, Gemini for food photos",
    what: "Meal and label photos you send",
    why: "To read the food",
    where: "Place to confirm",
  },
  {
    name: "Google, sign-in",
    what: "That you signed in to Predict, and when. Only if you sign in with Google",
    why: "To sign you in",
    where: "Outside India",
  },
  {
    name: "Apple, sign-in",
    what: "That you signed in to Predict, and when. Only if you sign in with Apple",
    why: "To sign you in",
    where: "Place to confirm",
  },
  {
    name: "Google, phone notifications",
    what: "Your phone’s notification code and a line with no health value",
    why: "To send you a notification",
    where: "Outside India",
  },
  {
    name: "Meta, WhatsApp",
    what: "Your number and the message",
    why: "To send your code, and reminders or come-back messages if you turn them on",
    where: "Outside India",
  },
]

export default function PrivacyPage() {
  return (
    <LegalPage
      status="Draft for approval · 26 Nov 2026"
      title="Privacy notice"
      lead="What we collect, why we use it, every company that receives it, how long we keep it and what you can ask us to do. Written to be read in a few minutes."
      sections={[
        {
          id: "collect",
          title: "What we collect",
          body: (
            <>
              <p>
                <strong>In the app:</strong> your name, number and birth date.
                Reports you add. Readings and logs, if you add them.
              </p>
              <p>
                <strong>On this website:</strong> only what you type into a
                form.
              </p>
              <ul>
                <li>The waitlist asks for your phone number.</li>
                <li>
                  Registration asks for your name, email, role, phone number
                  and category.
                </li>
                <li>
                  Checkout asks for your name, email, phone number and delivery
                  address.
                </li>
              </ul>
            </>
          ),
        },
        {
          id: "use",
          title: "Why we use it",
          body: (
            <>
              <p>
                To find your test, keep your reports and explain them. Anything
                more asks you first.
              </p>
              <p>
                What you send through the website is used to contact you about
                the waitlist or your registration, and to deliver your order.
              </p>
            </>
          ),
        },
        {
          id: "companies",
          title: "Who receives it",
          body: (
            <>
              <p>Each company, what it gets, and why.</p>
              <ul className="!list-none !gap-5 !pl-0">
                {companies.map((company) => (
                  <li
                    key={company.name}
                    className="flex flex-col gap-0.5 border-t border-[var(--pn-divider)] pt-4 !pl-0"
                  >
                    <strong>{company.name}</strong>
                    <span>{company.what}</span>
                    <span>{company.why}</span>
                    <span className="text-[var(--pn-text-strong)]">
                      {company.where}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          ),
        },
        {
          id: "cookies",
          title: "Cookies and storage",
          body: (
            <>
              <p>
                This website does not use advertising or analytics cookies.
              </p>
              <p>
                It saves one thing in your browser: whether you chose the light
                or dark theme, so the site looks the same next time. You can
                clear it at any time in your browser settings.
              </p>
            </>
          ),
        },
        {
          id: "keep",
          title: "How long we keep it",
          body: (
            <p>
              Until you delete your account, plus 30 days to undo. Your clinic’s
              record, its contact details for you and your consent record stay,
              unlinked.
            </p>
          ),
        },
        {
          id: "rights",
          title: "Your rights",
          body: (
            <p>
              See, correct, erase, withdraw, nominate. Complain to us, or to the
              Data Protection Board of India.
            </p>
          ),
        },
        {
          id: "contact",
          title: "Grievance contact",
          body: (
            <>
              <p>
                Founder, Predict. <ToConfirm>Email to be added</ToConfirm>
              </p>
              <p>
                See also our <Link href="/terms" className="text-[var(--pn-text-strong)] underline">terms</Link>.
              </p>
            </>
          ),
        },
      ]}
    />
  )
}
