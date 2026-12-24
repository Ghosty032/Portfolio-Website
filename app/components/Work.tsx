"use client"

import { useEffect, useRef, useState } from "react"
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion"
import { ArrowDown, ArrowUpRight } from "lucide-react"
import { profile, projects, type Project } from "../data"
import Reveal from "./Reveal"
import SectionHeading from "./SectionHeading"

const heading = { index: "01", label: "Selected work", title: "Things I've built outside the day job." }

// Roomy screens: the section pins and vertical scrolling drives the cards sideways,
// then hands back to normal scrolling at Experience. Phones and tablets
// get a native swipe row instead, since hijacking vertical scroll feels bad on
// touch. Short or reduced-motion desktop windows get a plain vertical list.
export default function Work() {
    const reduceMotion = useReducedMotion()
    const [wide, setWide] = useState(false)

    useEffect(() => {
        const mq = window.matchMedia("(min-width: 1024px) and (min-height: 700px)")
        const update = () => setWide(mq.matches)
        update()
        mq.addEventListener("change", update)
        return () => mq.removeEventListener("change", update)
    }, [])

    return wide && !reduceMotion ? <HorizontalWork /> : <ListWork />
}

function HorizontalWork() {
    const sectionRef = useRef<HTMLElement>(null)
    const trackRef = useRef<HTMLDivElement>(null)
    // How far the track has to travel sideways; also the extra scroll height
    // the section needs so that travel maps 1:1 onto vertical scrolling.
    const [distance, setDistance] = useState(0)

    useEffect(() => {
        const track = trackRef.current
        if (!track) return
        const measure = () => setDistance(Math.max(0, track.scrollWidth - window.innerWidth))
        measure()
        const ro = new ResizeObserver(measure)
        ro.observe(track)
        window.addEventListener("resize", measure)
        return () => {
            ro.disconnect()
            window.removeEventListener("resize", measure)
        }
    }, [])

    const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] })
    const x = useTransform(scrollYProgress, [0, 1], [0, -distance])

    // Tabbing to an off-screen card: scroll the page to the point where the
    // track shows it, since the browser can't work that out from a transform.
    const revealFocused = (e: React.FocusEvent<HTMLElement>) => {
        const section = sectionRef.current
        const track = trackRef.current
        if (!section || !track || !e.target.matches(":focus-visible")) return
        const item = e.target.getBoundingClientRect()
        if (item.left >= 0 && item.right <= window.innerWidth) return
        const itemCenter = item.left - track.getBoundingClientRect().left + item.width / 2
        const travel = Math.min(distance, Math.max(0, itemCenter - window.innerWidth / 2))
        const sectionTop = section.getBoundingClientRect().top + window.scrollY
        window.scrollTo({ top: sectionTop + travel, behavior: "instant" })
    }

    return (
        <section id="work" ref={sectionRef} style={{ height: `calc(100vh + ${distance}px)` }} className="relative">
            <div className="sticky top-0 flex h-screen flex-col justify-center overflow-clip">
                <motion.div
                    ref={trackRef}
                    onFocus={revealFocused}
                    style={{ x }}
                    className="flex w-max items-stretch gap-6 pt-16 pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))] pr-[10vw]"
                >
                    {/* Intro panel */}
                    <div className="flex w-[min(34rem,40vw)] shrink-0 flex-col justify-center pr-8">
                        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
                            <span className="text-accent">{heading.index}</span> / {heading.label}
                        </p>
                        <h2 className="mt-4 font-display text-5xl lg:text-6xl font-semibold tracking-tight text-white">
                            {heading.title}
                        </h2>
                        <p className="mt-8 inline-flex items-center gap-2 font-mono text-xs text-muted">
                            Keep scrolling <span className="text-accent">→</span>
                        </p>
                    </div>

                    {projects.map((p, i) => (
                        <ProjectCard key={p.title} project={p} index={i} className="w-[min(32rem,42vw)] shrink-0" stacked />
                    ))}

                    {/* Hand-off panel back to vertical scrolling */}
                    <div className="flex w-[min(22rem,30vw)] shrink-0 flex-col justify-center gap-6 pl-6">
                        <a
                            href={profile.links.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 font-mono text-sm text-muted transition-colors hover:text-accent"
                        >
                            More on GitHub <ArrowUpRight className="h-4 w-4" />
                        </a>
                        <p className="font-display text-3xl font-semibold tracking-tight text-white">
                            Then, the day job.
                        </p>
                        <ArrowDown className="h-6 w-6 text-accent motion-safe:animate-bounce" aria-hidden="true" />
                    </div>
                </motion.div>

                {/* Progress through the track */}
                <div className="mx-auto mt-10 h-px w-full max-w-6xl px-6">
                    <div className="h-px w-full bg-line">
                        <motion.div style={{ scaleX: scrollYProgress }} className="h-px origin-left bg-accent" />
                    </div>
                </div>
            </div>
        </section>
    )
}

// Below lg: a swipeable row that snaps to each card. From lg up: a vertical list.
function ListWork() {
    const rowRef = useRef<HTMLUListElement>(null)
    const { scrollXProgress } = useScroll({ container: rowRef })

    return (
        <section id="work" className="mx-auto max-w-6xl px-6 py-24 md:py-32">
            <SectionHeading {...heading} />
            <Reveal>
                {/* Bleeds to the screen edges so the next card peeks in; the
                    vertical padding keeps focus outlines from being clipped. */}
                <ul
                    ref={rowRef}
                    className="flex gap-4 max-lg:-mx-6 max-lg:-my-2 max-lg:snap-x max-lg:snap-mandatory max-lg:scroll-px-6 max-lg:overflow-x-auto max-lg:px-6 max-lg:py-2 lg:flex-col [@media(pointer:coarse)]:[scrollbar-width:none]"
                >
                    {projects.map((p, i) => (
                        <li key={p.title} className="flex max-lg:w-[82vw] max-lg:max-w-[28rem] max-lg:shrink-0 max-lg:snap-start">
                            <ProjectCard project={p} index={i} className="w-full" />
                        </li>
                    ))}
                </ul>
                <div className="mt-8 flex items-center gap-4 lg:hidden" aria-hidden="true">
                    <div className="h-px flex-1 bg-line">
                        <motion.div style={{ scaleX: scrollXProgress }} className="h-px origin-left bg-accent" />
                    </div>
                    <span className="font-mono text-xs text-muted">
                        Swipe <span className="text-accent">→</span>
                    </span>
                </div>
            </Reveal>
            <Reveal className="mt-8">
                <a
                    href={profile.links.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-sm text-muted transition-colors hover:text-accent"
                >
                    More on GitHub <ArrowUpRight className="h-4 w-4" />
                </a>
            </Reveal>
        </section>
    )
}

// `stacked` puts the metric under the text (horizontal track cards);
// otherwise it moves to a right-hand column from lg up (vertical list rows).
function ProjectCard({
    project: p,
    index,
    stacked = false,
    className = "",
}: {
    project: Project
    index: number
    stacked?: boolean
    className?: string
}) {
    return (
        <a
            href={p.link}
            target="_blank"
            rel="noopener noreferrer"
            className={`group grid gap-8 rounded-2xl border border-line bg-panel/60 p-6 md:p-10 transition-colors duration-300 hover:border-accent/40 hover:bg-panel ${stacked ? "grid-rows-[1fr_auto]" : "max-lg:grid-rows-[1fr_auto] lg:grid-cols-[1fr_220px]"} ${className}`}
        >
            <div className="min-w-0">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <span className="font-mono text-xs text-muted">{String(index + 1).padStart(2, "0")}</span>
                        <h3 className="mt-2 font-display text-3xl md:text-4xl font-semibold tracking-tight text-white">
                            {p.title}
                        </h3>
                    </div>
                    <ArrowUpRight
                        aria-hidden="true"
                        className={`mt-1 h-6 w-6 shrink-0 text-muted transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent ${stacked ? "" : "lg:hidden"}`}
                    />
                </div>
                <p className="mt-4 max-w-2xl leading-relaxed text-soft/80">{p.summary}</p>
                <ul className="mt-6 flex flex-wrap gap-2" aria-label="Tech used">
                    {p.tech.map((t) => (
                        <li key={t} className="rounded-md border border-line px-2.5 py-1 font-mono text-[11px] text-muted">
                            {t}
                        </li>
                    ))}
                </ul>
            </div>

            <div
                className={
                    stacked
                        ? "border-t border-line pt-6"
                        : "flex flex-row items-end justify-between gap-4 border-t border-line pt-6 lg:flex-col lg:items-end lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8"
                }
            >
                {!stacked && (
                    <ArrowUpRight
                        aria-hidden="true"
                        className="hidden h-6 w-6 text-muted transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent lg:block"
                    />
                )}
                <div className={stacked ? "" : "lg:text-right"}>
                    <p className="font-display text-5xl md:text-6xl font-semibold tracking-tight text-accent">{p.metric.value}</p>
                    <p className="mt-1 font-mono text-xs text-muted">{p.metric.label}</p>
                </div>
            </div>
        </a>
    )
}
