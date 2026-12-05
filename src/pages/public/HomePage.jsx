import { Link } from "react-router-dom";
import {
  ArrowRight,
  BellRing,
  Building2,
  CalendarClock,
  Car,
  CheckCircle2,
  FileCheck2,
  FileText,
  QrCode,
  ShieldCheck,
  UserRound,
  Wrench,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SectionHeading } from "@/components/common/SectionHeading";
import { ProductPreview } from "@/components/dashboard/ProductPreview";
import { PLAN_CATALOG } from "@/constants/plans";
import { FAQ_ITEMS } from "@/constants/faq";
import { formatCurrency } from "@/utils/format";
import { cn } from "@/utils/cn";

const VALUE_PROPS = [
  { icon: CalendarClock, title: "Expiry-first tracking", text: "Every document ranked by urgency." },
  { icon: BellRing, title: "Advance reminders", text: "30, 14, 7 and 3 days before expiry." },
  { icon: Car, title: "Multi-vehicle", text: "Manage personal or company fleets." },
  { icon: ShieldCheck, title: "Stay compliant", text: "Avoid fines from lapsed documents." },
];

const STEPS = [
  { icon: UserRound, title: "Create an account", text: "Choose individual or corporate and complete a short onboarding." },
  { icon: Car, title: "Register your vehicle", text: "Add vehicle details manually, by QR scan or document upload." },
  { icon: FileCheck2, title: "Add documents", text: "Store certificates, insurance, licences and permits." },
  { icon: BellRing, title: "Get reminded", text: "Receive reminders before each document expires." },
];

const FEATURES = [
  { icon: QrCode, title: "QR document scanning", text: "Scan document QR codes and pre-fill available vehicle information. Fall back to manual entry when needed." },
  { icon: FileText, title: "Document vault", text: "Keep every vehicle document organised by category, with version history on renewal." },
  { icon: CalendarClock, title: "Expiry monitoring", text: "Automatic day counts, colour-coded statuses and configurable expiration thresholds." },
  { icon: BellRing, title: "Advance notifications", text: "In-app reminders at 30, 14, 7 and 3 days, with email and SMS preferences." },
  { icon: Wrench, title: "Maintenance reminders", text: "Track servicing, tyres, brakes, battery and oil changes alongside documents." },
  { icon: ShieldCheck, title: "Verification status", text: "See which documents are verified, pending review or need correction." },
];

const DOC_CARDS = [
  { label: "Roadworthiness", status: "Expiring in 5 days", tone: "warning" },
  { label: "Vehicle Insurance", status: "Expired 12 days ago", tone: "danger" },
  { label: "Vehicle Licence", status: "Valid · 122 days left", tone: "success" },
  { label: "Hackney Permit", status: "Pending verification", tone: "info" },
];

const REMINDERS = [
  { day: "30 days", text: "Early notice to plan renewal." },
  { day: "14 days", text: "Reminder to gather requirements." },
  { day: "7 days", text: "Urgent reminder before deadline." },
  { day: "3 days", text: "Final warning to avoid fines." },
  { day: "Expiry day", text: "Alert that the document has lapsed." },
];

export default function HomePage() {
  const previewPlans = ["individual-starter", "individual-professional", "corporate-business"]
    .map((id) => PLAN_CATALOG.find((plan) => plan.id === id))
    .filter(Boolean);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border bg-white">
        <div className="absolute inset-0 hero-grid opacity-60" />
        <div className="container-page relative grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-navy sm:text-5xl lg:text-[3.4rem]">
              Stay Ahead of Every Vehicle Document Expiry.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground">
              Manage your vehicle documents, receive timely renewal reminders and keep your vehicles
              compliant with Haverity HVHY.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button size="lg" variant="accent" asChild>
                <Link to="/register">
                  Get Started <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/how-it-works">Explore How It Works</Link>
              </Button>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              No card required · Cancel anytime
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-success" /> Document expiry monitoring</span>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-success" /> Individual & corporate</span>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-success" /> QR scanning</span>
            </div>
          </div>
          <div className="lg:pl-6">
            <ProductPreview />
          </div>
        </div>
      </section>

      {/* Value props */}
      <section className="border-b border-border bg-background">
        <div className="container-page grid gap-4 py-8 sm:grid-cols-2 lg:grid-cols-4">
          {VALUE_PROPS.map((item) => (
            <div key={item.title} className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
                <item.icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-navy">{item.title}</p>
                <p className="text-xs text-muted-foreground">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Problem / solution */}
      <section className="py-16 sm:py-20">
        <div className="container-page">
          <SectionHeading
            title="Missed renewals cost time, money and peace of mind"
            description="Vehicle documents expire quietly. When they lapse, owners face fines, penalties, failed inspections and avoidable administrative stress."
          />
          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <Card className="border-destructive/20">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 text-destructive">
                  <XCircle className="h-5 w-5" />
                  <h3 className="font-display text-lg font-semibold">Without Haverity HVHY</h3>
                </div>
                <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
                  {[
                    "Expiry dates scattered across paper files and phones.",
                    "Renewals remembered only when it is already too late.",
                    "Fines and penalties from expired roadworthiness or insurance.",
                    "No clear view of a company fleet's compliance status.",
                  ].map((text) => (
                    <li key={text} className="flex items-start gap-2.5">
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive/70" />
                      {text}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
            <Card className="border-success/20">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 text-accent">
                  <ShieldCheck className="h-5 w-5" />
                  <h3 className="font-display text-lg font-semibold">With Haverity HVHY</h3>
                </div>
                <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
                  {[
                    "Every document stored in one organised, searchable vault.",
                    "Automatic day counts with clear valid, expiring and expired states.",
                    "Advance reminders well before renewal deadlines.",
                    "Fleet-wide visibility for corporate accounts and teams.",
                  ].map((text) => (
                    <li key={text} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                      {text}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-border bg-white py-16 sm:py-20">
        <div className="container-page">
          <SectionHeading
            title="From registration to renewal reminders"
            description="A simple journey designed around one goal: never let an important vehicle document expire unnoticed."
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <div key={step.title} className="relative rounded-xl border border-border bg-background p-5">
                <span className="absolute -top-3 left-5 flex h-7 w-7 items-center justify-center rounded-full bg-navy text-xs font-bold text-white">
                  {index + 1}
                </span>
                <step.icon className="mt-2 h-6 w-6 text-accent" />
                <h3 className="mt-3 font-display text-base font-semibold text-navy">{step.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{step.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Button variant="outline" asChild>
              <Link to="/how-it-works">See the full process <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Core features */}
      <section className="py-16 sm:py-20">
        <div className="container-page">
          <SectionHeading
            title="Everything you need to stay document-compliant"
            description="Built around expiration monitoring and advance notifications, with practical tools for everyday vehicle ownership."
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <Card key={feature.title} className="transition-shadow hover:shadow-soft">
                <CardContent className="p-6">
                  <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <feature.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-display text-base font-semibold text-navy">{feature.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{feature.text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Document management showcase */}
      <section className="border-y border-border bg-white py-16 sm:py-20">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading
              align="left"
              title="One organised vault for every vehicle document"
              description="Store roadworthiness certificates, insurance, licences, permits, e-CMR and driver's licences. Each record keeps its status, verification state and renewal history."
            />
            <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
              {[
                "Search and filter by vehicle, document type or status.",
                "Upload PDFs and images with preview and replacement.",
                "Renew a document while retaining the previous version.",
                "Verification status clearly shown for every record.",
              ].map((text) => (
                <li key={text} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                  {text}
                </li>
              ))}
            </ul>
            <Button className="mt-6" variant="accent" asChild>
              <Link to="/services">Explore document services</Link>
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {DOC_CARDS.map((doc) => (
              <div key={doc.label} className="rounded-xl border border-border bg-background p-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <FileText className="h-4 w-4" />
                </span>
                <p className="mt-3 text-sm font-semibold text-navy">{doc.label}</p>
                <span
                  className={cn(
                    "mt-1 inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium",
                    doc.tone === "success" && "bg-success/10 text-success",
                    doc.tone === "warning" && "bg-warning/15 text-[#8a5a00]",
                    doc.tone === "danger" && "bg-destructive/10 text-destructive",
                    doc.tone === "info" && "bg-primary/10 text-primary"
                  )}
                >
                  {doc.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Reminder showcase */}
      <section className="py-16 sm:py-20">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2">
          <div className="order-2 lg:order-1">
            <div className="surface-card p-6">
              <div className="flex items-center gap-2">
                <BellRing className="h-5 w-5 text-accent" />
                <p className="font-display text-base font-semibold text-navy">Reminder schedule</p>
              </div>
              <ol className="mt-5 space-y-4">
                {REMINDERS.map((item, index) => (
                  <li key={item.day} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent/10 text-[11px] font-bold text-accent">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-navy">{item.day}</p>
                      <p className="text-xs text-muted-foreground">{item.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <SectionHeading
              align="left"
              title="Warned long before a deadline, not after"
              description="The core of Haverity HVHY is advance expiration monitoring. Reminders fire at configurable intervals so you always have time to act."
            />
            <p className="mt-4 text-sm text-muted-foreground">
              In-app notifications are always available. Email, SMS and WhatsApp channels can be
              configured from your notification preferences.
            </p>
            <Button className="mt-6" variant="accent" asChild>
              <Link to="/register">Set up reminders</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Vehicle management */}
      <section className="border-y border-border bg-white py-16 sm:py-20">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading
              align="left"
              title="See compliance across every vehicle you manage"
              description="Each registered vehicle has its own document set, expiration overview, reminders and maintenance records — with a clear overall status."
            />
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                { reg: "LSD-482-KJ", model: "Toyota Corolla · 2018", status: "Expiring", tone: "warning" },
                { reg: "ABC-119-LG", model: "Honda CR-V · 2020", status: "Valid", tone: "success" },
                { reg: "KJA-770-XA", model: "Mercedes Sprinter · 2016", status: "Expired", tone: "danger" },
                { reg: "NBL-301-AA", model: "Toyota Hiace · 2019", status: "Expiring", tone: "warning" },
              ].map((vehicle) => (
                <div key={vehicle.reg} className="rounded-xl border border-border bg-background p-4">
                  <div className="flex items-center justify-between">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Car className="h-4 w-4" />
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                        vehicle.tone === "success" && "bg-success/10 text-success",
                        vehicle.tone === "warning" && "bg-warning/15 text-[#8a5a00]",
                        vehicle.tone === "danger" && "bg-destructive/10 text-destructive"
                      )}
                    >
                      {vehicle.status}
                    </span>
                  </div>
                  <p className="mt-3 text-sm font-semibold text-navy">{vehicle.reg}</p>
                  <p className="text-xs text-muted-foreground">{vehicle.model}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:pl-6">
            <div className="rounded-2xl bg-navy p-6 text-white">
              <h3 className="font-display text-xl font-bold text-white">Built for individuals and fleets</h3>
              <p className="mt-2 text-sm text-white/70">
                Personal accounts keep a handful of vehicles compliant. Corporate accounts give
                operations teams fleet-wide visibility, employee access and consolidated reminders.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-white/10 p-4">
                  <UserRound className="h-5 w-5 text-emerald-300" />
                  <p className="mt-2 text-sm font-semibold text-white">Individual</p>
                  <p className="text-xs text-white/60">Up to 10 vehicles on Professional.</p>
                </div>
                <div className="rounded-xl bg-white/10 p-4">
                  <Building2 className="h-5 w-5 text-emerald-300" />
                  <p className="mt-2 text-sm font-semibold text-white">Corporate</p>
                  <p className="text-xs text-white/60">Fleet vehicles, employees and reporting.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Individual / corporate solutions */}
      <section className="py-16 sm:py-20">
        <div className="container-page">
          <SectionHeading
            title="Choose the account that fits how you manage vehicles"
            description="The same expiry-first experience, adapted for personal ownership or company operations."
          />
          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <Card>
              <CardContent className="p-6">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <UserRound className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-xl font-bold text-navy">Individual</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  For private vehicle owners who want to stop missing renewals and avoid unnecessary
                  fines.
                </p>
                <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                  {["Personal vehicle records", "Expiry monitoring & reminders", "QR scanning and uploads", "Maintenance reminders"].map((text) => (
                    <li key={text} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-success" /> {text}</li>
                  ))}
                </ul>
                <Button className="mt-5" variant="outline" asChild>
                  <Link to="/register">Create individual account</Link>
                </Button>
              </CardContent>
            </Card>
            <Card className="border-accent/30">
              <CardContent className="p-6">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent">
                  <Building2 className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-xl font-bold text-navy">Corporate</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  For businesses managing fleets that need shared visibility, controls and reporting.
                </p>
                <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                  {["Fleet vehicle management", "Employee access management", "Fleet document status overview", "Consolidated expiry notifications"].map((text) => (
                    <li key={text} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-success" /> {text}</li>
                  ))}
                </ul>
                <Button className="mt-5" variant="accent" asChild>
                  <Link to="/register?type=corporate">Create corporate account</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing preview */}
      <section className="border-y border-border bg-white py-16 sm:py-20">
        <div className="container-page">
          <SectionHeading
            title="Plans that scale with your vehicles"
            description="Pricing is shown in Naira and is fully configurable. Choose monthly or annual billing."
          />
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {previewPlans.map((plan) => (
              <Card key={plan.id} className={cn("relative", plan.highlighted && "border-accent/40 shadow-soft")}>
                {plan.highlighted && (
                  <span className="absolute -top-3 left-6 rounded-full bg-accent px-3 py-0.5 text-[11px] font-semibold text-white">
                    Recommended
                  </span>
                )}
                <CardContent className="p-6">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {plan.audience === "corporate" ? "Corporate" : "Individual"}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold text-navy">{plan.name}</h3>
                  <p className="mt-3 font-display text-3xl font-extrabold text-navy">
                    {formatCurrency(plan.monthlyPrice)}
                    <span className="text-sm font-medium text-muted-foreground">/month</span>
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">{plan.description}</p>
                  <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                    {plan.features.slice(0, 4).map((feature) => (
                      <li key={feature} className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" /> {feature}</li>
                    ))}
                  </ul>
                  <Button className="mt-5 w-full" variant={plan.highlighted ? "accent" : "outline"} asChild>
                    <Link to="/pricing">View plan details</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="mt-6 text-center">
            <Button variant="link" asChild>
              <Link to="/pricing">Compare all plans <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 sm:py-20">
        <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading
            align="left"
            title="Questions, answered"
            description="Everything you need to know about managing vehicle documents with Haverity HVHY."
          />
          <Accordion type="single" collapsible className="w-full">
            {FAQ_ITEMS.slice(0, 5).map((item, index) => (
              <AccordionItem key={item.question} value={`item-${index}`}>
                <AccordionTrigger>{item.question}</AccordionTrigger>
                <AccordionContent>{item.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-navy py-16">
        <div className="container-page text-center">
          <h2 className="mx-auto max-w-2xl font-display text-2xl font-bold text-white sm:text-3xl">
            Never let an important vehicle document expire unnoticed.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-white/70">
            Create your Haverity HVHY account, register a vehicle and start monitoring expiration dates
            in minutes.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button size="lg" variant="accent" asChild>
              <Link to="/register">Get Started</Link>
            </Button>
            <Button size="lg" variant="outline" className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white" asChild>
              <Link to="/contact">Contact us</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
