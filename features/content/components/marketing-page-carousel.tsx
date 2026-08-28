"use client";

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircle2Icon,
  MoveRightIcon,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Container } from "@/components/layout/container";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  pageCarouselContent,
  type MarketingPageKey,
} from "@/features/content/data/page-carousel-content";
import { cn } from "@/lib/utils";

export function MarketingPageCarousel({ page }: { page: MarketingPageKey }) {
  const content = pageCarouselContent[page];
  const [activeIndex, setActiveIndex] = useState(0);
  const slide = content.slides[activeIndex];

  function showPrevious() {
    setActiveIndex((current) =>
      current === 0 ? content.slides.length - 1 : current - 1,
    );
  }

  function showNext() {
    setActiveIndex((current) =>
      current === content.slides.length - 1 ? 0 : current + 1,
    );
  }

  return (
    <section className="border-b bg-background py-10 sm:py-14" aria-label={content.label}>
      <Container>
        <div className="overflow-hidden rounded-3xl border bg-card shadow-sm">
          <div className="grid lg:grid-cols-[1.08fr_0.92fr]">
            <div className="flex min-h-[22rem] flex-col p-6 sm:p-9 lg:p-11">
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs font-black tracking-[0.14em] text-primary uppercase">
                  {content.label}
                </p>
                <p className="font-mono text-xs text-muted-foreground" aria-live="polite">
                  {String(activeIndex + 1).padStart(2, "0")} / {String(content.slides.length).padStart(2, "0")}
                </p>
              </div>

              <div key={`${page}-${activeIndex}`} className="animate-in fade-in slide-in-from-right-2 mt-8 duration-300">
                <p className="text-sm font-bold text-brand-accent-foreground dark:text-brand-accent">
                  {slide.eyebrow}
                </p>
                <h2 className="mt-2 max-w-2xl font-heading text-2xl font-black tracking-tight text-balance sm:text-3xl">
                  {slide.title}
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
                  {slide.description}
                </p>
              </div>

              <div className="mt-auto flex flex-wrap items-end justify-between gap-5 pt-8">
                {slide.href && slide.actionLabel ? (
                  <Link
                    href={slide.href}
                    className={buttonVariants({ variant: "outline", size: "lg" })}
                  >
                    {slide.actionLabel}
                    <MoveRightIcon data-icon="inline-end" />
                  </Link>
                ) : (
                  <span className="text-xs font-semibold text-muted-foreground">
                    Thông tin cần biết
                  </span>
                )}

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-lg"
                    aria-label="Nội dung trước"
                    onClick={showPrevious}
                  >
                    <ArrowLeftIcon />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-lg"
                    aria-label="Nội dung tiếp theo"
                    onClick={showNext}
                  >
                    <ArrowRightIcon />
                  </Button>
                </div>
              </div>
            </div>

            <div className="relative isolate overflow-hidden border-t bg-utility p-6 text-white sm:p-9 lg:border-t-0 lg:border-l lg:p-11">
              <div
                aria-hidden="true"
                className="absolute -top-24 -right-20 -z-10 size-72 rounded-full bg-primary/40 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="absolute -bottom-24 -left-20 -z-10 size-64 rounded-full bg-brand-accent/15 blur-3xl"
              />
              <p className="text-xs font-black tracking-[0.14em] text-white/60 uppercase">
                Điểm chính
              </p>
              <ul key={`highlights-${page}-${activeIndex}`} className="mt-7 grid gap-4">
                {slide.highlights.map((highlight, index) => (
                  <li
                    key={highlight}
                    className="animate-in fade-in slide-in-from-bottom-2 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/7 p-4 text-sm font-semibold duration-300"
                    style={{ animationDelay: `${index * 70}ms` }}
                  >
                    <CheckCircle2Icon className="size-5 shrink-0 text-brand-accent" />
                    {highlight}
                  </li>
                ))}
              </ul>

              <div className="mt-9 flex gap-2" aria-label="Chọn nội dung">
                {content.slides.map((item, index) => (
                  <button
                    key={item.title}
                    type="button"
                    aria-label={`Xem nội dung ${index + 1}: ${item.eyebrow}`}
                    aria-current={index === activeIndex ? "true" : undefined}
                    onClick={() => setActiveIndex(index)}
                    className={cn(
                      "h-1.5 rounded-full bg-white/25 transition-all focus-visible:ring-3 focus-visible:ring-white/50 focus-visible:outline-none",
                      index === activeIndex ? "w-10 bg-brand-accent" : "w-5 hover:bg-white/50",
                    )}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
