"use client"

import { useEffect, useRef, useState } from "react"
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion"
import { ArrowLeft } from "lucide-react"
import { skills, suits, type Skill } from "../data"
import { createCardGradient } from "./cardGradient"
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
const TRAVEL = 2
const COVERED = 0.8
// Poker card, width over height
const SHAPE = 5 / 7

const clamp = (n: number) => Math.min(1, Math.max(0, n))
const between = (p: number, from: number, to: number) => clamp((p - from) / (to - from))
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)
const mix = (a: number, b: number, t: number) => a + (b - a) * t

type Table = { w: number; h: number }

// The layout that gives the biggest cards on this table
function layout({ w: W, h: H }: Table) {
    let best = { cols: 1, height: 0 }
    for (const cols of [2, 3, 4, 8]) {
        const rows = Math.ceil(COUNT / cols)
        const height = Math.min((H - TOP - hintRow(W) - BOTTOM - 20 * rows) / rows, (W - GAP * (cols + 1)) / cols / SHAPE)
        if (height > best.height) best = { cols, height }
    }
    return { ...best, rows: Math.ceil(COUNT / best.cols) }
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

// Paints every card's back with its piece of one shared gradient. Only runs
// while the cards are on screen and at least one is still face down.
function useCardBacks(
    canvases: React.RefObject<(HTMLCanvasElement | null)[]>,
    progress: MotionValue<number>,
    { w, h }: Table,
    active: boolean,
) {
    // Browsers can drop a page's graphics at any time; start over when they do
    const [restarts, setRestarts] = useState(0)

    useEffect(() => {
        if (!active || !w || !h) return
        const gradient = createCardGradient()
        if (!gradient) return
        const restart = () => setRestarts((n) => n + 1)
        gradient.canvas.addEventListener("webglcontextlost", restart)
        const table = { w, h }
        const unit = layout(table).height
        // A quarter of full size is plenty for something this soft. It reaches past
        // the table on every side, because the covering cards do too.
        const [width, height] = [Math.round((w * 1.4) / 4), Math.round((h * 1.4) / 4)]

        // Draw once straight away, so the slow first draw is over before the deal
        gradient.draw(width, height, unit / 4, 0)

        let frame = requestAnimationFrame(function paint(now) {
            frame = requestAnimationFrame(paint)
            const p = progress.get()
            // Still a line, no cards to paint
            if (p < 0.1) return
            gradient.draw(width, height, unit / 4, now / 1000)
            canvases.current.forEach((canvas, i) => {
                // Only the top of the deck shows until it fans out
                if (p < 0.19 && i < COUNT - 1) return
                const ctx = canvas?.getContext("2d")
                if (!canvas || !ctx) return
                const card = place(i, p, table)
                ctx.setTransform(1, 0, 0, 1, canvas.width / 2, canvas.height / 2)
                ctx.rotate((-card.rotate * Math.PI) / 180)
                ctx.scale(canvas.width / card.width, canvas.height / card.height)
                ctx.drawImage(gradient.canvas, -card.cx - w * 0.2, -card.cy - h * 0.2, w * 1.4, h * 1.4)
            })
        })
        return () => {
            cancelAnimationFrame(frame)
            gradient.canvas.removeEventListener("webglcontextlost", restart)
            gradient.dispose()
        }
    }, [canvases, progress, w, h, active, restarts])
}

export default function SkillCards() {
    const sectionRef = useRef<HTMLDivElement>(null)
    const tableRef = useRef<HTMLDivElement>(null)
    const backRef = useRef<HTMLButtonElement>(null)
    const cardRefs = useRef<(HTMLButtonElement | null)[]>([])
    const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([])
    const reduced = useReduced()
    const [table, setTable] = useState<Table>({ w: 0, h: 0 })
    const [covered, setCovered] = useState(false)
    const [faceUp, setFaceUp] = useState<ReadonlySet<number>>(new Set())
    const [played, setPlayed] = useState<number | null>(null)
    const [onScreen, setOnScreen] = useState(false)

    const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] })
    useMotionValueEvent(scrollYProgress, "change", (p) => setCovered(p >= COVERED))
    // Functions, not ranges: framer-motion hands a ranged opacity to the browser
    // before sectionRef is set, and it then follows the whole page's scroll
    const headingOpacity = useTransform(() => 1 - between(scrollYProgress.get(), 0.43, 0.54))
    const barOpacity = useTransform(() => between(scrollYProgress.get(), 0.75, COVERED))
    const lineScale = useTransform(() => mix(0.02, 1, between(scrollYProgress.get(), 0, 0.11)))
    const lineOpacity = useTransform(() => 1 - between(scrollYProgress.get(), 0.14, 0.2))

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
    useCardBacks(canvasRefs, scrollYProgress, table, onScreen && !allUp)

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
        <div ref={sectionRef} className="relative" style={{ height: reduced ? "100svh" : `${(1 + TRAVEL) * 100}svh` }}>
            {/* The menu link lands once the cards are out, not at the start of the deal */}
            <div id="skills" className="absolute" style={{ top: reduced ? 0 : `${TRAVEL * 0.9 * 100}svh` }} />

            <div
                ref={tableRef}
                className="sticky top-0 h-svh overflow-clip"
                onKeyDown={(e) => e.key === "Escape" && played !== null && backToHand()}
            >
                <motion.div
                    style={{ opacity: reduced ? 0 : headingOpacity }}
                    className="absolute inset-x-0 top-[14%] px-6 text-center"
                >
                    <h2 className="font-display text-4xl font-semibold tracking-tight text-white md:text-6xl">
                        What I use, and what for.
                    </h2>
                </motion.div>

                {!reduced && (
                    <motion.div
                        aria-hidden="true"
                        style={{ scaleX: lineScale, opacity: lineOpacity }}
                        className="absolute left-1/2 top-[56%] -ml-[35vw] h-0.5 w-[70vw] bg-[#f6f1e7]"
                    />
                )}

                {/* The hand */}
                <motion.div
                    inert={played !== null}
                    initial={false}
                    animate={played === null ? { opacity: 1, y: 0 } : { opacity: 0, y: 70 }}
                    transition={{ duration: reduced ? 0 : 0.35, ease: "easeOut" }}
                    className={`absolute inset-0 ${table.w ? "" : "invisible"}`}
                >
                    <motion.div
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
                    </motion.div>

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
                            progress={scrollYProgress}
                            reduced={reduced}
                            ready={ready}
                            up={faceUp.has(i) || reduced}
                            onFocus={layOut}
                            onTurn={() => turnOver(i)}
                            onPlay={() => play(i)}
                        />
                    ))}
                </motion.div>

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
    const { width, height } = place(index, 1, table)
    const at = useTransform(() => place(index, reduced ? 1 : progress.get(), table))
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

    // Lean towards the cursor
    const tiltX = useSpring(0, { stiffness: 180, damping: 18 })
    const tiltY = useSpring(0, { stiffness: 180, damping: 18 })
    const lean = (e: React.PointerEvent<HTMLButtonElement>) => {
        if (e.pointerType !== "mouse" || !ready || reduced) return
        const box = e.currentTarget.getBoundingClientRect()
        const across = clamp((e.clientX - box.left) / box.width)
        const down = clamp((e.clientY - box.top) / box.height)
        tiltX.set((0.5 - down) * 26)
        tiltY.set((across - 0.5) * 26)
        e.currentTarget.style.setProperty("--shine-x", `${across * 100}%`)
        e.currentTarget.style.setProperty("--shine-y", `${down * 100}%`)
    }

    // On move, not enter: cards slide under a resting cursor while they're dealt
    const startHover = (e: React.PointerEvent) => {
        if (e.pointerType !== "mouse" || !ready || up || hoverTimer.current) return
        hoverTimer.current = setTimeout(onTurn, HOVER_MS)
    }

    const count = skill.examples.length
    const examples = `${count} ${count === 1 ? "example" : "examples"}`

    return (
        <motion.button
            ref={ref}
            type="button"
            style={{ x, y, width, height, rotate, scaleX, scaleY, willChange: "transform" }}
            aria-label={`${skill.name}, ${examples}. ${up ? "Show them" : "Turn over"}`}
            onFocus={onFocus}
            onPointerMove={(e) => {
                lean(e)
                startHover(e)
            }}
            onPointerLeave={() => {
                stopHover()
                tiltX.set(0)
                tiltY.set(0)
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
                <motion.span
                    style={{ rotateX: tiltX, rotateY: tiltY }}
                    className="absolute inset-0 [transform-style:preserve-3d]"
                >
                    <span
                        className={`absolute inset-0 transition-transform duration-700 ease-out [transform-style:preserve-3d] motion-reduce:transition-none ${up ? "[transform:rotateY(180deg)]" : ""}`}
                    >
                        {/* The card's thickness, seen when it leans or turns */}
                        {[-1, 1].map((z) => (
                            <span
                                key={z}
                                className="absolute inset-0 rounded-[5.5%/4%] bg-[#cfc8b9]"
                                style={{ transform: `translateZ(${z}px)` }}
                            />
                        ))}
                        <CardBack canvasRef={canvasRef} />
                        <span className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)_translateZ(2px)]">
                            <CardFace skill={skill} />
                            <Shine mirrored />
                        </span>
                    </span>
                </motion.span>
            </span>
        </motion.button>
    )
}

// Light that follows the cursor across the card
function Shine({ mirrored = false }: { mirrored?: boolean }) {
    const x = mirrored ? "calc(100% - var(--shine-x, 50%))" : "var(--shine-x, 50%)"
    return (
        <span
            className="absolute inset-0 rounded-[5.5%/4%] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{ background: `radial-gradient(circle at ${x} var(--shine-y, 50%), rgb(255 255 255 / 0.38), transparent 55%)` }}
        />
    )
}

function CardBack({ canvasRef }: { canvasRef: React.Ref<HTMLCanvasElement> }) {
    return (
        <span className="absolute inset-0 rounded-[5.5%/4%] bg-[#f6f1e7] p-[4.5%] shadow-[0_2px_14px_rgb(0_0_0/0.35)] [backface-visibility:hidden] [transform:translateZ(2px)]">
            <span className="relative block h-full w-full overflow-hidden rounded-[4%/2.8%] bg-[linear-gradient(135deg,#f04d21,#09090b_55%,#0db3a8)]">
                <canvas ref={canvasRef} width={150} height={210} className="absolute inset-0 h-full w-full" />
                <span className="absolute inset-[4%] rounded-[3%/2%] border border-[#f6f1e7]/45" />
            </span>
            <Shine />
        </span>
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
                        <motion.div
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
                        </motion.div>

                        <ul className="flex flex-col gap-2 lg:flex-row lg:gap-4">
                            {skill.examples.map((ex, i) => (
                                <motion.li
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
                                </motion.li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    )
}
