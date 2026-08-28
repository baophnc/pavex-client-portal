import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarDaysIcon,
  Clock3Icon,
  UserRoundIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import {
  blogCategoryDetails,
  blogPosts,
  getBlogPost,
  getRelatedBlogPosts,
} from "@/features/blog/data/blog-posts";
import {
  absoluteUrl,
  createPageMetadata,
  serializeJsonLd,
  siteConfig,
} from "@/lib/seo";

export const dynamicParams = false;

type BlogPostPageProps = {
  params: Promise<{ slug: string }>;
};

function formatLongDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);

  if (!post) {
    return {
      title: "Bài viết không tồn tại",
      robots: { index: false, follow: false },
    };
  }

  const path = `/blog/${post.slug}` as const;
  const base = createPageMetadata({
    title: post.title,
    description: post.excerpt,
    path,
    keywords: post.keywords,
    type: "article",
  });

  return {
    ...base,
    authors: [{ name: post.author }],
    openGraph: {
      type: "article",
      locale: siteConfig.locale,
      siteName: siteConfig.name,
      title: post.title,
      description: post.excerpt,
      url: path,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [post.author],
      tags: [...post.keywords],
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = getBlogPost(slug);

  if (!post) {
    notFound();
  }

  const category = blogCategoryDetails[post.category];
  const relatedPosts = getRelatedBlogPosts(post);
  const postUrl = absoluteUrl(`/blog/${post.slug}`);
  const encodedPostUrl = encodeURIComponent(postUrl);
  const encodedTitle = encodeURIComponent(post.title);
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${postUrl}#article`,
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    inLanguage: siteConfig.language,
    image: absoluteUrl(`/blog/${post.slug}/opengraph-image`),
    mainEntityOfPage: postUrl,
    author: {
      "@type": "Organization",
      name: post.author,
    },
    publisher: {
      "@type": "Organization",
      "@id": `${absoluteUrl("/")}#organization`,
      name: siteConfig.name,
    },
    articleSection: category.label,
    keywords: post.keywords.join(", "),
    isAccessibleForFree: true,
  };
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Trang chủ",
        item: absoluteUrl("/"),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Blog",
        item: absoluteUrl("/blog"),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: post.title,
        item: postUrl,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd([articleJsonLd, breadcrumbJsonLd]),
        }}
      />

      <article>
        <header className="relative isolate overflow-hidden border-b bg-surface-subtle py-12 sm:py-16">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,var(--grid-line)_1px,transparent_1px),linear-gradient(to_bottom,var(--grid-line)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:linear-gradient(to_bottom,black,transparent_92%)]"
          />
          <Container>
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
            >
              <Link href="/" className="hover:text-primary">
                Trang chủ
              </Link>
              <span aria-hidden="true">/</span>
              <Link href="/blog" className="hover:text-primary">
                Blog
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-foreground">{category.label}</span>
            </nav>

            <div className="mt-8 max-w-4xl">
              <p className="text-xs font-black tracking-[0.14em] text-primary uppercase">
                {category.label}
              </p>
              <h1 className="mt-4 font-heading text-4xl font-black tracking-[-0.04em] text-balance sm:text-5xl sm:leading-[1.08]">
                {post.title}
              </h1>
              <p className="mt-5 max-w-3xl text-base leading-8 text-muted-foreground sm:text-lg">
                {post.excerpt}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-muted-foreground">
                <time
                  dateTime={post.publishedAt}
                  className="inline-flex items-center gap-2"
                >
                  <CalendarDaysIcon className="size-4" />
                  Đăng {formatLongDate(post.publishedAt)}
                </time>
                {post.updatedAt !== post.publishedAt ? (
                  <time dateTime={post.updatedAt}>
                    Cập nhật {formatLongDate(post.updatedAt)}
                  </time>
                ) : null}
                <span className="inline-flex items-center gap-2">
                  <UserRoundIcon className="size-4" />
                  {post.author}
                </span>
                <span className="inline-flex items-center gap-2">
                  <Clock3Icon className="size-4" />
                  {post.readingMinutes} phút đọc
                </span>
              </div>
            </div>
          </Container>
        </header>

        <Container className="grid gap-10 py-12 lg:grid-cols-[minmax(0,48rem)_16rem] lg:justify-center lg:py-16">
          <div className="min-w-0">
            <section className="rounded-3xl border border-primary/15 bg-primary/[0.035] p-6 sm:p-7">
              <p className="text-xs font-black tracking-[0.12em] text-primary uppercase">
                Tóm tắt nhanh
              </p>
              <h2 className="mt-2 font-heading text-2xl font-black">
                Những điểm cần nhớ
              </h2>
              <ul className="mt-5 grid gap-3 text-sm leading-7 text-muted-foreground">
                {post.takeaways.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-3 size-1.5 shrink-0 rounded-full bg-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <div className="mt-10 space-y-10">
              {post.sections.map((section, index) => (
                <section
                  key={section.heading}
                  id={`section-${index + 1}`}
                  className="scroll-mt-28"
                >
                  <h2 className="font-heading text-2xl font-black tracking-tight sm:text-3xl">
                    {section.heading}
                  </h2>
                  <div className="mt-4 space-y-4 text-base leading-8 text-muted-foreground">
                    {section.paragraphs.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                    {section.bullets ? (
                      <ul className="grid gap-3 pl-1">
                        {section.bullets.map((item) => (
                          <li key={item} className="flex items-start gap-3">
                            <span className="mt-3 size-1.5 shrink-0 rounded-full bg-primary" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </section>
              ))}
            </div>

            {post.faqs?.length ? (
              <section className="mt-12 border-t pt-10" aria-labelledby="article-faq-title">
                <p className="text-xs font-black tracking-[0.12em] text-primary uppercase">
                  Câu hỏi liên quan
                </p>
                <h2 id="article-faq-title" className="mt-2 font-heading text-2xl font-black sm:text-3xl">
                  Giải đáp nhanh trước khi bạn tiếp tục
                </h2>
                <div className="mt-6 divide-y rounded-2xl border bg-card px-5 sm:px-7">
                  {post.faqs.map((faq) => (
                    <details key={faq.question} className="group py-5">
                      <summary className="cursor-pointer list-none font-heading font-black marker:hidden">
                        {faq.question}
                        <span className="float-right text-primary transition-transform group-open:rotate-45" aria-hidden="true">
                          +
                        </span>
                      </summary>
                      <p className="mt-3 pr-8 text-sm leading-7 text-muted-foreground">
                        {faq.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </section>
            ) : null}

            <div className="mt-12 flex flex-col gap-4 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline"
              >
                <ArrowLeftIcon className="size-4" />
                Quay lại thư viện
              </Link>
              <div className="flex items-center gap-2">
                <span className="mr-1 text-xs font-bold text-muted-foreground">
                  Chia sẻ
                </span>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodedPostUrl}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Chia sẻ lên Facebook"
                  className={buttonVariants({ variant: "outline", size: "icon" })}
                >
                  <span aria-hidden="true" className="text-xs font-black">
                    f
                  </span>
                </a>
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedPostUrl}&title=${encodedTitle}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Chia sẻ lên LinkedIn"
                  className={buttonVariants({ variant: "outline", size: "icon" })}
                >
                  <span aria-hidden="true" className="text-xs font-black">
                    in
                  </span>
                </a>
              </div>
            </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <nav aria-label="Mục lục bài viết" className="rounded-2xl border bg-card p-5 shadow-sm">
              <p className="text-xs font-black tracking-[0.12em] text-primary uppercase">
                Trong bài này
              </p>
              <ol className="mt-3 grid gap-2">
                {post.sections.map((section, index) => (
                  <li key={section.heading}>
                    <a
                      href={`#section-${index + 1}`}
                      className="block rounded-lg px-2 py-1.5 text-sm leading-5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                    >
                      {index + 1}. {section.heading}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
            <div className="rounded-2xl border bg-card p-5 shadow-sm">
              <p className="text-xs font-black tracking-[0.12em] text-primary uppercase">
                Danh mục
              </p>
              <h2 className="mt-2 font-heading text-lg font-black">
                {category.label}
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {category.description}
              </p>
            </div>
            <div className="rounded-2xl bg-utility p-5 text-white shadow-sm">
              <h2 className="font-heading text-lg font-black">
                Thử công cụ Pavex
              </h2>
              <p className="mt-2 text-sm leading-6 text-white/65">
                Tra cứu hành trình hoặc ước tính cước từ dữ liệu thực tế.
              </p>
              <div className="mt-4 grid gap-2">
                <Link
                  href="/tracking"
                  className={buttonVariants({
                    size: "sm",
                    className:
                      "bg-brand-accent text-brand-accent-foreground hover:bg-brand-accent/85",
                  })}
                >
                  Tra cứu vận đơn
                </Link>
                <Link
                  href="/pricing"
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                    className:
                      "border-white/15 bg-transparent text-white hover:bg-white/10 hover:text-white",
                  })}
                >
                  Ước tính cước
                </Link>
              </div>
            </div>
          </aside>
        </Container>
      </article>

      <section className="border-y bg-surface-subtle py-12 sm:py-16">
        <Container>
          <div className="flex items-end justify-between gap-5">
            <div>
              <p className="text-xs font-black tracking-[0.12em] text-primary uppercase">
                Đọc tiếp
              </p>
              <h2 className="mt-2 font-heading text-2xl font-black sm:text-3xl">
                Bài viết liên quan
              </h2>
            </div>
            <Link
              href="/blog"
              className="hidden items-center gap-2 text-sm font-bold text-primary hover:underline sm:inline-flex"
            >
              Xem tất cả <ArrowRightIcon className="size-4" />
            </Link>
          </div>
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {relatedPosts.map((related) => (
              <article key={related.slug} className="rounded-2xl border bg-card p-5 shadow-sm">
                <p className="text-xs font-black tracking-[0.1em] text-primary uppercase">
                  {blogCategoryDetails[related.category].label}
                </p>
                <h3 className="mt-2 font-heading text-lg font-black">
                  <Link href={`/blog/${related.slug}`} className="hover:text-primary">
                    {related.title}
                  </Link>
                </h3>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
                  {related.excerpt}
                </p>
              </article>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
