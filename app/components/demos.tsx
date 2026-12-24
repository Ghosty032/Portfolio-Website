import { Check, Linkedin } from "lucide-react"
import { profile } from "../data"

// Small animated illustrations of what a project does. Each one is a pure
// function of `step`; Work.tsx runs the clock. `ms` is how long each step holds,
// so a demo is finished once step reaches ms.length.
export type Demo = {
    ms: number[]
    // Shown above the demo, one per step
    captions: string[]
    // Read out instead of the drawing
    alt: string
    View: (props: { step: number }) => React.ReactNode
}

/* VaultFlow: a pile of files sorts itself into an ordered roadmap. */

const files = [
    { kind: "PPTX", file: "week-1-slides", topic: "Vectors and matrices", where: "slide 4", pile: "left-[2%] top-[118px] -rotate-6" },
    { kind: "PDF", file: "lecture-notes", topic: "Gradients", where: "page 12", pile: "left-[36%] top-[14px] rotate-3" },
    { kind: "Video", file: "neural nets, explained", topic: "Backpropagation", where: "14:32", pile: "left-[8%] top-[52px] rotate-6" },
    { kind: "DOCX", file: "tutorial-3", topic: "Training a network", where: "page 3", pile: "left-[42%] top-[150px] -rotate-3" },
]
const rows = ["top-0", "top-[56px]", "top-[112px]", "top-[168px]"]

function VaultFlowView({ step }: { step: number }) {
    const matching = step === 1
    const sorted = step >= 2
    return (
        <div className="relative h-[216px]">
            {files.map((f, i) => (
                <div
                    key={f.file}
                    className={`absolute h-12 rounded-lg border bg-panel transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                        sorted ? `left-0 w-full rotate-0 ${rows[i]}` : `w-[56%] sm:w-[44%] ${f.pile}`
                    } ${matching ? "border-accent/60" : "border-white/15"}`}
                    style={{ transitionDelay: sorted ? `${i * 110}ms` : "0ms" }}
                >
                    <div
                        className={`absolute inset-0 flex items-center gap-3 px-3 transition-opacity duration-300 motion-reduce:transition-none ${sorted ? "opacity-0" : ""}`}
                    >
                        <Kind>{f.kind}</Kind>
                        <span className="truncate font-mono text-xs text-soft">{f.file}</span>
                    </div>
                    <div
                        className={`absolute inset-0 flex items-center gap-3 px-3 transition-opacity duration-500 motion-reduce:transition-none sm:gap-4 sm:px-4 ${sorted ? "" : "opacity-0"}`}
                        style={{ transitionDelay: sorted ? `${300 + i * 110}ms` : "0ms" }}
                    >
                        <span className="w-4 shrink-0 font-display text-lg font-semibold text-accent">{i + 1}</span>
                        <span className="min-w-0 flex-1 truncate text-sm text-white sm:text-base">{f.topic}</span>
                        <span className="hidden sm:block">
                            <Kind>{f.kind}</Kind>
                        </span>
                        <span className="shrink-0 text-right font-mono text-xs text-soft sm:w-16">{f.where}</span>
                    </div>
                </div>
            ))}
        </div>
    )
}

function Kind({ children }: { children: React.ReactNode }) {
    return (
        <span className="shrink-0 rounded border border-white/15 px-1.5 py-0.5 font-mono text-[10px] text-muted">{children}</span>
    )
}

/* FashAr: tags the clothes in a photo, spots what's missing, fills the gaps. */

const gaps = [
    { slot: "Trousers", item: "Black chinos", Drawing: Trousers },
    { slot: "Shoes", item: "White sneakers", Drawing: Sneaker },
]

function FashArView({ step }: { step: number }) {
    return (
        <div className="grid h-[216px] grid-cols-[minmax(0,5fr)_minmax(0,6fr)] gap-3 sm:gap-6">
            {/* The uploaded photo */}
            <div className="relative overflow-hidden rounded-xl bg-[#d9d4cb]">
                <Jacket />
                <div
                    className={`absolute inset-x-0 h-0.5 bg-accent shadow-[0_0_18px_5px_rgb(43_218_206/0.6)] transition-[top,opacity] duration-1000 ease-in-out motion-reduce:transition-none ${
                        step === 0 ? "top-0 opacity-0" : step === 1 ? "top-full opacity-100" : "top-full opacity-0"
                    }`}
                />
                <Tag className="left-2 top-3" shown={step >= 2}>
                    Denim jacket
                </Tag>
                <Tag className="bottom-3 right-2" shown={step >= 2} delay={250}>
                    White tee
                </Tag>
            </div>

            {/* What would complete it */}
            <div className="grid grid-rows-2 gap-3">
                {gaps.map(({ slot, item, Drawing }, i) => {
                    const found = step >= 4
                    return (
                        <div
                            key={slot}
                            className={`relative overflow-hidden rounded-xl border border-dashed transition-colors duration-500 motion-reduce:transition-none ${step === 3 ? "border-accent/70" : "border-white/20"}`}
                        >
                            <p
                                className={`absolute inset-0 flex items-center justify-center px-2 text-center font-mono text-xs transition-colors duration-500 motion-reduce:transition-none ${step === 3 ? "text-accent" : "text-muted"}`}
                            >
                                {step >= 3 ? `${slot} missing` : "?"}
                            </p>
                            <div
                                className={`absolute inset-0 flex items-center gap-2 bg-[#d9d4cb] pr-3 text-ink transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:gap-4 ${found ? "" : "translate-x-[105%]"}`}
                                style={{ transitionDelay: found ? `${i * 220}ms` : "0ms" }}
                            >
                                <Drawing />
                                <p className="min-w-0 text-sm font-medium leading-tight sm:text-base">{item}</p>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

function Tag({
    children,
    className,
    shown,
    delay = 0,
}: {
    children: React.ReactNode
    className: string
    shown: boolean
    delay?: number
}) {
    return (
        <span
            className={`absolute rounded-md bg-ink px-2 py-1 font-mono text-[11px] text-white transition duration-500 motion-reduce:transition-none ${className} ${shown ? "" : "translate-y-1.5 opacity-0"}`}
            style={{ transitionDelay: shown ? `${delay}ms` : "0ms" }}
        >
            {children}
        </span>
    )
}

function Jacket() {
    return (
        <svg viewBox="0 0 200 190" className="absolute inset-0 m-auto h-[88%] w-full" strokeLinejoin="round" strokeLinecap="round">
            {/* Tee */}
            <path d="M78 26q22 18 44 0l8 10v128H70V36z" fill="#fbfaf7" />
            <path d="M78 26q22 20 44 0" fill="none" stroke="#cfcac0" strokeWidth="3" />
            {/* Sleeves */}
            <path d="M58 34 24 62 12 142l24 6 18-62z" fill="#48698c" />
            <path d="M142 34l34 28 12 80-24 6-18-62z" fill="#48698c" />
            <path d="M12 142l24 6-2 10-24-6zM188 142l-24 6 2 10 24-6z" fill="#3b5774" />
            {/* Open front panels */}
            <path d="M74 22 54 36v132h34l-4-80z" fill="#5a7ea4" />
            <path d="M126 22l20 14v132h-34l4-80z" fill="#5a7ea4" />
            {/* Collar */}
            <path d="M74 22l-14 12 12 18 12-22zM126 22l14 12-12 18-12-22z" fill="#6f93b8" />
            {/* Pockets, hem and stitching */}
            <path d="M59 76h20v20l-10 5-10-5zM121 76h20v20l-10 5-10-5z" fill="#4f7196" />
            <path d="M59 82h20M121 82h20M54 158h33M113 158h33" fill="none" stroke="#d9b777" strokeWidth="1.5" strokeDasharray="3 3" />
            <path d="M84 116h.1M85 140h.1M116 116h.1M115 140h.1" stroke="#d9b777" strokeWidth="5" />
        </svg>
    )
}

function Trousers() {
    return (
        <svg viewBox="0 0 80 100" className="h-[84%] w-[42%] shrink-0" strokeLinejoin="round">
            <path d="M22 8h36l8 84H46L40 38l-6 54H14z" fill="#26262b" />
            <path d="M22 8h36l.8 8H21.200z" fill="#3a3a41" />
            <path d="M40 16v20M25 18q0 8-5 10M55 18q0 8 5 10" fill="none" stroke="#55555e" strokeWidth="1.5" />
        </svg>
    )
}

function Sneaker() {
    return (
        <svg viewBox="0 0 110 80" className="h-[74%] w-[42%] shrink-0" strokeLinejoin="round" strokeLinecap="round">
            <path d="M12 22q8 8 20 2l8-6 24 22 26 8q10 4 10 14H10q-4-20 2-40z" fill="#fbfaf7" />
            <path d="M12 22q8 8 20 2l4 14q-14 8-26 4z" fill="#cfd6d5" />
            <path d="M8 60h93q2 10-6 10H14q-7 0-6-10z" fill="#b4b0a7" />
            <path d="M42 30l9-6M49 37l9-6M56 43l9-5" stroke="#8d8a83" strokeWidth="3" />
        </svg>
    )
}

/* Retinal OCT: a scan is swept patch by patch, then each condition is scored. */

const conditions = [
    { name: "CNV", score: 14 },
    { name: "DME", score: 9 },
    { name: "Drusen", score: 88 },
    { name: "Normal", score: 6 },
]
const topScore = Math.max(...conditions.map((c) => c.score))

// The drawn retina: smooth surface with the central dip, and a lower layer
// pushed up by a few drusen-like bumps. Rounded so server and client agree.
const bell = (x: number, center: number, width: number) => Math.exp(-(((x - center) / width) ** 2))
const surface = (x: number) => 62 + 34 * bell(x, 160, 42) + 5 * Math.cos(x / 60)
const base = (x: number) =>
    146 + 5 * Math.cos(x / 60) - 15 * bell(x, 84, 13) - 20 * bell(x, 118, 15) - 13 * bell(x, 222, 14) - 9 * bell(x, 250, 10)
const xs = Array.from({ length: 65 }, (_, i) => i * 5)
const band = (from: number, to: number) => {
    const at = (x: number, t: number) => `${x} ${(surface(x) + (base(x) - surface(x)) * t).toFixed(1)}`
    return `M${xs.map((x) => at(x, from)).join("L")}L${[...xs].reverse().map((x) => at(x, to)).join("L")}Z`
}
const layers = [
    { d: band(0, 0.14), fill: "#c4c4c4" },
    { d: band(0.14, 0.36), fill: "#7d7d7d" },
    { d: band(0.36, 0.46), fill: "#4b4b4b" },
    { d: band(0.46, 0.6), fill: "#878787" },
    { d: band(0.6, 0.82), fill: "#333333" },
    { d: band(0.82, 0.88), fill: "#a5a5a5" },
    { d: band(0.88, 0.96), fill: "#3d3d3d" },
    { d: band(0.96, 1.1), fill: "#ececec" },
    { d: band(1.1, 1.5), fill: "url(#oct-deep)" },
]
const COLS = 8
const ROWS = 5

function OctView({ step }: { step: number }) {
    return (
        <div className="grid h-[216px] grid-cols-[minmax(0,5fr)_minmax(0,6fr)] gap-4 sm:gap-8">
            <div className="relative overflow-hidden rounded-xl border border-white/15 bg-black">
                <svg viewBox="0 0 320 216" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
                    <defs>
                        <linearGradient id="oct-deep" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0" stopColor="#6a6a6a" />
                            <stop offset="1" stopColor="#000" />
                        </linearGradient>
                        <filter id="oct-speckle" x="0" y="0" width="1" height="1">
                            <feTurbulence type="fractalNoise" baseFrequency="0.9 0.6" numOctaves="2" seed="4" />
                            <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.6 0 0 0 -0.55" />
                        </filter>
                    </defs>
                    {layers.map((l) => (
                        <path key={l.d.slice(0, 24) + l.fill} d={l.d} fill={l.fill} />
                    ))}
                    <rect width="320" height="216" filter="url(#oct-speckle)" />
                </svg>
                {/* The network looks at the whole scan in patches */}
                <div className="absolute inset-0 grid grid-cols-8 grid-rows-5">
                    {Array.from({ length: COLS * ROWS }, (_, i) => (
                        <span
                            key={i}
                            className={step === 1 ? "animate-patch border border-accent/70 bg-accent/25 opacity-0" : "opacity-0"}
                            style={{ animationDelay: `${(i % COLS) * 130 + Math.floor(i / COLS) * 40}ms` }}
                        />
                    ))}
                </div>
            </div>

            <ul className="flex flex-col justify-between py-1">
                {conditions.map((c, i) => {
                    const scored = step >= 2
                    const top = c.score === topScore && step >= 3
                    return (
                        <li key={c.name}>
                            <p
                                className={`flex items-center justify-between text-sm transition-colors duration-500 motion-reduce:transition-none sm:text-base ${top ? "text-white" : "text-muted"}`}
                            >
                                {c.name}
                                <span
                                    className={`font-mono text-[11px] text-accent transition-opacity duration-500 motion-reduce:transition-none ${top ? "" : "opacity-0"}`}
                                >
                                    likely
                                </span>
                            </p>
                            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                                <div
                                    className={`h-full origin-left rounded-full transition duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${top ? "bg-accent" : "bg-white/40"}`}
                                    style={{
                                        transform: `scaleX(${scored ? c.score / 100 : 0})`,
                                        transitionDelay: step === 2 ? `${i * 120}ms` : "0ms",
                                    }}
                                />
                            </div>
                        </li>
                    )
                })}
            </ul>
        </div>
    )
}

/* LinkedIn automation: headlines come in, one becomes a scheduled post. */

const headlines = ["Chip supply eases again", "Small models close the gap", "New open vision model"]
const PICKED = 1
const post = "Smaller models are catching up. The difference isn't size, it's better training data.".split(" ")

function LinkedInView({ step }: { step: number }) {
    const drafted = step >= 3
    return (
        <div className="grid h-[216px] grid-cols-[minmax(0,5fr)_minmax(0,6fr)] gap-3 sm:gap-6">
            <ul className="grid grid-rows-3 gap-3">
                {headlines.map((h, i) => {
                    const picked = i === PICKED && step >= 2
                    return (
                        <li
                            key={h}
                            className={`flex items-center rounded-lg border bg-panel px-3 text-xs leading-snug transition-all duration-500 ease-out motion-reduce:transition-none sm:px-4 sm:text-sm ${
                                step === 0 ? "-translate-x-6 opacity-0" : step >= 2 && !picked ? "opacity-35" : ""
                            } ${picked ? "border-accent text-white" : "border-white/15 text-soft"}`}
                            style={{ transitionDelay: step === 1 ? `${i * 220}ms` : "0ms" }}
                        >
                            {h}
                        </li>
                    )
                })}
            </ul>

            <div className="relative flex flex-col overflow-hidden rounded-xl bg-[#f4f2ee] p-3 text-ink sm:p-5">
                <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-[11px] font-semibold text-white">
                        ST
                    </span>
                    <p className="min-w-0 flex-1 truncate text-xs font-semibold sm:text-sm">{profile.name}</p>
                    <Linkedin className="h-4 w-4 shrink-0 text-[#0a66c2]" />
                </div>
                <p className="mt-3 text-[13px] leading-snug sm:text-base">
                    {post.map((word, i) => (
                        <span
                            key={i}
                            className={`transition-opacity duration-150 motion-reduce:transition-none ${drafted ? "" : "opacity-0"}`}
                            style={{ transitionDelay: step === 3 ? `${i * 130}ms` : "0ms" }}
                        >
                            {word}{" "}
                        </span>
                    ))}
                </p>
                <p
                    className={`mt-auto inline-flex items-center gap-1.5 self-start rounded-full bg-[#0a66c2] px-2.5 py-1 text-[11px] font-medium text-white transition duration-300 ease-out motion-reduce:transition-none ${step >= 4 ? "" : "scale-150 opacity-0"}`}
                >
                    <Check className="h-3 w-3" strokeWidth={3} /> Scheduled
                </p>
            </div>
        </div>
    )
}

export const demos = {
    vaultflow: {
        ms: [1200, 1300, 1400],
        captions: ["Your course material", "Matching the same idea across files", "Putting topics in order", "What to learn first, and where it is"],
        alt: "Four course files, from slides to a video, are sorted into a numbered roadmap. Each topic points to an exact slide, page or timestamp.",
        View: VaultFlowView,
    },
    fashar: {
        ms: [800, 1100, 1300, 1300, 1100],
        captions: ["Upload a photo", "Reading the clothes", "Tagging what's there", "Finding the gaps", "Searching the catalog", "Outfit complete"],
        alt: "A photo of a denim jacket and white tee is tagged. The missing trousers and shoes are filled in with black chinos and white sneakers from the catalog.",
        View: FashArView,
    },
    oct: {
        ms: [900, 1700, 1500],
        captions: ["Upload an eye scan", "Reading it patch by patch", "Scoring each condition", "Most likely: drusen"],
        alt: "A drawn retinal scan is read patch by patch, then scored for CNV, DME, drusen and normal. Drusen scores highest.",
        View: OctView,
    },
    linkedin: {
        ms: [400, 1500, 1100, 2300],
        captions: ["Checking AI news", "Collecting headlines", "Picking a story", "Writing the post", "Ready to publish"],
        alt: "Three AI headlines come in. One is picked, written up as a short LinkedIn post and scheduled.",
        View: LinkedInView,
    },
} satisfies Record<string, Demo>

export type DemoName = keyof typeof demos
