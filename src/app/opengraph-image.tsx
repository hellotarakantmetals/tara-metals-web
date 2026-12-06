import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Tara Metals — Wholesale Brass, Copper & Kansa, Pune";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social share card generated at build time — used for WhatsApp/Facebook/LinkedIn link previews. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "70px 80px",
          background: "radial-gradient(ellipse at 75% 40%, #5E1022 0%, #0A0708 62%)",
          color: "white",
          fontFamily: "serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 26, letterSpacing: 8, color: "#D4607A" }}>WHOLESALE · GURUWAR PETH · PUNE</div>
        <div style={{ display: "flex", fontSize: 104, fontWeight: 700, marginTop: 18, color: "#D4B06C", letterSpacing: 6 }}>TARA METALS</div>
        <div style={{ display: "flex", fontSize: 40, marginTop: 14, color: "#F1E3C2" }}>Brass · Copper · Kansa — Cookware, Idols &amp; Pooja Items</div>
        <div style={{ display: "flex", marginTop: 48, alignItems: "center" }}>
          <div style={{ display: "flex", background: "#7A1530", border: "2px solid #C6A058", borderRadius: 999, padding: "16px 34px", fontSize: 30, fontFamily: "sans-serif" }}>
            WhatsApp +91 98222 96812
          </div>
        </div>
        <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 14, display: "flex", background: "linear-gradient(#F1E3C2, #C6A058, #876530)" }} />
      </div>
    ),
    size
  );
}
