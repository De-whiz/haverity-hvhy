import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PublicPageHero } from "@/components/public/PublicPageHero";
import { contactSchema } from "@/schemas";
import { BRAND } from "@/constants/brand";
import { delay } from "@/services/api";

export default function ContactPage() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", phone: "", subject: "", message: "" },
  });

  async function onSubmit() {
    await delay(700);
    toast.success("Message sent", {
      description: "Thank you for reaching out. Our team will get back to you shortly.",
    });
    reset();
  }

  return (
    <div>
      <PublicPageHero
        title="Talk to the Haverity HVHY team"
        description="Questions about managing vehicle documents, fleet accounts or subscriptions? Send us a message and we will point you in the right direction."
      />

      <section className="py-16 sm:py-20">
        <div className="container-page grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <Card>
            <CardContent className="p-6 sm:p-8">
              <h2 className="font-display text-xl font-bold text-navy">Send a message</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Fields marked required must be completed before submitting.
              </p>
              <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Full name" error={errors.name?.message} required>
                    <Input placeholder="Your name" {...register("name")} aria-invalid={Boolean(errors.name)} />
                  </Field>
                  <Field label="Email address" error={errors.email?.message} required>
                    <Input type="email" placeholder="you@example.com" {...register("email")} aria-invalid={Boolean(errors.email)} />
                  </Field>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Phone number" error={errors.phone?.message}>
                    <Input placeholder="+234…" {...register("phone")} />
                  </Field>
                  <Field label="Subject" error={errors.subject?.message} required>
                    <Input placeholder="How can we help?" {...register("subject")} aria-invalid={Boolean(errors.subject)} />
                  </Field>
                </div>
                <Field label="Message" error={errors.message?.message} required>
                  <Textarea rows={5} placeholder="Tell us what you need help with…" {...register("message")} aria-invalid={Boolean(errors.message)} />
                </Field>
                <Button type="submit" variant="accent" disabled={isSubmitting}>
                  {isSubmitting ? "Sending…" : <>Send message <Send className="h-4 w-4" /></>}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-display text-base font-semibold text-navy">Contact details</h3>
                <ul className="mt-4 space-y-4 text-sm text-muted-foreground">
                  <li className="flex items-start gap-3"><Mail className="mt-0.5 h-4 w-4 text-accent" /> <a href={`mailto:${BRAND.supportEmail}`}>{BRAND.supportEmail}</a></li>
                  <li className="flex items-start gap-3"><Phone className="mt-0.5 h-4 w-4 text-accent" /> <a href={`tel:${BRAND.supportPhone}`}>{BRAND.supportPhone}</a></li>
                  {BRAND.address && <li className="flex items-start gap-3"><MapPin className="mt-0.5 h-4 w-4 text-accent" /> {BRAND.address}</li>}
                  <li className="flex items-start gap-3"><Clock className="mt-0.5 h-4 w-4 text-accent" /> Mon–Fri, 9:00–17:00 WAT</li>
                </ul>
              </CardContent>
            </Card>
            <Card className="border-accent/30 bg-accent/5">
              <CardContent className="p-6">
                <h3 className="font-display text-base font-semibold text-navy">Need an account?</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Create an individual or corporate account to start monitoring vehicle document expiry.
                </p>
                <Button className="mt-4" variant="accent" asChild>
                  <a href="/register">Create account</a>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}

function Field({ label, error, required, children }) {
  return (
    <div className="space-y-1.5">
      <Label>
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
