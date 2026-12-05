import { Link } from "react-router-dom";
import { CheckCircle2, Compass, Eye, HeartHandshake, ShieldCheck, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PublicPageHero } from "@/components/public/PublicPageHero";
import { SectionHeading } from "@/components/common/SectionHeading";

const VALUES = [
  { icon: ShieldCheck, title: "Trust", text: "We handle records that matter and present them clearly, without exaggeration." },
  { icon: Compass, title: "Clarity", text: "Compliance should be easy to understand at a glance, not buried in paperwork." },
  { icon: HeartHandshake, title: "Reliability", text: "Reminders must arrive early enough to be useful, every time." },
  { icon: Target, title: "Practicality", text: "Every feature is designed to solve a real vehicle ownership problem." },
];

const DIFFERENTIATORS = [
  "Expiration monitoring is the centre of the product, not an afterthought.",
  "Statuses and reminders are calculated from live dates, with configurable thresholds.",
  "QR scanning never fabricates information when data is missing.",
  "Renewals retain previous document versions instead of overwriting history.",
  "Corporate and individual experiences share one consistent design system.",
];

export default function AboutPage() {
  return (
    <div>
      <PublicPageHero
        title="Technology that simplifies vehicle ownership and documentation"
        description="Haverity HVHY is a technology-driven vehicle services platform helping individuals and businesses manage vehicles, documents, maintenance records and related services in one place."
      />

      <section className="py-16 sm:py-20">
        <div className="container-page grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading
              align="left"
              title="Why Haverity HVHY exists"
              description="Expired documents, missed deadlines, fraudulent documentation, poor maintenance and unreliable providers can cost vehicle owners time, money and peace of mind."
            />
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Haverity HVHY brings digital vehicle records, document-expiry reminders, renewal assistance,
              inspection guidance and maintenance management together. Our long-term vision is a trusted
              ecosystem connecting vehicle owners, verified service providers, engineers and businesses.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardContent className="p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Target className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold text-navy">Our mission</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  To leverage technology, innovation and trusted networks to simplify asset ownership,
                  prevent avoidable losses, reduce exposure to fraud and connect people to reliable services.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent/10 text-accent">
                  <Eye className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold text-navy">Our vision</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  To redefine how individuals and businesses own, manage and protect valuable assets
                  through a connected, intelligent and trusted ecosystem.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-white py-16 sm:py-20">
        <div className="container-page">
          <SectionHeading title="The principles behind the product" />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((value) => (
              <div key={value.title} className="rounded-xl border border-border bg-background p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10 text-accent">
                  <value.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-3 font-display text-base font-semibold text-navy">{value.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{value.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading
              align="left"
              title="Built around the one thing owners forget"
              description="We are starting with practical tools that make vehicle ownership easier to manage."
            />
            <ul className="mt-6 space-y-3">
              {DIFFERENTIATORS.map((text) => (
                <li key={text} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                  {text}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-navy p-8 text-white">
            <h3 className="font-display text-2xl font-bold text-white">A clearer way to stay compliant</h3>
            <p className="mt-3 text-sm text-white/70">
              Whether you manage one car or a hundred, the same expiration-first approach keeps you in
              control. Haverity HVHY helps owners stay organised, prepare for renewals and find relevant
              vehicle services.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button variant="accent" asChild><Link to="/register">Get Started</Link></Button>
              <Button variant="outline" className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white" asChild>
                <Link to="/contact">Contact us</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
