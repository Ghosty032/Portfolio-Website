"use client"

import { createContext, useEffect, useRef, useState } from "react"
import { useMotionValueEvent, useScroll, useTransform } from "framer-motion"
import * as m from "framer-motion/m"
import { useReduced } from "./useReduced"

// True inside a sheet that the next one has slid over completely. The browser still
// counts it as on screen, so anything that animates should check this too.
export const Covered = createContext(false)

// One sheet in the stack at the top of the page. A sheet with `under` holds
// still once you reach its end, while the next one slides up over it. A sheet
// with `over` does the sliding, led by a curved edge that flattens as it lands.
// Reduced motion gets plain sections, one after the other.
export default function Page({
    id,
    over = false,
    under = false,
    paper = false,
    children,
}: {
    id: string
    over?: boolean
    under?: boolean
    // Black on off-white instead of white on black
    paper?: boolean
    children: React.ReactNode
}) {
    const rootRef = useRef<HTMLElement>(null)
    const sheetRef = useRef<HTMLDivElement>(null)
    const runwayRef = useRef<HTMLDivElement>(null)
    const reduced = useReduced()

    // 0 when this sheet's edge appears at the bottom of the screen, 1 when it reaches the top
    const { scrollYProgress: arriving } = useScroll({ target: rootRef, offset: ["start end", "start start"] })
    // The same for the sheet that covers this one: its edge is where the runway starts
    const { scrollYProgress: covered } = useScroll({ target: runwayRef, offset: ["start end", "start start"] })

    const arc = useTransform(() => Math.sin(Math.PI * arriving.get() ** 0.75))
    const lift = useTransform(() => (under && !reduced ? `${covered.get() * -10}svh` : "0svh"))
    const shade = useTransform(() => covered.get() * 0.55)

    // Sheets are usually taller than the screen, so they stick by their bottom edge
    useEffect(() => {
        const sheet = sheetRef.current
        if (!sheet || !under) return
        const ro = new ResizeObserver(() => sheet.style.setProperty("--sheet", `${sheet.offsetHeight}px`))
        ro.observe(sheet)
        return () => ro.disconnect()
    }, [under])

    const pinned = under && !reduced
    const [hidden, setHidden] = useState(false)
    useMotionValueEvent(covered, "change", (p) => setHidden(p > 0.999))
    const isCovered = pinned && hidden
    return (
        <section
            ref={rootRef}
            id={id}
            data-paper={paper || undefined}
            className={`relative ${over ? "z-10" : ""} ${over && !reduced ? "-mt-[100svh]" : ""}`}
        >
            {over && !reduced && (
                <m.svg
                    viewBox="0 0 100 50"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    style={{ scaleY: arc, originY: 1 }}
                    className={`pointer-events-none absolute inset-x-0 bottom-[calc(100%-1px)] h-[clamp(5.5rem,15vw,15rem)] w-full ${paper ? "paper" : ""} fill-ink`}
                >
                    <path d="M0 50Q50 -50 100 50Z" />
                </m.svg>
            )}

            <m.div
                ref={sheetRef}
                data-covered={isCovered || undefined}
                style={{ y: lift }}
                className={`relative min-h-svh bg-ink ${paper ? "paper" : ""} ${pinned ? "motion-safe:sticky top-[min(0px,calc(100svh-var(--sheet,100svh)))]" : ""}`}
            >
                <Covered value={isCovered}>{children}</Covered>
                {pinned && (
                    <m.div
                        aria-hidden="true"
                        style={{ opacity: shade }}
                        className="pointer-events-none absolute inset-0 bg-black"
                    />
                )}
            </m.div>

            <div ref={runwayRef} aria-hidden="true" className={pinned ? "h-svh" : ""} />
        </section>
    )
}
