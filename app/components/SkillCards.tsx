"use client"

import { useEffect, useRef, useState } from "react"
import { useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion"
import * as m from "framer-motion/m"
import { ArrowLeft } from "lucide-react"
import { skills, suits, type Skill } from "../data"
import { runCardGradient } from "./cardGradient"
import { CardBack, CardEdge, Shine, useLean } from "./PlayingCard"
import Suit from "./Suit"
import { useReduced } from "./useReduced"

const COUNT = skills.length
// Kept clear for the name, resume and menu button
const TOP = 68
const BOTTOM = 8
// The hint and "Turn all over" sit between the name and resume. Phones have no
// room there, so they get a row of their own.
const hintRow = (width: number) => (width < 768 ? 44 : 0)
const GAP = 10
const HOVER_MS = 500
// Screens of scrolling the deal takes, and how far through it the cards are
// laid out and can be played
const TRAVEL = 2.75
const COVERED = 0.8
// Scrolling back up past here turns the cards face down and gathers them
const LIFTED = 0.74
const FLIP_MS = 700
// Poker card, width over height
const SHAPE = 5 / 7

const clamp = (n: number) => Math.min(1, Math.max(0, n))
const between = (p: number, from: number, to: number) => clamp((p - from) / (to - from))
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)
const mix = (a: number, b: number, t: number) => a + (b - a) * t

type Table = { w: number; h: number }

type Layout = { cols: number; rows: number; height: number }
let lastLayout: { w: number; h: number; layout: Layout } | undefined

// The layout that gives the biggest cards on this table. Asked for many times a
// frame during the deal, so the answer is kept until the table changes size.
function layout({ w: W, h: H }: Table): Layout {
    if (lastLayout?.w === W && lastLayout.h === H) return lastLayout.layout
    let best = { cols: 1, height: 0 }
    for (const cols of [2, 3, 4, 8]) {
        const rows = Math.ceil(COUNT / cols)
        const height = Math.min((H - TOP - hintRow(W) - BOTTOM - 20 * rows) / rows, (W - GAP * (cols + 1)) / cols / SHAPE)
        if (height > best.height) best = { cols, height }
    }
    lastLayout = { w: W, h: H, layout: { ...best, rows: Math.ceil(COUNT / best.cols) } }
    return lastLayout.layout
}

// Where card i sits at progress p: a line that opens into a deck, a poker hand,
// a rush that covers the screen, then cards laid out in rows. Cards keep their
// shape throughout. cx and cy are the card's centre.
function place(i: number, p: number, table: Table) {
    const { w: W, h: H } = table
    const deckH = Math.min(290, H * 0.4, W * 0.55)
    const deckW = deckH * SHAPE
    const mid = i - (COUNT - 1) / 2

    const fan = ease(between(p, 0.2, 0.4))
    const spread = Math.min(deckW * 0.45, (W - deckW * 1.55 - 30) / (COUNT - 1))
    const fanX = W / 2 + mid * spread * fan
    const fanY = H * 0.56 + mid ** 2 * 5 * fan

    const { cols, rows, height: rowH } = layout(table)
    const row = Math.floor(i / cols)
    const inRow = Math.min(cols, COUNT - row * cols)
    const col = (i % cols) - (inRow - 1) / 2

    const cellW = W / inRow
    const cellH = H / rows
    const coverX = W / 2 + col * cellW
    const coverY = (row + 0.5) * cellH
    const coverH = Math.max(cellW / SHAPE, cellH) * 1.08

    const gapX = Math.min(20, (W - cols * rowH * SHAPE) / (cols + 1))
    const tableH = H - TOP - hintRow(W) - BOTTOM
    const gapY = (tableH - rows * rowH) / rows
    const rowX = W / 2 + col * (rowH * SHAPE + gapX)
    const rowY = TOP + hintRow(W) + (row + 0.5) * (rowH + gapY)

    const cover = ease(between(p, 0.43 + i * 0.006, 0.57 + i * 0.006))
    const settle = ease(between(p, 0.65 + i * 0.005, 0.76 + i * 0.005))
    const height = mix(mix(deckH, coverH, cover), rowH, settle)
    const width = height * SHAPE
    const cx = mix(mix(fanX, coverX, cover), rowX, settle)
    const cy = mix(mix(fanY, coverY, cover), rowY, settle)
    return {
        width,
        height,
        cx,
        cy,
        rotate: mix(mid * 7 * fan, 0, cover),
        scaleY: ease(between(p, 0.11, 0.2)),
    }
}

// One card back, drawn at its place in the deal. Matches CardBack.
function drawBack(ctx: CanvasRenderingContext2D, card: ReturnType<typeof place>, source: HTMLCanvasElement, { w, h }: Table, scale: number) {
    const { width, height } = card
    const box = (x: number, radius: number, y = x) => {
        ctx.beginPath()
        ctx.roundRect(x - width / 2, y - height / 2, width - x * 2, height - y * 2, radius)
    }
    ctx.save()
    ctx.translate(card.cx, card.cy)
    ctx.rotate((card.rotate * Math.PI) / 180)
    ctx.scale(1, card.scaleY)

    // A real blur is slow, and this is only ever black on nearly black
    ctx.fillStyle = "rgb(0 0 0 / 0.12)"
    for (const spread of [-5, -2.5]) {
        box(spread, width * 0.055 - spread)
        ctx.fill()
    }
    ctx.fillStyle = "#f6f1e7"
    box(0, width * 0.055)
    ctx.fill()

    const edge = width * 0.045
    ctx.save()
    box(edge, width * 0.036)
    ctx.clip()
    ctx.rotate((-card.rotate * Math.PI) / 180)
    ctx.drawImage(source, -card.cx - w * 0.2, -card.cy - h * 0.2, w * 1.4, h * 1.4)
    ctx.restore()

    ctx.strokeStyle = "rgb(246 241 231 / 0.45)"
    ctx.lineWidth = scale
    box(edge + (width - edge * 2) * 0.04, width * 0.027, edge + (height - edge * 2) * 0.04)
    ctx.stroke()
    ctx.restore()
}

// Runs the gradient while the section is on screen. During the deal every card is
// drawn into one canvas; once they have landed, each real card gets its own piece.
function useCardBacks(
    dealRef: React.RefObject<HTMLCanvasElement | null>,
    canvases: React.RefObject<(HTMLCanvasElement | null)[]>,
    progress: MotionValue<number>,
    { w, h }: Table,
    active: boolean,
    // The deal is being drawn, and the real cards are hidden
    dealing: boolean,
    // No backs showing, nothing to paint
    idle: boolean,
) {
    const now = useRef({ dealing, idle })
    useEffect(() => {
        now.current = { dealing, idle }
    }, [dealing, idle])

    useEffect(() => {
        const deal = dealRef.current
        const ctx = deal?.getContext("2d")
        if (!active || !w || !h || !deal || !ctx) return
        const table = { w, h }
        // Phones have the most pixels and the least power, and the cards are moving
        const density = Math.min(window.devicePixelRatio, w < 768 ? 1.5 : 2)
        deal.width = Math.round(w * density)
        deal.height = Math.round(h * density)
        const finalHeight = layout(table).height
        let empty = true
        let lastP = -1
        let movedAt = 0

        // A quarter of full size is plenty for something this soft. It reaches past
        // the table on every side, because the covering cards do too.
        return runCardGradient({
            width: Math.round((w * 1.4) / 4),
            height: Math.round((h * 1.4) / 4),
            unit: finalHeight / 4,
            // The deal follows the scroll, so it needs every frame until that settles
            smooth: () => {
                const p = progress.get()
                if (p !== lastP) movedAt = performance.now()
                lastP = p
                return now.current.dealing && performance.now() - movedAt < 300
            },
            // Still a line, no cards to paint
            skip: () => now.current.idle || (progress.get() < 0.1 && empty),
            paint: (source) => {
                const p = progress.get()
                if (now.current.dealing) {
                    ctx.setTransform(density, 0, 0, density, 0, 0)
                    ctx.clearRect(0, 0, w, h)
                    empty = p < 0.1
                    // Only the top of the deck shows until it fans out
                    for (let i = p < 0.19 ? COUNT - 1 : 0; i < COUNT && !empty; i++) {
                        const card = place(i, p, table)
                        drawBack(ctx, card, source, table, card.height / finalHeight)
                    }
                    // The real cards take over soon: have them ready
                    if (p < LIFTED) return
                }
                canvases.current.forEach((canvas, i) => {
                    const back = canvas?.getContext("2d")
                    if (!canvas || !back) return
                    const card = place(i, now.current.dealing ? 1 : p, table)
                    back.setTransform(canvas.width / card.width, 0, 0, canvas.height / card.height, canvas.width / 2, canvas.height / 2)
                    back.rotate((-card.rotate * Math.PI) / 180)
                    back.drawImage(source, -card.cx - w * 0.2, -card.cy - h * 0.2, w * 1.4, h * 1.4)
                })
            },
        })
    }, [dealRef, canvases, progress, w, h, active])
}

export default function SkillCards() {
    const sectionRef = useRef<HTMLDivElement>(null)
    const tableRef = useRef<HTMLDivElement>(null)
    const backRef = useRef<HTMLButtonElement>(null)
    const cardRefs = useRef<(HTMLButtonElement | null)[]>([])
    const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([])
    const dealRef = useRef<HTMLCanvasElement>(null)
    const gatherTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
    const reduced = useReduced()
    const [table, setTable] = useState<Table>({ w: 0, h: 0 })
    const [covered, setCovered] = useState(false)
    // The deal is drawn in one canvas. The real cards, which can turn over and be
    // clicked, wait hidden at their final places until it ends.
    const [dealing, setDealing] = useState(true)
    const [faceUp, setFaceUp] = useState<ReadonlySet<number>>(new Set())
    const [played, setPlayed] = useState<number | null>(null)
    const [onScreen, setOnScreen] = useState(false)

    const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] })
    // Glides after the scroll, so jumpy wheels and thumbs still deal smoothly
    const progress = useSpring(scrollYProgress, { stiffness: 400, damping: 40, mass: 0.5, restDelta: 0.0002 })
    useMotionValueEvent(progress, "change", (p) => {
        setCovered(p >= COVERED)
        if (p >= COVERED) {
            clearTimeout(gatherTimer.current)
            gatherTimer.current = undefined
            setDealing(false)
        } else if (p < LIFTED && !dealing && !gatherTimer.current) {
            const flips = faceUp.size > 0
            if (flips) setFaceUp(new Set())
            gatherTimer.current = setTimeout(() => {
                gatherTimer.current = undefined
                setDealing(true)
            }, flips ? FLIP_MS : 0)
        }
    })
    useEffect(() => () => clearTimeout(gatherTimer.current), [])
    // Functions, not ranges: framer-motion hands a ranged opacity to the browser
    // before sectionRef is set, and it then follows the whole page's scroll
    const headingOpacity = useTransform(() => 1 - between(progress.get(), 0.43, 0.54))
    const barOpacity = useTransform(() => between(progress.get(), 0.75, COVERED))
    const lineScale = useTransform(() => mix(0.02, 1, between(progress.get(), 0, 0.11)))
    const lineOpacity = useTransform(() => 1 - between(progress.get(), 0.14, 0.2))

    const ready = covered || reduced
    const allUp = faceUp.size === COUNT || reduced

    useEffect(() => {
        const el = tableRef.current
        if (!el) return
        const ro = new ResizeObserver(() => setTable({ w: el.clientWidth, h: el.clientHeight }))
        ro.observe(el)
        const io = new IntersectionObserver((entries) => setOnScreen(entries[entries.length - 1].isIntersecting), { rootMargin: "60%" })
        io.observe(el)
        return () => {
            ro.disconnect()
            io.disconnect()
        }
    }, [])
    useCardBacks(dealRef, canvasRefs, progress, table, onScreen && !reduced, dealing, allUp)

    const turnOver = (i: number) => setFaceUp((s) => (s.has(i) ? s : new Set(s).add(i)))
    const play = (i: number) => {
        setPlayed(i)
        requestAnimationFrame(() => backRef.current?.focus({ preventScroll: true }))
    }
    const backToHand = () => {
        const from = played
        setPlayed(null)
        if (from !== null) requestAnimationFrame(() => cardRefs.current[from]?.focus({ preventScroll: true }))
    }

    // Tabbing in from outside: go to where the cards are laid out
    const layOut = () => {
        const el = sectionRef.current
        if (!el || ready) return
        const top = el.getBoundingClientRect().top + window.scrollY
        window.scrollTo({ top: top + (el.offsetHeight - window.innerHeight) * 0.9, behavior: "instant" })
    }

    return (
        <div ref={sectionRef} data-pauses className="relative" style={{ height: reduced ? "100svh" : `${(1 + TRAVEL) * 100}svh` }}>
            {/* The menu link lands once the cards are out, not at the start of the deal */}
            <div id="skills" className="absolute" style={{ top: reduced ? 0 : `${TRAVEL * 0.9 * 100}svh` }} />

            <div
                ref={tableRef}
                className="sticky top-0 h-svh overflow-clip"
                onKeyDown={(e) => e.key === "Escape" && played !== null && backToHand()}
            >
                <m.div
                    style={{ opacity: reduced ? 0 : headingOpacity }}
                    className="absolute inset-x-0 top-[14%] px-6 text-center"
                >
                    <h2 className="font-display text-4xl font-semibold tracking-tight text-white md:text-6xl">
                        What I use, and what for.
                    </h2>
                </m.div>

                {!reduced && (
                    <m.div
                        aria-hidden="true"
                        style={{ scaleX: lineScale, opacity: lineOpacity }}
                        className="absolute left-1/2 top-[56%] -ml-[35vw] h-0.5 w-[70vw] bg-[#f6f1e7]"
                    />
                )}

                {/* The hand */}
                <m.div
                    inert={played !== null}
                    initial={false}
                    animate={played === null ? { opacity: 1, y: 0 } : { opacity: 0, y: 70 }}
                    transition={{ duration: reduced ? 0 : 0.35, ease: "easeOut" }}
                    className={`absolute inset-0 ${table.w ? "" : "invisible"}`}
                >
                    <m.div
                        style={{ opacity: reduced ? 1 : barOpacity }}
                        className={`absolute inset-x-0 top-[68px] flex h-11 items-center justify-between gap-4 px-4 text-sm md:top-0 md:h-[68px] md:justify-center ${ready ? "" : "pointer-events-none"}`}
                    >
                        <p className="text-soft">{allUp ? "Pick a card to see where I used it" : "Hover or tap to turn a card over"}</p>
                        {!allUp && (
                            <button
                                type="button"
                                onFocus={layOut}
                                onClick={() => setFaceUp(new Set(skills.keys()))}
                                className="shrink-0 rounded-full border border-white/25 px-4 py-1.5 text-white transition-colors hover:bg-white hover:text-ink"
                            >
                                Turn all over
                            </button>
                        )}
                    </m.div>

                    <canvas
                        ref={dealRef}
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-0 h-full w-full ${dealing && !reduced ? "" : "invisible"}`}
                    />
                    {/* See-through, not invisible, so Tab can still reach the cards */}
                    <div className={dealing && !reduced ? "opacity-0" : ""}>
                        {skills.map((s, i) => (
                            <Card
                                key={s.name}
                                ref={(el) => {
                                    cardRefs.current[i] = el
                                }}
                                canvasRef={(el) => {
                                    canvasRefs.current[i] = el
                                }}
                                skill={s}
                                index={i}
                                table={table}
                                progress={progress}
                                still={reduced || dealing}
                                reduced={reduced}
                                ready={ready}
                                up={faceUp.has(i) || reduced}
                                onFocus={layOut}
                                onTurn={() => turnOver(i)}
                                onPlay={() => play(i)}
                            />
                        ))}
                    </div>
                </m.div>

                {played !== null && (
                    <Dealt key={played} skill={skills[played]} reduced={reduced} backRef={backRef} onBack={backToHand} />
                )}
            </div>
        </div>
    )
}

function Card({
    ref,
    canvasRef,
    skill,
    index,
    table,
    progress,
    still,
    reduced,
    ready,
    up,
    onFocus,
    onTurn,
    onPlay,
}: {
    ref: React.Ref<HTMLButtonElement>
    canvasRef: React.Ref<HTMLCanvasElement>
    skill: Skill
    index: number
    table: Table
    progress: MotionValue<number>
    // Wait at the final place instead of following the scroll
    still: boolean
    reduced: boolean
    ready: boolean
    up: boolean
    onFocus: () => void
    onTurn: () => void
    onPlay: () => void
}) {
    const hoverTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
    // Laid out once at its final size, then only moved and scaled. Animating the
    // size itself makes the browser redo every card's layout on every frame.
    const final = place(index, 1, table)
    const { width, height } = final
    const at = useTransform(() => (still ? final : place(index, progress.get(), table)))
    const x = useTransform(at, (a) => a.cx - width / 2)
    const y = useTransform(at, (a) => a.cy - height / 2)
    const rotate = useTransform(at, (a) => a.rotate)
    const scaleX = useTransform(at, (a) => (height ? a.height / height : 1))
    const scaleY = useTransform(at, (a) => (height ? (a.height / height) * a.scaleY : 1))

    const stopHover = () => {
        clearTimeout(hoverTimer.current)
        hoverTimer.current = undefined
    }
    useEffect(() => stopHover, [])

    const { style: leanStyle, lean, level } = useLean(ready && !reduced)

    // On move, not enter: cards slide under a resting cursor while they're dealt
    const startHover = (e: React.PointerEvent) => {
        if (e.pointerType !== "mouse" || !ready || up || hoverTimer.current) return
        hoverTimer.current = setTimeout(onTurn, HOVER_MS)
    }

    const count = skill.examples.length
    const examples = `${count} ${count === 1 ? "example" : "examples"}`

    return (
        <m.button
            ref={ref}
            type="button"
            style={{ x, y, width, height, rotate, scaleX, scaleY, willChange: "transform" }}
            data-cursor={up ? "Deal" : "Flip"}
            aria-label={`${skill.name}, ${examples}. ${up ? "Show them" : "Turn over"}`}
            onFocus={onFocus}
            onPointerMove={(e) => {
                lean(e)
                startHover(e)
            }}
            onPointerLeave={() => {
                stopHover()
                level()
            }}
            onClick={() => {
                stopHover()
                if (up) onPlay()
                else onTurn()
            }}
            className={`group absolute left-0 top-0 [perspective:1200px] ${ready ? "" : "pointer-events-none"}`}
        >
            <span
                aria-hidden="true"
                className="card-sway absolute inset-0 [transform-style:preserve-3d]"
                style={{ animationDelay: `${index * -1.3}s` }}
            >
                <m.span
                    style={leanStyle}
                    className="absolute inset-0 [transform-style:preserve-3d]"
                >
                    <span
                        className={`absolute inset-0 transition-transform duration-700 ease-out [transform-style:preserve-3d] motion-reduce:transition-none ${up ? "[transform:rotateY(180deg)]" : ""}`}
                    >
                        <CardEdge />
                        <CardBack canvasRef={canvasRef} />
                        <span className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)_translateZ(2px)]">
                            <CardFace skill={skill} />
                            <Shine mirrored />
                        </span>
                    </span>
                </m.span>
            </span>
        </m.button>
    )
}

function Corner({ skill, className }: { skill: Skill; className: string }) {
    const count = skill.examples.length
    return (
        <span className={`absolute flex w-[13cqw] flex-col items-center gap-[2cqw] leading-none ${className}`} style={{ color: suits[skill.suit].color }}>
            <span className="font-display text-[14cqw] font-semibold leading-none">{count === 1 ? "A" : count}</span>
            <Suit suit={skill.suit} className="w-[9cqw]" />
        </span>
    )
}

// Where the big suits go for each number, as [left, top] percentages. The lower
// ones are upside down, like on a real card.
const PIPS: Record<number, [number, number][]> = {
    1: [[50, 38]],
    2: [[50, 24], [50, 50]],
    3: [[50, 18], [50, 36.5], [50, 55]],
    4: [[35, 24], [65, 24], [35, 50], [65, 50]],
}

// Sized in cqw, so it looks the same at any card width
function CardFace({ skill, compact = false }: { skill: Skill; compact?: boolean }) {
    const pips = PIPS[skill.examples.length]
    return (
        <span className="absolute inset-0 block rounded-[5.5%/4%] bg-[#f6f1e7] text-ink shadow-[0_2px_14px_rgb(0_0_0/0.35)] [container-type:inline-size]">
            <Corner skill={skill} className="left-[4.5%] top-[4%]" />
            <Corner skill={skill} className="bottom-[4%] right-[4.5%] rotate-180" />
            {pips.map(([left, top]) => (
                <Suit
                    key={`${left}-${top}`}
                    suit={skill.suit}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 ${pips.length === 1 ? "w-[40cqw]" : "w-[20cqw]"} ${top >= 50 ? "rotate-180" : ""}`}
                    style={{ left: `${left}%`, top: `${compact ? top + 13 : top}%` }}
                />
            ))}
            {!compact && (
                <span className="absolute inset-x-0 top-[65%] text-center">
                    <span className="block font-display text-[13cqw] font-semibold leading-none tracking-tight">{skill.name}</span>
                    <span className="mt-[3cqw] block text-[max(11px,6cqw)] leading-none text-ink/65">{suits[skill.suit].label}</span>
                </span>
            )}
        </span>
    )
}

// The played card, with one card dealt beside it per real example.
function Dealt({
    skill,
    reduced,
    backRef,
    onBack,
}: {
    skill: Skill
    reduced: boolean
    backRef: React.Ref<HTMLButtonElement>
    onBack: () => void
}) {
    return (
        <div
            role="group"
            aria-label={`Where I used ${skill.name}`}
            className="absolute inset-0"
        >
            {/* Where the hint was: between the name and resume, or below them on phones */}
            <button
                ref={backRef}
                type="button"
                onClick={onBack}
                className="absolute left-4 top-[70px] flex h-10 items-center gap-2 md:left-1/2 md:top-3.5 md:-translate-x-1/2 rounded-full border border-white/25 px-4 text-sm text-white transition-colors hover:bg-white hover:text-ink"
            >
                <ArrowLeft className="h-4 w-4" /> Back to hand
            </button>
            <div className="absolute inset-x-0 bottom-4 top-[116px] overflow-y-auto md:top-[68px]">
                <div className="mx-auto flex min-h-full max-w-7xl flex-col px-4 sm:px-6">
                    <div className="my-auto flex flex-col gap-2 lg:h-[19.6rem] lg:flex-row lg:justify-center lg:gap-4">
                        <m.div
                            initial={reduced ? false : { scale: 1.15, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.4, ease: "easeOut" }}
                            className="z-10 flex shrink-0 items-center gap-4 lg:w-56 lg:-rotate-3"
                        >
                            <span aria-hidden="true" className="relative hidden h-full w-full lg:block">
                                <CardFace skill={skill} />
                            </span>
                            <span aria-hidden="true" className="relative h-[5.6rem] w-16 shrink-0 lg:hidden">
                                <CardFace skill={skill} compact />
                            </span>
                            <span className="font-display text-2xl font-semibold tracking-tight text-white lg:hidden">{skill.name}</span>
                        </m.div>

                        <ul className="flex flex-col gap-2 lg:flex-row lg:gap-4">
                            {skill.examples.map((ex, i) => (
                                <m.li
                                    key={ex.title}
                                    initial={reduced ? false : { x: -120 - i * 90, y: -24, rotate: -14, opacity: 0 }}
                                    animate={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
                                    transition={{ delay: 0.2 + i * 0.14, type: "spring", stiffness: 130, damping: 18 }}
                                    className="relative flex flex-col rounded-xl bg-[#f6f1e7] px-4 py-3 text-ink lg:w-56 lg:max-w-[17vw] lg:p-5"
                                >
                                    <h3 className="font-display text-lg font-semibold leading-tight tracking-tight lg:text-xl">{ex.title}</h3>
                                    <p className="mt-1.5 text-sm leading-snug text-ink/80 lg:mt-3 lg:text-base lg:leading-relaxed">{ex.text}</p>
                                    <a
                                        href={ex.where.href}
                                        className="mt-2 self-start text-sm underline decoration-ink/30 underline-offset-4 transition-colors hover:decoration-ink lg:mt-auto"
                                    >
                                        {ex.where.label}
                                    </a>
                                    <Suit suit={skill.suit} className="absolute bottom-4 right-4 w-4 rotate-180 lg:bottom-5 lg:right-5" />
                                </m.li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    )
}
