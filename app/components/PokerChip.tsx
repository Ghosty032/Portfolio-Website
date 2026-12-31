import type { toolbox } from "../data"

export type ChipColor = (typeof toolbox)[number]["color"]

// Body, top and edge spots, then the name
const COLORS: Record<ChipColor, { body: string; top: string; spot: string; text: string }> = {
    red: { body: "#c8102e", top: "#d92540", spot: "#f6f1e7", text: "#fff" },
    blue: { body: "#2152f2", top: "#3f6bf5", spot: "#f6f1e7", text: "#fff" },
    paper: { body: "#f6f1e7", top: "#fffaf0", spot: "#c8102e", text: "#0a0a0b" },
    black: { body: "#232328", top: "#34343b", spot: "#f6f1e7", text: "#fff" },
}

// A chip seen from slightly above, in SVG units: an oval top and an edge below it
export const W = 240
export const H = 86
export const EDGE = 44
const RX = 118
const RY = 20
const TOP = 21
// How far a flat, face-on chip has to tip back to look like that
export const TILT = (Math.acos(RY / RX) * 180) / Math.PI

// A point on the oval. 0 degrees faces you, 90 is the right-hand side.
const point = (degrees: number, down = 0, size = 1) => {
    const a = (degrees * Math.PI) / 180
    return `${(W / 2 + Math.sin(a) * RX * size).toFixed(1)} ${(TOP + Math.cos(a) * RY * size + down).toFixed(1)}`
}
const HALF_SPOT = 9
const TOP_SPOTS = [0, 60, 120, 180, 240, 300]
    .map((d) => `M${point(d - HALF_SPOT)}L${point(d + HALF_SPOT)}L${point(d + HALF_SPOT, 0, 0.8)}L${point(d - HALF_SPOT, 0, 0.8)}Z`)
    .join("")
// Only the two beside the name: the front one would sit behind it
const EDGE_SPOTS = [-60, 60]
    .map((d) => `M${point(d - HALF_SPOT)}L${point(d + HALF_SPOT)}L${point(d + HALF_SPOT, EDGE)}L${point(d - HALF_SPOT, EDGE)}Z`)
    .join("")
const EDGE_SHAPE = `M${point(-90)}A${RX} ${RY} 0 0 0 ${point(90)}V${TOP + EDGE}A${RX} ${RY} 0 0 1 ${point(-90, EDGE)}Z`

// Shared by every StackedChip. Goes on the page once.
export function ChipDefs() {
    return (
        <svg aria-hidden="true" className="absolute h-0 w-0">
            <defs>
                <linearGradient id="chip-shade">
                    <stop offset="0" stopOpacity="0.55" />
                    <stop offset="0.25" stopOpacity="0.08" />
                    <stop offset="0.45" stopOpacity="0" />
                    <stop offset="0.75" stopOpacity="0.12" />
                    <stop offset="1" stopOpacity="0.6" />
                </linearGradient>
                <path id="chip-name" d={`M${point(-90, EDGE / 2 + 7)}A${RX} ${RY} 0 0 0 ${point(90, EDGE / 2 + 7)}`} />
            </defs>
        </svg>
    )
}

// Lying in a stack, with its name on the edge. A flat drawing, so it costs nothing at rest.
export function StackedChip({ name, color }: { name: string; color: ChipColor }) {
    const colors = COLORS[color]
    return (
        <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true" className="block w-full">
            <path d={EDGE_SHAPE} fill={colors.body} />
            <path d={EDGE_SPOTS} fill={colors.spot} />
            <path d={EDGE_SHAPE} fill="url(#chip-shade)" stroke="#0a0a0b" strokeOpacity="0.55" strokeWidth="1.5" />
            <text fill={colors.text} fontSize="20" fontWeight="600" textAnchor="middle">
                <textPath href="#chip-name" startOffset="50%">
                    {name}
                </textPath>
            </text>
            <ellipse cx={W / 2} cy={TOP} rx={RX} ry={RY} fill={colors.top} />
            <path d={TOP_SPOTS} fill={colors.spot} />
            <ellipse cx={W / 2} cy={TOP} rx={RX * 0.8} ry={RY * 0.8} fill={colors.body} />
            <ellipse cx={W / 2} cy={TOP} rx={RX * 0.62} ry={RY * 0.62} fill={colors.top} stroke={colors.spot} strokeOpacity="0.6" />
            <ellipse cx={W / 2} cy={TOP} rx={RX} ry={RY} fill="none" stroke="#fff" strokeOpacity="0.3" />
        </svg>
    )
}

// Flat panels around the edge, in degrees from the front: two to a spot, four in between
const PANELS = [0, 60, 120, 180, 240, 300].flatMap((spot) => [
    ...[-4.5, 4.5].map((d) => ({ at: spot + d, wide: 9, spot: spot !== 0 })),
    ...[14.25, 24.75, 35.25, 45.75].map((d) => ({ at: spot + d, wide: 10.5, spot: false })),
])
const SPOTS = (spot: string, rest: string) => `repeating-conic-gradient(from -${HALF_SPOT}deg, ${spot} 0 ${HALF_SPOT * 2}deg, ${rest} ${HALF_SPOT * 2}deg 60deg)`

// The same chip in 3D, for the flip: blank on the front, its name on the back.
// No spot at the front of the edge, which is where the stacked chip has its name.
export function SolidChip({ name, color, size }: { name: string; color: ChipColor; size: number }) {
    const colors = COLORS[color]
    const words = name.split(" ")
    const longest = Math.max(...words.map((word) => word.length))
    const thick = size * (EDGE / (RX * 2))
    return (
        <span className="absolute inset-0 [transform-style:preserve-3d]">
            {PANELS.map(({ at, wide, spot }) => {
                // A little too wide, so no gaps show between them
                const width = 2 * (size / 2) * Math.tan((wide * Math.PI) / 360) + 1
                const side = Math.abs(Math.sin((at * Math.PI) / 180))
                return (
                    <span
                        key={at}
                        className="absolute left-1/2 top-1/2 [backface-visibility:hidden]"
                        style={{
                            width,
                            height: thick,
                            margin: `${-thick / 2}px ${-width / 2}px`,
                            background: `color-mix(in srgb, #000 ${Math.round(side ** 4 * 55)}%, ${spot ? colors.spot : colors.body})`,
                            transform: `rotateZ(${-at}deg) translateY(${size / 2 - 0.5}px) rotateX(-90deg)`,
                        }}
                    />
                )
            })}
            {[false, true].map((named) => (
                <span
                    key={String(named)}
                    className="absolute inset-0 rounded-full [backface-visibility:hidden] [container-type:inline-size]"
                    style={{
                        background: SPOTS(colors.spot, colors.top),
                        boxShadow: "inset 0 0 0 1px rgb(255 255 255 / 0.3)",
                        transform: `${named ? "rotateX(180deg) " : ""}translateZ(${thick / 2 + 0.5}px)`,
                    }}
                >
                    <span className="absolute inset-[10%] rounded-full" style={{ background: colors.body }} />
                    <span
                        className={`absolute flex flex-col items-center justify-center rounded-full border font-display font-semibold leading-[1.05] tracking-tight ${named ? "inset-[13.5%]" : "inset-[19%]"}`}
                        style={{
                            background: colors.top,
                            borderColor: `color-mix(in srgb, ${colors.spot} 60%, transparent)`,
                            color: colors.text,
                            fontSize: `${Math.min(17, 105 / longest)}cqw`,
                        }}
                    >
                        {named && words.map((word) => <span key={word}>{word}</span>)}
                    </span>
                </span>
            ))}
        </span>
    )
}
