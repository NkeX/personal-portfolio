import { ImageResponse } from "next/og";

export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    <div style={{
      width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center",
      justifyContent: "center", gap: 16, background: "#09090a", color: "#f7f7f8",
    }}>
      <div style={{ fontSize: 136, letterSpacing: 12, fontWeight: 700 }}>[ NkeX ]</div>
      <div style={{ fontSize: 36, color: "#a6a6af" }}>Personal Portfolio</div>
    </div>,
    { width: 1200, height: 630 },
  );
}
