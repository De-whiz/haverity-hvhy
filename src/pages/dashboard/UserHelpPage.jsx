import { Link } from "react-router-dom";
import { BookOpen, ExternalLink, LifeBuoy, Mail, MessageSquare, ScanLine, ShieldQuestion } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { PageHeader } from "@/components/common/PageHeader";
import { FAQ_ITEMS } from "@/constants/faq";

const QUICK_LINKS = [
  { to: "/dashboard/vehicles/register", label: "Register a vehicle", icon: BookOpen },
  { to: "/dashboard/documents", label: "Manage documents", icon: ShieldQuestion },
  { to: "/dashboard/scan", label: "Scan a QR code", icon: ScanLine },
  { to: "/dashboard/subscription", label: "Manage subscription", icon: MessageSquare },
];

export default function UserHelpPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Help & support"
        description="Find answers about documents, renewals, subscriptions and scanning."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Frequently asked questions</CardTitle>
            <CardDescription>Common questions about using Haverity HVHY.</CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              {FAQ_ITEMS.map((item, index) => (
                <AccordionItem key={item.question} value={`item-${index}`}>
                  <AccordionTrigger>{item.question}</AccordionTrigger>
                  <AccordionContent>{item.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><LifeBuoy className="h-4 w-4" /> Contact support</CardTitle>
              <CardDescription>We are here to help with your account.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p className="text-muted-foreground">
                Reach out for help with vehicle records, expiries or your subscription.
              </p>
              <Button asChild variant="outline" className="w-full justify-start">
                <a href="mailto:support@haverityhvhy.test"><Mail className="h-4 w-4" /> support@haverityhvhy.test</a>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start">
                <Link to="/contact"><ExternalLink className="h-4 w-4" /> Contact form</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick links</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2">
              {QUICK_LINKS.map((link) => (
                <Button key={link.to} asChild variant="ghost" className="justify-start">
                  <Link to={link.to}><link.icon className="h-4 w-4" /> {link.label}</Link>
                </Button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
