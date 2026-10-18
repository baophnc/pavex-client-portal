import type { LucideIcon } from "lucide-react";
import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PageHero({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <header className="relative isolate overflow-hidden border-b bg-surface-subtle py-14 sm:py-20">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,var(--grid-line)_1px,transparent_1px),linear-gradient(to_bottom,var(--grid-line)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:linear-gradient(to_bottom,black,transparent_90%)]" />
      <Container>
        <div className="max-w-3xl">
          <p className="text-xs font-black tracking-[0.16em] text-primary uppercase">{eyebrow}</p>
          <h1 className="mt-4 font-heading text-4xl font-black tracking-[-0.04em] text-balance sm:text-5xl lg:text-6xl">{title}</h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">{description}</p>
          {actions ? <div className="mt-7 flex flex-wrap gap-3">{actions}</div> : null}
        </div>
      </Container>
    </header>
  );
}

export function ContentSection({
  eyebrow,
  title,
  description,
  children,
  muted = false,
  className,
  id,
}: {
  id?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  children: ReactNode;
  muted?: boolean;
  className?: string;
}) {
  return (
    <section id={id} className={cn("scroll-mt-20 border-b py-14 sm:py-20", muted && "bg-surface-subtle", className)}>
      <Container>
        {title ? (
          <div className="mb-8 max-w-3xl">
            {eyebrow ? <p className="text-xs font-black tracking-[0.14em] text-primary uppercase">{eyebrow}</p> : null}
            <h2 className="mt-2 font-heading text-2xl font-black tracking-tight sm:text-4xl">{title}</h2>
            {description ? <p className="mt-3 text-base leading-7 text-muted-foreground">{description}</p> : null}
          </div>
        ) : null}
        {children}
      </Container>
    </section>
  );
}

export function InfoCard({
  icon: Icon,
  title,
  description,
  tone = "primary",
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  tone?: "primary" | "accent" | "danger";
}) {
  return (
    <article className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
      <span className={cn(
        "flex size-11 items-center justify-center rounded-2xl",
        tone === "primary" && "bg-primary/10 text-primary",
        tone === "accent" && "bg-brand-accent/25 text-brand-accent-foreground",
        tone === "danger" && "bg-destructive/10 text-destructive",
      )}>
        <Icon className="size-5" />
      </span>
      <h3 className="mt-5 font-heading text-lg font-black">{title}</h3>
      <p className="mt-2 text-sm leading-7 text-muted-foreground">{description}</p>
    </article>
  );
}

export function StepList({ steps }: { steps: readonly { title: string; description: string }[] }) {
  return (
    <ol className="grid gap-4 lg:grid-cols-3">
      {steps.map((step, index) => (
        <li key={step.title} className="rounded-2xl border bg-card p-5 sm:p-6">
          <span className="flex size-9 items-center justify-center rounded-full bg-primary font-heading text-sm font-black text-primary-foreground">{index + 1}</span>
          <h3 className="mt-5 font-heading text-lg font-black">{step.title}</h3>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">{step.description}</p>
        </li>
      ))}
    </ol>
  );
}

export function ContentCta({
  title,
  description,
  href,
  label,
}: {
  title: string;
  description: string;
  href: string;
  label: string;
}) {
  return (
    <ContentSection>
      <div className="rounded-3xl bg-utility p-7 text-white sm:p-10 lg:flex lg:items-center lg:justify-between lg:gap-10">
        <div className="max-w-2xl">
          <h2 className="font-heading text-2xl font-black sm:text-3xl">{title}</h2>
          <p className="mt-3 text-sm leading-7 text-white/68">{description}</p>
        </div>
        <Link href={href} className={buttonVariants({ size: "lg", className: "mt-6 bg-brand-accent text-brand-accent-foreground hover:bg-brand-accent/85 lg:mt-0" })}>
          {label}<ArrowRightIcon />
        </Link>
      </div>
    </ContentSection>
  );
}

export function LegalDocument({
  title,
  updatedAt,
  children,
}: {
  title: string;
  updatedAt: string;
  children: ReactNode;
}) {
  return (
    <>
      <PageHero eyebrow="Thông tin pháp lý" title={title} description={`Cập nhật lần cuối: ${updatedAt}. Đọc kỹ trạng thái và phạm vi áp dụng được nêu trong tài liệu.`} />
      <ContentSection>
        <article className="mx-auto max-w-3xl space-y-8 text-sm leading-7 text-muted-foreground [&_h2]:font-heading [&_h2]:text-xl [&_h2]:font-black [&_h2]:text-foreground [&_p]:mt-2 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
          {children}
        </article>
      </ContentSection>
    </>
  );
}
