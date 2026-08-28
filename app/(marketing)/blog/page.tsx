import {
  BookOpenCheckIcon,
  CalculatorIcon,
  MapPinnedIcon,
  ShieldCheckIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { BlogDirectory } from "@/features/blog/components/blog-directory";
import {
  blogCategoryDetails,
  blogPosts,
} from "@/features/blog/data/blog-posts";
import {
  ContentSection,
  InfoCard,
  PageHero,
} from "@/features/content/components/content-layout";
import { MarketingPageCarousel } from "@/features/content/components/marketing-page-carousel";
import {
  absoluteUrl,
  createPageMetadata,
  serializeJsonLd,
  siteConfig,
} from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Blog giao vận",
  description:
    "Thư viện kiến thức Pavex về đóng gói, tra cứu vận đơn, cước phí, COD, hub, địa chỉ giao hàng và quy trình đối soát.",
  path: "/blog",
  keywords: [
    "blog giao vận",
    "kinh nghiệm gửi hàng",
    "kiến thức logistics",
    "hướng dẫn vận chuyển",
    "tra cứu vận đơn",
  ],
});

const summaries = blogPosts.map((post) => ({
  slug: post.slug,
  title: post.title,
  excerpt: post.excerpt,
  category: post.category,
  publishedAt: post.publishedAt,
  author: post.author,
  readingMinutes: post.readingMinutes,
  featured: post.featured,
}));

const categoryCards = [
  {
    icon: BookOpenCheckIcon,
    title: blogCategoryDetails.guide.label,
    description:
      "Checklist trước khi gửi, cách đóng gói, khai báo địa chỉ và chuẩn bị vận đơn nhiều kiện.",
  },
  {
    icon: MapPinnedIcon,
    title: blogCategoryDetails.operations.label,
    description:
      "Đọc trạng thái, hiểu vai trò của hub và biết khi nào hành trình cần được hỗ trợ.",
  },
  {
    icon: CalculatorIcon,
    title: blogCategoryDetails.pricing.label,
    description:
      "Hiểu trọng lượng tính cước, COD, lựa chọn dịch vụ và các yếu tố có thể làm báo giá thay đổi.",
  },
  {
    icon: ShieldCheckIcon,
    title: blogCategoryDetails.policy.label,
    description:
      "Chuẩn bị hồ sơ, kiểm tra điều kiện hàng hóa và hiểu các nguyên tắc đối soát trước khi phát sinh vấn đề.",
  },
] as const;

export default function BlogPage() {
  const blogUrl = absoluteUrl("/blog");
  const blogJsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${blogUrl}#blog`,
    name: "Blog Pavex",
    description:
      "Kiến thức thực hành về gửi hàng, cước phí, vận hành và quy định dành cho người dùng Pavex.",
    url: blogUrl,
    inLanguage: siteConfig.language,
    publisher: {
      "@type": "Organization",
      "@id": `${absoluteUrl("/")}#organization`,
      name: siteConfig.name,
    },
    blogPost: blogPosts.slice(0, 10).map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      url: absoluteUrl(`/blog/${post.slug}`),
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(blogJsonLd) }}
      />

      <PageHero
        eyebrow="Thư viện Pavex"
        title="Kiến thức giao vận có thể áp dụng ngay"
        description="Không chỉ giải thích thuật ngữ. Mỗi bài viết đi từ tình huống thực tế, dữ liệu cần kiểm tra đến checklist có thể dùng trước khi tạo vận đơn, bàn giao hoặc gửi yêu cầu hỗ trợ."
      />
      <MarketingPageCarousel page="blog" />

      <ContentSection
        eyebrow="Bắt đầu theo nhu cầu"
        title="Bốn nhóm nội dung để tìm nhanh câu trả lời"
        description="Chọn nhóm gần nhất với việc bạn đang làm. Các bài viết được liên kết qua chủ đề để bạn có thể đi từ kiến thức nền đến thao tác phù hợp trên Pavex."
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {categoryCards.map((category) => (
            <InfoCard
              key={category.title}
              icon={category.icon}
              title={category.title}
              description={category.description}
            />
          ))}
        </div>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/guide/packing" className={buttonVariants({ variant: "outline" })}>
            Hướng dẫn đóng gói
          </Link>
          <Link href="/tracking" className={buttonVariants({ variant: "outline" })}>
            Tra cứu vận đơn
          </Link>
          <Link href="/pricing" className={buttonVariants({ variant: "outline" })}>
            Ước tính cước
          </Link>
          <Link href="/support" className={buttonVariants({ variant: "outline" })}>
            Trung tâm hỗ trợ
          </Link>
        </div>
      </ContentSection>

      <ContentSection muted>
        <BlogDirectory posts={summaries} />
      </ContentSection>

      <ContentSection
        eyebrow="Cách sử dụng thư viện"
        title="Đọc theo tình huống, không cần đọc từ đầu đến cuối"
        description="Mỗi bài được viết để trả lời một ý định tìm kiếm cụ thể và dẫn đến bước tiếp theo hợp lý trên website."
      >
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="rounded-2xl border bg-card p-6">
            <p className="text-xs font-black tracking-[0.12em] text-primary uppercase">
              Trước khi gửi
            </p>
            <h2 className="mt-2 font-heading text-xl font-black">
              Chuẩn bị dữ liệu và kiện hàng
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              Bắt đầu từ địa chỉ, số kiện, cân đo, bao bì và loại hàng. Đây là nhóm nội dung giúp giảm lỗi trước khi kiện rời tay người gửi.
            </p>
          </div>
          <div className="rounded-2xl border bg-card p-6">
            <p className="text-xs font-black tracking-[0.12em] text-primary uppercase">
              Trong hành trình
            </p>
            <h2 className="mt-2 font-heading text-xl font-black">
              Đọc trạng thái và hiểu mạng lưới
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              Dùng khi bạn đã có mã PAVEX và muốn hiểu mốc quét, hub, khoảng thời gian chưa cập nhật hoặc thời điểm nên liên hệ hỗ trợ.
            </p>
          </div>
          <div className="rounded-2xl border bg-card p-6">
            <p className="text-xs font-black tracking-[0.12em] text-primary uppercase">
              Khi cần đối soát
            </p>
            <h2 className="mt-2 font-heading text-xl font-black">
              Giữ bằng chứng và mô tả có căn cứ
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              Tập trung vào mã vận đơn, mốc thời gian, ảnh bao bì, chứng từ và thông tin có thể kiểm tra thay vì mô tả chung chung.
            </p>
          </div>
        </div>
      </ContentSection>
    </>
  );
}
