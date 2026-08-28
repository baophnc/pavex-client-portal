import { ImageResponse } from "next/og";

import {
  blogCategoryDetails,
  getBlogPost,
} from "@/features/blog/data/blog-posts";

export const alt = "Bài viết từ Blog Pavex Express";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function BlogOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  const title = post?.title ?? "Blog giao vận Pavex";
  const category = post
    ? blogCategoryDetails[post.category].label
    : "Kiến thức giao vận";

  return new ImageResponse(
    <div
      style={{
        alignItems: "center",
        background: "linear-gradient(135deg, #10244a 0%, #174b9b 72%, #e9a22f 145%)",
        color: "white",
        display: "flex",
        height: "100%",
        padding: "72px",
        width: "100%",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", width: "100%" }}>
        <div
          style={{
            color: "#f5b748",
            display: "flex",
            fontSize: 26,
            fontWeight: 800,
            letterSpacing: "0.15em",
          }}
        >
          PAVEX BLOG • {category.toUpperCase()}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: title.length > 64 ? 58 : 68,
            fontWeight: 900,
            letterSpacing: "-0.035em",
            lineHeight: 1.08,
            marginTop: 30,
            maxWidth: 1040,
          }}
        >
          {title}
        </div>
        <div
          style={{
            color: "rgba(255,255,255,0.7)",
            display: "flex",
            fontSize: 26,
            marginTop: 34,
          }}
        >
          Kiến thức giao vận có thể áp dụng ngay
        </div>
      </div>
    </div>,
    size,
  );
}
