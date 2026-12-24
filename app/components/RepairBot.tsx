export type BotMood = "idle" | "working" | "happy"

// The robot that fixes broken runs. Naps when idle, swings a wrench when working.
export default function RepairBot({ mood }: { mood: BotMood }) {
    const awake = mood !== "idle"
    return (
        <svg
            viewBox="0 0 44 40"
            className={`h-10 w-11 overflow-visible transition-colors duration-300 ${awake ? "text-white" : "text-muted"}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            {/* Antenna */}
            <path d="M16 8V4" />
            <circle cx="16" cy="3" r="2" stroke="none" className={awake ? "fill-ok" : "fill-muted"} />
            {/* Head */}
            <rect x="4" y="8" width="24" height="16" rx="5" className="fill-panel" />
            {mood === "idle" && <path d="M10 17h4M18 17h4" />}
            {mood === "working" && (
                <g stroke="none" className="fill-ok">
                    <circle cx="12" cy="16" r="2.25" />
                    <circle cx="20" cy="16" r="2.25" />
                </g>
            )}
            {mood === "happy" && <path d="M10 17q2-3 4 0M18 17q2-3 4 0" className="stroke-ok" />}
            {/* Body and wheels */}
            <path d="M9 24v7h14v-7" className="fill-panel" />
            <circle cx="11" cy="35" r="2.5" />
            <circle cx="21" cy="35" r="2.5" />
            {/* Arm and wrench */}
            <g className={mood === "working" ? "animate-wrench" : ""} style={{ transformOrigin: "24px 27px" }}>
                <path d="M24 27l8 3" />
                {awake && <path d="M32 30l4 1.500M39.500 29a3.500 3.500 0 1 0 .5 5.500" />}
            </g>
        </svg>
    )
}
