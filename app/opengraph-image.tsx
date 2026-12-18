import { ImageResponse } from "next/og"

export const alt = "Sanskaar Thukral — Forward Deployed Engineer"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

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
                    background: "#09090b",
                    color: "#ffffff",
                    padding: "80px",
                }}
            >
                <div
                    style={{
                        fontSize: 34,
                        letterSpacing: 8,
                        textTransform: "uppercase",
                        color: "#2bdace",
                    }}
                >
                    Portfolio
                </div>
                <div style={{ fontSize: 96, fontWeight: 700, marginTop: 24 }}>
                    Sanskaar Thukral
                </div>
                <div
                    style={{
                        fontSize: 40,
                        marginTop: 24,
                        color: "#a1a1aa",
                        lineHeight: 1.35,
                    }}
                >
                    Forward Deployed Engineer — LLM pipelines, automation and
                    full-stack tools that hold up in production.
                </div>
            </div>
        ),
        size
    )
}
