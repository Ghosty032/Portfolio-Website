import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"
import { profile } from "./data"

export const alt = `${profile.name}, ${profile.role}`
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

const OK = "#22c55e"
const INK = "#0a0a0b"
const NODES = [26, 236, 446, 656, 866]
const LAST = NODES[NODES.length - 1]

// Link preview card: the hero's pipeline, finished, with the robot on top.
export default async function OpengraphImage() {
    // Satori can't read woff2, so this is a separate woff copy of the heading font
    const clash = await readFile(join(process.cwd(), "app/fonts/ClashDisplay-Semibold.woff"))

    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    padding: "72px 80px 64px",
                    color: "#ffffff",
                    backgroundColor: INK,
                    backgroundImage:
                        "radial-gradient(ellipse 760px 520px at 1200px 0px, rgba(33,82,242,0.55), rgba(33,82,242,0)), radial-gradient(ellipse 760px 420px at 0px 630px, rgba(224,24,42,0.5), rgba(224,24,42,0))",
                }}
            >
                <div style={{ display: "flex", flexDirection: "column" }}>
                    <div style={{ display: "flex", fontFamily: "Clash", fontSize: 122, letterSpacing: -3, lineHeight: 1 }}>
                        {profile.name}
                        <span style={{ color: "#ff5c7a" }}>.</span>
                    </div>
                    <div style={{ display: "flex", fontSize: 42, marginTop: 34, color: "#ff5c7a" }}>{profile.role}</div>
                    <div style={{ display: "flex", fontSize: 36, marginTop: 14, color: "#c9c9cf" }}>
                        LLM pipelines, automation and full-stack tools
                    </div>
                </div>

                <svg width="1040" height="170" viewBox="0 0 1040 170" fill="none">
                    {NODES.slice(0, -1).flatMap((x) =>
                        Array.from({ length: 8 }, (_, i) => (
                            <circle key={`${x}-${i}`} cx={x + 46 + i * 17} cy="140" r="3.5" fill={OK} />
                        ))
                    )}
                    {NODES.map((x) => (
                        <circle key={x} cx={x} cy="140" r="26" fill={OK} />
                    ))}
                    {NODES.map((x) => (
                        <path
                            key={x}
                            d={`M${x - 10} 141l7 7 14-15`}
                            stroke={INK}
                            strokeWidth="5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    ))}
                    {/* The repair bot, happy */}
                    <g
                        transform={`translate(${LAST - 42} 4) scale(2.7)`}
                        stroke="#ffffff"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M16 8V4" />
                        <circle cx="16" cy="3" r="2" fill={OK} stroke="none" />
                        <rect x="4" y="8" width="24" height="16" rx="5" fill="#111113" />
                        <path d="M10 17q2-3 4 0M18 17q2-3 4 0" stroke={OK} />
                        <path d="M9 24v7h14v-7" fill="#111113" />
                        <circle cx="11" cy="35" r="2.5" />
                        <circle cx="21" cy="35" r="2.5" />
                        <path d="M24 27l8 3M32 30l4 1.5M39.5 29a3.5 3.5 0 1 0 .5 5.500" />
                    </g>
                </svg>
            </div>
        ),
        { ...size, fonts: [{ name: "Clash", data: clash, weight: 600, style: "normal" }] }
    )
}
