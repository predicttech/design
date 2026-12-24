import type { Metadata } from "next"
import Link from "next/link"
import { LegalPage, ToConfirm } from "@/src/components/layout/legal-page"

export const metadata: Metadata = {
  title: "Terms",
  description:
    "The terms for using the Predict website, app, Predict X band, blood test and membership.",
}

// A plain-language draft. Facts only the company can settle are marked
// with ToConfirm; the whole page needs legal review before launch.
export default function TermsPage() {
  return (
    <LegalPage
      status="Draft for legal review · 24 Dec 2026"
      title="Terms"
      lead="The agreement between you and Predict when you use our website, app, the Predict X band, the Predict O blood test, Predict Plus or a Predict membership."
      sections={[
        {
          id: "about",
          title: "About these terms",
          body: (
            <>
              <p>
                These terms are between you and{" "}
                <ToConfirm>Predict’s registered company name and address</ToConfirm>.
                By using Predict, you agree to them.
              </p>
              <p>
                How we handle your information is set out in our{" "}
                <Link href="/privacy" className="text-[var(--pn-text-strong)] underline">
                  privacy notice
                </Link>
                .
              </p>
            </>
          ),
        },
        {
          id: "medical",
          title: "Predict is not medical care",
          body: (
            <>
              <p>
                Predict shows information about your muscles, movement and
                metabolic health. It does not diagnose, treat or prevent any
                disease, and it does not replace your doctor.
              </p>
              <ul>
                <li>Talk to a qualified clinician before changing treatment, medicine, diet or exercise because of something you see in Predict.</li>
                <li>Predict is not for emergencies. If you think you need urgent help, call your local emergency number.</li>
                <li>Features described as concepts or in development are not available yet and may change.</li>
              </ul>
            </>
          ),
        },
        {
          id: "account",
          title: "Your account",
          body: (
            <ul>
              <li>
                You need to be <ToConfirm>minimum age</ToConfirm> or older to
                create an account.
              </li>
              <li>Give us accurate details and keep them up to date.</li>
              <li>Keep your sign-in private. You are responsible for what happens in your account.</li>
              <li>You can delete your account at any time from the app.</li>
            </ul>
          ),
        },
        {
          id: "orders",
          title: "Orders and pre-orders",
          body: (
            <>
              <p>
                Prices, delivery estimates, and cancellation, return and refund
                terms are shown at checkout before you pay. The terms shown at
                checkout apply to that order.
              </p>
              <p>
                Pioneer Edition and other pre-orders ship once they are ready.
                We will tell you if a delivery estimate changes.
              </p>
            </>
          ),
        },
        {
          id: "band",
          title: "Using the Predict X band",
          body: (
            <ul>
              <li>Wear the band on a joint, the knee or the elbow, as shown in the instructions that come with it.</li>
              <li>Stop wearing it and talk to a doctor if your skin becomes red, sore or irritated.</li>
              <li>Follow the safety information in the box, including who should not use it.</li>
              <li>Don’t open, repair or modify the band. Doing so can make it unsafe.</li>
            </ul>
          ),
        },
        {
          id: "membership",
          title: "Membership",
          body: (
            <p>
              What a membership includes, what it costs, how often you are
              billed and how to cancel are shown before you join. Those details
              form part of these terms.
            </p>
          ),
        },
        {
          id: "data",
          title: "Your information",
          body: (
            <p>
              Your reports, readings and logs stay yours. You allow us to use
              them only to run Predict for you, as described in the{" "}
              <Link href="/privacy" className="text-[var(--pn-text-strong)] underline">
                privacy notice
              </Link>
              .
            </p>
          ),
        },
        {
          id: "use",
          title: "Fair use",
          body: (
            <ul>
              <li>Use Predict only for yourself, or for someone who has agreed to it.</li>
              <li>Don’t try to break, overload or get around the security of our services.</li>
              <li>Don’t copy, resell or reverse engineer the app, the band or its software.</li>
            </ul>
          ),
        },
        {
          id: "ip",
          title: "Our content",
          body: (
            <p>
              The Predict name, logo, designs, software and content belong to
              Predict or the people who licensed them to us. Using Predict
              doesn’t give you any rights to them beyond using the service.
            </p>
          ),
        },
        {
          id: "liability",
          title: "Responsibility",
          body: (
            <p>
              We work to keep Predict accurate and available, but readings can
              be affected by fit, movement and skin contact, and the service may
              sometimes be unavailable. As far as the law allows, we are not
              responsible for losses that come from relying on Predict instead
              of medical advice. Nothing in these terms limits rights you have
              under consumer law.
            </p>
          ),
        },
        {
          id: "changes",
          title: "Changes and ending",
          body: (
            <p>
              We may update these terms. If a change matters, we will tell you
              before it applies. You can stop using Predict at any time. We may
              suspend an account that breaks these terms.
            </p>
          ),
        },
        {
          id: "law",
          title: "Law and contact",
          body: (
            <>
              <p>
                These terms are governed by the laws of India. Disputes go to
                the courts of <ToConfirm>city</ToConfirm>.
              </p>
              <p>
                Questions: <ToConfirm>Email to be added</ToConfirm>
              </p>
            </>
          ),
        },
      ]}
    />
  )
}
