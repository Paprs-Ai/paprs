import { ImageResponse } from "next/og";

export const alt = "Paprs — Your step-by-step guide to life in Spain";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "space-between",
          padding: "80px",
          backgroundColor: "#050505",
          backgroundImage:
            "radial-gradient(circle at 10% 20%, rgba(255, 255, 255, 0.05) 0%, transparent 40%), radial-gradient(circle at 90% 80%, rgba(245, 158, 11, 0.08) 0%, transparent 50%)",
          color: "#ffffff",
          fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        }}
      >
        {/* Top Header / Brand */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          {/* Wordmark: the logo mark stands in for the "p" */}
          <div style={{ display: "flex", alignItems: "center" }}>
            <svg width="32" height="44" viewBox="48.5 10 160 221" style={{ marginTop: "9px", marginRight: "3px" }}>
              <g transform="translate(-4.5 -13)">
                <path
                  d="M72 172V100C72 66 98 42 133 42S194 68 194 100S168 158 133 158H128"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="38"
                  strokeLinecap="round"
                />
                <circle cx="72" cy="225" r="19" fill="#ffffff" />
              </g>
            </svg>
            <div style={{ fontSize: "52px", fontWeight: 700, letterSpacing: "-0.03em", color: "#ffffff" }}>
              aprs
            </div>
          </div>
          <div
            style={{
              marginLeft: "12px",
              padding: "4px 12px",
              borderRadius: "9999px",
              border: "1px solid rgba(255, 255, 255, 0.15)",
              backgroundColor: "rgba(255, 255, 255, 0.05)",
              fontSize: "14px",
              fontWeight: 500,
              color: "#a1a1aa",
            }}
          >
            Spain Relocation & Bureaucracy
          </div>
        </div>

        {/* Main Content */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "24px",
            maxWidth: "960px",
          }}
        >
          <div
            style={{
              fontSize: "64px",
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: "-0.04em",
              color: "#fafafa",
            }}
          >
            Your step-by-step guide to life in Spain.
          </div>
          <div
            style={{
              fontSize: "24px",
              lineHeight: 1.4,
              color: "#a1a1aa",
              maxWidth: "800px",
            }}
          >
            Navigate Spanish bureaucracy with confidence. NIE, TIE, padrón, taxes, and residency — plain language, zero stress.
          </div>
        </div>

        {/* Bottom Badges */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          {[
            "NIE & TIE Guidance",
            "Empadronamiento",
            "Autónomo Engine",
            "Beckham Law & Visas",
          ].map((tag) => (
            <div
              key={tag}
              style={{
                padding: "8px 18px",
                borderRadius: "8px",
                backgroundColor: "rgba(255, 255, 255, 0.08)",
                border: "1px solid rgba(255, 255, 255, 0.1)",
                fontSize: "15px",
                fontWeight: 600,
                color: "#e4e4e7",
              }}
            >
              {tag}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
