"use client"

import { useContext, useEffect, useRef, useState } from "react"
import { Pause, Play } from "lucide-react"
import { pipelines } from "../data"
import { DOTS, StepNode } from "./flow"
import { Covered } from "./Page"
import RepairBot, { type BotMood } from "./RepairBot"
import { useReduced } from "./useReduced"

type Phase = "running" | "broken" | "fixing" | "fixed" | "done"
// `sabotaged`: the visitor pressed "Break it" during this run
type State = { run: number; flow: number; step: number; phase: Phase; sabotaged?: boolean }

const PHASE_MS: Record<Phase, number> = { running: 750, broken: 1400, fixing: 2600, fixed: 1000, done: 2800 }

// One run in four breaks, starting with the second so most visitors see it.
const breaks = (run: number) => run % 4 === 1

const nodesOf = (flow: number) => {
    const { input, stages, output } = pipelines[flow]
    return [
        { label: input.title, detail: input.detail },
        ...stages.map((s) => ({ label: s.label, detail: s.tool })),
        { label: output.title, detail: output.detail },
    ]
}

const start = (run: number, flow: number): State => ({ run, flow, step: 0, phase: "running" })

function next(s: State): State {
    const last = nodesOf(s.flow).length - 1
    if (s.phase === "done") return start(s.run + 1, (s.flow + 1) % pipelines.length)
    if (s.phase === "broken") return { ...s, phase: "fixing" }
    if (s.phase === "fixing") return { ...s, phase: "fixed" }
    if (s.phase === "running" && !s.sabotaged && breaks(s.run) && s.step === pipelines[s.flow].failure.stage) {
        return { ...s, phase: "broken" }
    }
    // A finished run can be broken by hand, so the last step may need repairing too
    const step = Math.min(s.step + 1, last)
    return { ...s, step, phase: step === last ? "done" : "running" }
}

// Breaks whichever step the run is on. Ignored while a repair is under way.
function sabotage(s: State): State {
    if (s.phase !== "running" && s.phase !== "done") return s
    return { ...s, step: Math.max(1, s.step), phase: "broken", sabotaged: true }
}

// Half of the dotted link between two nodes. Green dots fill in left to right as
// the run moves on; when it breaks, the halves turn red and sag apart.
function LinkHalf({ side, filled, broken }: { side: "left" | "right"; filled: boolean; broken: boolean }) {
    const tilt = side === "left" ? "origin-left" : "origin-right"
    const angle = broken ? (side === "left" ? "rotate-[14deg]" : "-rotate-[14deg]") : ""
    return (
        <span className={`relative h-1 w-1/2 text-white/25 transition-transform duration-300 ${tilt} ${angle} ${DOTS}`}>
            <span
                className={`absolute inset-0 transition-[clip-path,color] ease-linear [transition-duration:350ms,300ms] ${broken ? "text-danger" : "text-ok"} ${side === "right" && !broken ? "[transition-delay:350ms,0ms]" : ""} ${DOTS}`}
                style={{ clipPath: `inset(0 ${filled ? "0" : "100%"} 0 0)` }}
            />
        </span>
    )
}

// The hero's live diagram: real workflows running left to right. Now and then a
// run breaks, or the visitor breaks it, and the robot repairs it. Reduced motion shows finished runs only.
// Narrow screens scroll the track sideways to follow the active step.
export default function Pipeline() {
    const rootRef = useRef<HTMLDivElement>(null)
    const scrollRef = useRef<HTMLDivElement>(null)
    const reduced = useReduced()
    const [visible, setVisible] = useState(false)
    const [paused, setPaused] = useState(false)
    const [state, setState] = useState<State>(() => start(0, 0))

    const { name, failure } = pipelines[state.flow]
    const nodes = nodesOf(state.flow)
    const step = reduced ? nodes.length - 1 : state.step
    const phase = reduced ? "done" : state.phase
    const covered = useContext(Covered)
    const running = visible && !covered && !paused && !reduced
    const repairing = phase !== "running" && phase !== "done"
    const down = phase === "broken" || phase === "fixing"

    useEffect(() => {
        const root = rootRef.current
        if (!root) return
        const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
        io.observe(root)
        return () => io.disconnect()
    }, [])

    useEffect(() => {
        if (!running) return
        const id = setTimeout(() => setState(next), PHASE_MS[state.phase])
        return () => clearTimeout(id)
    }, [running, state])

    useEffect(() => {
        const el = scrollRef.current
        if (!el || !running || el.scrollWidth <= el.clientWidth) return
        el.scrollTo({ left: (el.scrollWidth / nodes.length) * (state.step - 0.75), behavior: "smooth" })
    }, [running, state.step, state.run, nodes.length])

    const status = {
        running: "Running",
        broken: state.sabotaged ? "Hey, you broke it" : failure.error,
        fixing: "Repair bot on it",
        fixed: state.sabotaged ? "Good as new" : failure.fix,
        done: "Completed",
    }[phase]

    const mood: BotMood = phase === "fixing" ? "working" : phase === "fixed" ? "happy" : "idle"
    // The bot waits above the last node and drives to whichever one broke.
    const botAt = mood === "idle" ? nodes.length - 1 : step

    return (
        <div ref={rootRef} data-phase={phase} className="w-full font-mono text-xs">
            <div className="flex flex-wrap items-center gap-x-3 sm:gap-x-4">
                <div className="-ml-2 flex" role="group" aria-label="Choose a workflow">
                    {pipelines.map((p, i) => (
                        <button
                            key={p.name}
                            type="button"
                            aria-pressed={i === state.flow}
                            onClick={() => setState((s) => start(s.run + 1, i))}
                            className={`rounded-md px-2 py-2 transition-colors hover:text-white ${i === state.flow ? "text-white" : "text-muted"}`}
                        >
                            {p.name}
                        </button>
                    ))}
                </div>
                <p
                    aria-hidden="true"
                    className={`flex items-center gap-2 transition-colors duration-300 max-sm:order-2 max-sm:basis-[60%] ${down ? "text-danger" : "text-ok"}`}
                >
                    <span className="h-2 w-2 rounded-full bg-current" />
                    {status}
                </p>
                {!reduced && (
                    <button
                        type="button"
                        aria-disabled={repairing}
                        onClick={() => {
                            setPaused(false)
                            setState(sabotage)
                        }}
                        className={`ml-auto rounded-full border px-3 py-1.5 transition max-sm:order-3 ${repairing ? "border-line text-muted opacity-50" : "border-white/20 text-soft hover:border-danger hover:text-danger active:scale-95"}`}
                    >
                        Break it
                    </button>
                )}
                {!reduced && (
                    <button
                        type="button"
                        aria-label={paused ? "Play animation" : "Pause animation"}
                        onClick={() => setPaused((p) => !p)}
                        className="rounded-md p-2 text-muted max-sm:order-1 max-sm:ml-auto sm:-ml-2 transition-colors hover:text-white"
                    >
                        {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                    </button>
                )}
            </div>

            <p className="sr-only" role="status">
                {state.sabotaged && status}
            </p>
            <p className="sr-only">
                {name} workflow: {nodes.map((n) => (n.detail ? `${n.label} (${n.detail})` : n.label)).join(", then ")}.
            </p>

            <div
                ref={scrollRef}
                aria-hidden="true"
                className="max-lg:-mx-6 max-lg:overflow-x-auto max-lg:px-6 [scrollbar-width:none]"
            >
                <div className="relative w-[58rem] pt-12 lg:w-full">
                    <div
                        className="absolute top-1 -ml-1 transition-[left] duration-1000 ease-in-out"
                        style={{ left: `${(botAt / nodes.length) * 100}%` }}
                    >
                        <RepairBot mood={mood} />
                    </div>

                    {/* Keyed so a new run starts clean instead of rewinding */}
                    <ol key={state.run} className="grid min-h-[5.75rem] grid-cols-7 xl:min-h-0">
                        {nodes.map((n, i) => {
                            const here = i === step
                            const broken = here && down
                            const ok = i < step || (here && (phase === "done" || phase === "fixed"))
                            const active = here && phase === "running"
                            // The link from this node to the next one
                            const linkBroken = i + 1 === step && down
                            return (
                                <li key={n.label} className="relative pr-3">
                                    {i < nodes.length - 1 && (
                                        <span className="absolute left-9 right-2 top-3 flex">
                                            <LinkHalf side="left" filled={i < step} broken={linkBroken} />
                                            <LinkHalf side="right" filled={i < step} broken={linkBroken} />
                                        </span>
                                    )}
                                    <StepNode state={broken ? "broken" : ok ? "ok" : active ? "active" : "waiting"} />
                                    <p
                                        className={`mt-3 transition-colors duration-300 ${broken ? "text-danger" : here ? "text-white" : ok ? "text-soft" : "text-muted"}`}
                                    >
                                        {n.label}
                                    </p>
                                    <p className="mt-1 text-[11px] text-muted">{n.detail}</p>
                                </li>
                            )
                        })}
                    </ol>
                </div>
            </div>
        </div>
    )
}
