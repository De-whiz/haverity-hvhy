import { cn } from "@/utils/cn";

export function PublicPageHero({ title, description, children, className }) {
  return (
    <section className={cn("relative overflow-hidden bg-navy text-white", className)}>
      <div className="absolute inset-0 hero-grid opacity-20" />
      <div className="container-page relative py-14 sm:py-20">
        <div className="max-w-3xl">
          <h1 className="font-display text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">
            {title}
          </h1>
          {description && <p className="mt-4 max-w-2xl text-sm text-white/70 sm:text-base">{description}</p>}
          {children && <div className="mt-6">{children}</div>}
        </div>
      </div>
    </section>
  );
}
