import { Link } from "react-router-dom";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/common/Logo";
import { BRAND } from "@/constants/brand";
import { PUBLIC_FOOTER_LINKS } from "@/constants/navigation";

export function Footer() {
  return (
    <footer className="border-t border-border bg-white">
      <div className="container-page grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm text-muted-foreground">
            {BRAND.displayName} helps individuals and businesses monitor vehicle document expirations,
            receive advance renewal reminders and stay compliant.
          </p>
          <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
            <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-accent" /> <a href={`mailto:${BRAND.supportEmail}`}>{BRAND.supportEmail}</a></li>
            <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-accent" /> <a href={`tel:${BRAND.supportPhone}`}>{BRAND.supportPhone}</a></li>
            {BRAND.address && <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-accent" /> {BRAND.address}</li>}
          </ul>
        </div>
        <FooterColumn title="Product" links={PUBLIC_FOOTER_LINKS.product} />
        <FooterColumn title="Company" links={PUBLIC_FOOTER_LINKS.company} />
        <FooterColumn title="Account" links={PUBLIC_FOOTER_LINKS.account} />
      </div>
      <div className="border-t border-border">
        <div className="container-page flex flex-col items-center justify-center gap-2 py-5 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} {BRAND.legalName}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-navy">{title}</h3>
      <ul className="mt-3 space-y-2">
        {links.map((link) => (
          <li key={link.to}>
            <Link to={link.to} className="text-sm text-muted-foreground transition-colors hover:text-accent">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
