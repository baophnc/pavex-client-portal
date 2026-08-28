import { ImageResponse } from "next/og";

export const alt = "Pavex Express – Giao vận rõ ràng cho mọi hành trình";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        alignItems: "center",
        background: "linear-gradient(135deg, #10244a 0%, #174b9b 62%, #f1a72c 140%)",
        color: "white",
        display: "flex",
        height: "100%",
        justifyContent: "center",
        padding: "72px",
        width: "100%",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", width: "100%" }}>
        <div
          style={{
            color: "#f5b748",
            display: "flex",
            fontSize: 30,
            fontWeight: 800,
            letterSpacing: "0.18em",
          }}
        >
          PAVEX EXPRESS
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 72,
            fontWeight: 900,
            letterSpacing: "-0.04em",
            lineHeight: 1.08,
            marginTop: 32,
            maxWidth: 960,
          }}
        >
          Giao vận rõ ràng cho mọi hành trình.
        </div>
        <div
          style={{
            color: "rgba(255,255,255,0.72)",
            display: "flex",
            fontSize: 28,
            marginTop: 34,
          }}
        >
          Báo giá • Vận đơn nhiều kiện • Theo dõi minh bạch
        </div>
      </div>
    </div>,
    size,
  );
}
