import { CheckCircle2 } from "lucide-react";
import { PublicPageHero } from "@/components/public/PublicPageHero";
import { SectionHeading } from "@/components/common/SectionHeading";

const STEPS = [
  { title: "Create an account", text: "Register as an individual or corporate account and complete a short onboarding." },
  { title: "Register your vehicle", text: "Enter vehicle details manually, scan a QR code or upload a document to pre-fill information." },
  { title: "Scan QR codes or upload documents", text: "Use the camera scanner where QR codes exist, or upload PDFs and images instead." },
  { title: "Review extracted information", text: "Check and edit any information that was scanned or entered before saving." },
  { title: "Save your vehicle information", text: "Vehicle records and documents are stored together in your account." },
  { title: "Select a subscription", text: "Choose an individual or corporate plan with a monthly or annual billing cycle." },
  { title: "Receive advance expiry notifications", text: "Get reminded before documents expire at configurable intervals." },
  { title: "Renew documents and update records", text: "Haverity HVHY renews the document for you and updates the expiry date, while the previous version is retained in history." },
];

export default function HowItWorksPage() {
  return (
    <div>
      <PublicPageHero
        title="From sign-up to a compliant fleet"
        description="The Haverity HVHY journey is designed to be simple, transparent and centred on document expiration monitoring."
      />

      <section className="py-16 sm:py-20">
        <div className="container-page">
          <SectionHeading
            title="Eight clear steps"
            description="You can skip non-essential steps during onboarding and complete them later from your dashboard."
          />
          <ol className="mt-10 grid gap-5 sm:grid-cols-2">
            {STEPS.map((step, index) => (
              <li key={step.title} className="relative flex gap-4 rounded-xl border border-border bg-white p-5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy text-sm font-bold text-white">
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-display text-base font-semibold text-navy">{step.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-y border-border bg-white py-16 sm:py-20">
        <div className="container-page">
          <div className="mx-auto max-w-3xl">
            <SectionHeading
              align="left"
              title="Not every document has a QR code"
              description="We do not assume that every document contains a QR code, or that every code contains complete vehicle information."
            />
            <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
              {[
                "A scanned code may contain a URL, plain text or structured data.",
                "Available information is displayed exactly as found — never fabricated.",
                "If scanning fails or data is incomplete, you can upload the document.",
                "Manual entry is always available as a fallback.",
              ].map((text) => (
                <li key={text} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
