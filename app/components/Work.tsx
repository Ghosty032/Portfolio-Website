"use client"

import { useEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { ArrowUpRight, RotateCcw } from "lucide-react"
import { profile, projects, type Project } from "../data"
import { demos, type Demo } from "./demos"
import Reveal from "./Reveal"
import SectionHeading from "./SectionHeading"
import { useReduced } from "./useReduced"

// Where an opened project's name comes to rest on phones: just below the menu button
const NAME_TOP = 72

// Pick a project and watch how it works. One set of markup, two layouts: from lg
// up the names sit on the left and the open project on the right; below that
// each project opens under its own name.
export default function Work() {
    const [open, setOpen] = useState(0)
    const rootRef = useRef<HTMLDivElement>(null)
    const reduced = useReduced()

    const select = (i: number, button: HTMLElement) => {
        const before = button.getBoundingClientRect().top
        flushSync(() => setOpen(i))
        if (window.matchMedia("(min-width: 1024px)").matches) return

        // On phones the project above closes, which yanks the tapped name away.
        // Hold it under the finger, but never so far up that the section before
        // this one shows. Then bring the name to the top, with its project below.
        const shift = button.getBoundingClientRect().top - before
        const sectionTop = rootRef.current?.getBoundingClientRect().top ?? 0
        window.scrollBy({ top: Math.max(shift, sectionTop), behavior: "instant" })
        window.scrollBy({ top: button.getBoundingClientRect().top - NAME_TOP, behavior: reduced ? "instant" : "smooth" })
    }

    return (
        <div ref={rootRef} className="mx-auto max-w-6xl px-6 py-24 [overflow-anchor:none] md:py-32">
            <SectionHeading index="02" label="Selected work" title="Things I've built outside the day job." />

            <Reveal className="grid border-t border-line lg:grid-cols-[16rem_minmax(0,1fr)] lg:grid-rows-[repeat(4,auto)_1fr] lg:gap-x-12 lg:border-t-0">
                {projects.map((p, i) => (
                    <ProjectItem key={p.title} project={p} index={i} open={i === open} onSelect={(el) => select(i, el)} />
                ))}
                <a
                    href={profile.links.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-8 inline-flex items-center gap-1.5 self-start font-mono text-sm text-muted transition-colors hover:text-accent lg:col-start-1"
                >
                    More on GitHub <ArrowUpRight className="h-4 w-4" />
                </a>
            </Reveal>
        </div>
    )
}

function ProjectItem({
    project,
    index,
    open,
    onSelect,
}: {
    project: Project
    index: number
    open: boolean
    onSelect: (button: HTMLElement) => void
}) {
    const panelId = `project-${index}`
    return (
        <>
            <h3 className="border-b border-line lg:col-start-1">
                <button
                    type="button"
                    data-cursor={open ? undefined : "Open"}
                    aria-expanded={open}
                    aria-controls={open ? panelId : undefined}
                    onClick={(e) => onSelect(e.currentTarget)}
                    className={`flex w-full items-baseline gap-4 py-5 text-left transition-colors hover:text-white ${open ? "text-white" : "text-muted"}`}
                >
                    <span className={`font-mono text-xs transition-colors ${open ? "text-accent" : ""}`}>
                        {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="font-display text-2xl font-semibold tracking-tight lg:text-xl">{project.title}</span>
                </button>
            </h3>
            {open && (
                <div
                    id={panelId}
                    className="flex flex-col border-b border-line pb-10 pt-2 lg:col-start-2 lg:row-span-5 lg:row-start-1 lg:min-h-[42rem] lg:rounded-2xl lg:border lg:bg-panel/60 lg:p-10"
                >
                    <ProjectPanel project={project} />
                </div>
            )}
        </>
    )
}

function ProjectPanel({ project: p }: { project: Project }) {
    const stageRef = useRef<HTMLDivElement>(null)
    const reduced = useReduced()
    const [visible, setVisible] = useState(false)
    const [liveStep, setStep] = useState(0)

    const demo: Demo = demos[p.demo]
    const last = demo.ms.length
    const hold = demo.ms[liveStep]
    const step = reduced ? last : liveStep
    const done = step === last

    useEffect(() => {
        const el = stageRef.current
        if (!el) return
        const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.4 })
        io.observe(el)
        return () => io.disconnect()
    }, [])

    // Runs once when it comes into view, then stays finished until replayed.
    useEffect(() => {
        if (!visible || reduced || liveStep >= last) return
        const id = setTimeout(() => setStep(liveStep + 1), hold)
        return () => clearTimeout(id)
    }, [visible, reduced, liveStep, last, hold])

    return (
        <div className="flex flex-1 animate-rise flex-col">
            <p className="max-w-2xl text-lg leading-relaxed text-soft text-pretty">{p.summary}</p>
            <p className="mt-4 font-mono text-xs leading-relaxed text-muted">{p.tech.join(" · ")}</p>

            <div className="mt-10 flex items-center justify-between font-mono text-xs text-muted">
                <h4>
                    <span className="text-soft">{demo.captions[step]}</span>
                    <span className="max-sm:mt-1 max-sm:block">
                        <span className="max-sm:hidden"> · </span>illustration
                    </span>
                </h4>
                {!reduced && (
                    <button
                        type="button"
                        onClick={() => setStep(0)}
                        className={`-mr-2 inline-flex items-center gap-1.5 rounded-md p-2 transition hover:text-white ${done ? "" : "invisible"}`}
                    >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Replay
                    </button>
                )}
            </div>

            <div ref={stageRef} className="mt-4 lg:mb-10">
                <p className="sr-only">{demo.alt}</p>
                <div aria-hidden="true">
                    <demo.View step={step} />
                </div>
            </div>

            <div className="mt-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-6 border-t border-line pt-8 lg:mt-auto">
                <div>
                    <p
                        className={`font-display text-5xl font-semibold tracking-tight transition-colors duration-700 md:text-6xl ${done ? "text-accent" : "text-white/20"}`}
                    >
                        {p.metric.value}
                    </p>
                    <p className="mt-1 font-mono text-xs text-muted">{p.metric.label}</p>
                </div>
                <a
                    href={p.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${p.title} code on GitHub`}
                    className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm text-white transition-colors hover:border-accent/50 hover:bg-accent/10"
                >
                    View code <ArrowUpRight className="h-4 w-4" />
                </a>
            </div>
        </div>
    )
}
