import { Link } from "react-router-dom";
import { MessageCircleQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { PublicPageHero } from "@/components/public/PublicPageHero";
import { FAQ_ITEMS } from "@/constants/faq";

export default function FaqPage() {
  return (
    <div>
      <PublicPageHero
        title="Frequently asked questions"
        description="Answers to common questions about vehicle documents, expiry reminders and subscriptions."
      />

      <section className="py-16 sm:py-20">
        <div className="container-page grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <div className="rounded-xl border border-border bg-white p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent/10 text-accent">
                <MessageCircleQuestion className="h-5 w-5" />
              </span>
              <h2 className="mt-4 font-display text-lg font-semibold text-navy">Still need help?</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                If your question is not answered here, contact the team and we will help.
              </p>
              <Button className="mt-4" variant="accent" asChild>
                <Link to="/contact">Contact support</Link>
              </Button>
            </div>
          </div>
          <Accordion type="single" collapsible className="w-full">
            {FAQ_ITEMS.map((item, index) => (
              <AccordionItem key={item.question} value={`faq-${index}`}>
                <AccordionTrigger>{item.question}</AccordionTrigger>
                <AccordionContent>{item.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
    </div>
  );
}
