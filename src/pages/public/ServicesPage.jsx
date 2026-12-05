import { Link } from "react-router-dom";
import {
  BellRing,
  Car,
  FileCheck2,
  FileText,
  RefreshCcw,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PublicPageHero } from "@/components/public/PublicPageHero";
import { SectionHeading } from "@/components/common/SectionHeading";

const SERVICES = [
  {
    icon: BellRing,
    title: "Document expiry reminders",
    text: "Keep document issue and expiry dates with each vehicle. Haverity identifies approaching deadlines so the team can send customers reminders.",
  },
  {
    icon: FileText,
    title: "Digital document storage",
    text: "Keep roadworthiness, insurance, vehicle licence, hackney, tinted glass, e-CMR and driver's licence records organised by vehicle.",
  },
  {
    icon: Car,
    title: "Vehicle registration",
    text: "Record a vehicle registration number, private or commercial type, VIN, make, model and year. Uploading documents can reduce manual data entry.",
  },
  {
    icon: RefreshCcw,
    title: "Renewal and registration assistance",
    text: "Haverity HVHY handles vehicle document registration and renewal directly, not through third-party providers. We renew documents for you and update your expiry dates and records.",
  },
  {
    icon: Wrench,
    title: "Maintenance tips",
    text: "Access practical vehicle maintenance guidance to help owners look after their vehicles and plan routine care.",
  },
];

export default function ServicesPage() {
  return (
    <div>
      <PublicPageHero
        title="The essentials for staying on top of vehicle ownership"
        description="Haverity HVHY is starting with vehicle document reminders and storage, renewal and registration assistance, and maintenance tips."
      />

      <section className="py-16 sm:py-20">
        <div className="container-page">
          <SectionHeading
            title="Services for individuals and businesses"
            description="Start with the vehicle records and reminders owners need today, with room to grow into a wider service network."
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((service) => (
              <Card key={service.title} className="transition-shadow hover:shadow-soft">
                <CardContent className="p-6">
                  <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent/10 text-accent">
                    <service.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-display text-base font-semibold text-navy">{service.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{service.text}</p>
                </CardContent>
              </Card>
            ))}
            <Card className="border-accent/30 bg-accent/5">
              <CardContent className="flex h-full flex-col justify-between p-6">
                <div>
                  <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent text-white">
                    <FileCheck2 className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-display text-base font-semibold text-navy">Ready to get started?</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    Register a vehicle, add its documents and keep the record up to date as documents are renewed.
                  </p>
                </div>
                <Button className="mt-5" variant="accent" asChild>
                  <Link to="/register">Create account</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
