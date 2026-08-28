"use client";

import {
  ArrowRightIcon,
  BookOpenIcon,
  CalculatorIcon,
  Clock3Icon,
  MapPinnedIcon,
  SearchIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { Input } from "@/components/ui/input";
import type { BlogCategory } from "@/features/blog/data/blog-posts";
import { cn } from "@/lib/utils";

export type BlogPostSummary = {
  slug: string;
  title: string;
  excerpt: string;
  category: BlogCategory;
  publishedAt: string;
  author: string;
  readingMinutes: number;
  featured: boolean;
};

const categories: Record<
  BlogCategory,
  { label: string; icon: typeof BookOpenIcon }
> = {
  guide: { label: "Hướng dẫn", icon: BookOpenIcon },
  operations: { label: "Vận hành", icon: MapPinnedIcon },
  pricing: { label: "Cước phí", icon: CalculatorIcon },
  policy: { label: "Quy định", icon: ShieldCheckIcon },
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

function categoryTone(category: BlogCategory) {
  return cn(
    category === "guide" &&
      "from-emerald-500/18 to-teal-500/5 text-emerald-700 dark:text-emerald-300",
    category === "operations" &&
      "from-primary/18 to-sky-500/5 text-primary",
    category === "pricing" &&
      "from-amber-500/22 to-orange-500/5 text-amber-700 dark:text-amber-300",
    category === "policy" &&
      "from-violet-500/18 to-indigo-500/5 text-violet-700 dark:text-violet-300",
  );
}

function BlogCard({
  post,
  prominent = false,
}: {
  post: BlogPostSummary;
  prominent?: boolean;
}) {
  const category = categories[post.category];
  const Icon = category.icon;

  return (
    <article
      className={cn(
        "group overflow-hidden rounded-3xl border bg-card shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-xl hover:shadow-primary/8",
        prominent && "ring-1 ring-primary/10",
      )}
    >
      <Link href={`/blog/${post.slug}`} className="flex h-full flex-col">
        <div
          className={cn(
            "relative flex min-h-44 items-end overflow-hidden bg-linear-to-br p-5",
            prominent && "sm:min-h-52",
            categoryTone(post.category),
          )}
        >
          <div
            aria-hidden="true"
            className="absolute -top-10 -right-8 size-40 rounded-full border-[28px] border-current opacity-[0.055]"
          />
          <div
            aria-hidden="true"
            className="absolute top-7 right-14 size-24 rotate-12 rounded-3xl border border-current opacity-10"
          />
          <span className="relative flex size-14 items-center justify-center rounded-2xl border border-current/15 bg-background/75 shadow-sm backdrop-blur-sm">
            <Icon className="size-7" />
          </span>
          {post.featured ? (
            <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full border border-background/60 bg-background/85 px-3 py-1 text-xs font-black text-foreground shadow-sm backdrop-blur-sm">
              <SparklesIcon className="size-3.5 text-brand-accent-foreground" />
              Nổi bật
            </span>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <p className="text-xs font-black tracking-[0.12em] text-primary uppercase">
            {category.label}
          </p>
          <h2
            className={cn(
              "mt-2 font-heading text-xl font-black tracking-tight group-hover:text-primary",
              prominent && "sm:text-2xl",
            )}
          >
            {post.title}
          </h2>
          <p className="mt-3 line-clamp-3 flex-1 text-sm leading-7 text-muted-foreground">
            {post.excerpt}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t pt-4 text-xs text-muted-foreground">
            <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
            <span className="inline-flex items-center gap-1.5">
              <Clock3Icon className="size-3.5" />
              {post.readingMinutes} phút đọc
            </span>
          </div>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-primary">
            Đọc bài viết
            <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </Link>
    </article>
  );
}

export function BlogDirectory({ posts }: { posts: readonly BlogPostSummary[] }) {
  const [selectedCategory, setSelectedCategory] =
    useState<BlogCategory | "all">("all");
  const [query, setQuery] = useState("");

  const categoryCounts = useMemo(
    () =>
      posts.reduce<Record<BlogCategory, number>>(
        (counts, post) => ({
          ...counts,
          [post.category]: counts[post.category] + 1,
        }),
        { guide: 0, operations: 0, pricing: 0, policy: 0 },
      ),
    [posts],
  );

  const normalizedQuery = query.trim().toLocaleLowerCase("vi");
  const filteredPosts = useMemo(
    () =>
      posts.filter((post) => {
        const matchesCategory =
          selectedCategory === "all" || post.category === selectedCategory;
        const matchesQuery =
          !normalizedQuery ||
          `${post.title} ${post.excerpt}`
            .toLocaleLowerCase("vi")
            .includes(normalizedQuery);
        return matchesCategory && matchesQuery;
      }),
    [normalizedQuery, posts, selectedCategory],
  );

  const showFeatured = selectedCategory === "all" && !normalizedQuery;
  const featuredPosts = showFeatured
    ? filteredPosts.filter((post) => post.featured).slice(0, 2)
    : [];
  const featuredSlugs = new Set(featuredPosts.map((post) => post.slug));
  const regularPosts = filteredPosts.filter(
    (post) => !featuredSlugs.has(post.slug),
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-2xl border bg-card p-4 shadow-sm">
          <label htmlFor="blog-search" className="text-sm font-black">
            Tìm trong thư viện
          </label>
          <div className="relative mt-3">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="blog-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Nhập chủ đề..."
              className="h-10 pl-9"
            />
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-4 shadow-sm">
          <h2 className="text-sm font-black">Danh mục</h2>
          <div className="mt-3 grid gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={cn(
                "flex items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition hover:bg-muted",
                selectedCategory === "all" && "bg-primary/10 text-primary",
              )}
            >
              Tất cả bài viết
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                {posts.length}
              </span>
            </button>
            {(Object.entries(categories) as Array<
              [BlogCategory, (typeof categories)[BlogCategory]]
            >).map(([value, category]) => {
              const Icon = category.icon;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setSelectedCategory(value)}
                  className={cn(
                    "flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition hover:bg-muted",
                    selectedCategory === value && "bg-primary/10 text-primary",
                  )}
                >
                  <Icon className="size-4" />
                  <span className="flex-1">{category.label}</span>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                    {categoryCounts[value]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        {featuredPosts.length ? (
          <section aria-labelledby="featured-posts-title">
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2
                id="featured-posts-title"
                className="font-heading text-2xl font-black"
              >
                Bài viết nổi bật
              </h2>
              <span className="text-sm text-muted-foreground">
                {posts.length} bài trong thư viện
              </span>
            </div>
            <div className="grid gap-5 xl:grid-cols-2">
              {featuredPosts.map((post) => (
                <BlogCard key={post.slug} post={post} prominent />
              ))}
            </div>
          </section>
        ) : null}

        <section
          aria-labelledby="blog-posts-title"
          className={cn(featuredPosts.length && "mt-10")}
        >
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2
              id="blog-posts-title"
              className="font-heading text-2xl font-black"
            >
              {showFeatured ? "Bài viết mới" : "Kết quả tìm kiếm"}
            </h2>
            {!showFeatured ? (
              <span className="text-sm text-muted-foreground">
                {regularPosts.length} kết quả
              </span>
            ) : null}
          </div>

          {regularPosts.length ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {regularPosts.map((post) => (
                <BlogCard key={post.slug} post={post} />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed bg-card px-6 py-16 text-center">
              <BookOpenIcon className="mx-auto size-9 text-muted-foreground" />
              <h3 className="mt-4 font-heading text-xl font-black">
                Chưa tìm thấy bài viết
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Thử từ khóa khác hoặc chọn lại tất cả danh mục.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
