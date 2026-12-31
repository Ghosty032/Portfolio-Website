"use client"

import { useContext, useEffect, useRef, useState } from "react"
import { useInView } from "framer-motion"
import { runCardGradient } from "./cardGradient"
import { Covered } from "./Page"
import { useReduced } from "./useReduced"

// The card gradient, darker, behind the hero. Brightest on the
// right, and faded to black behind the small text and the pipeline.
export default function HeroGradient() {
    const ref = useRef<HTMLCanvasElement>(null)
    const reduced = useReduced()
    const inView = useInView(ref)
    const covered = useContext(Covered)
    const onScreen = inView && !covered
    const [painted, setPainted] = useState(false)

    useEffect(() => {
        const canvas = ref.current
        if (!canvas || !onScreen) return
        canvas.width = Math.round(canvas.offsetWidth / 6)
        canvas.height = Math.round(canvas.offsetHeight / 6)
        let first = true
        return runCardGradient({
            width: canvas.width,
            height: canvas.height,
            unit: canvas.height * 1.05,
            speed: 0.55,
            hero: true,
            still: reduced,
            paint: (source) => {
                canvas.getContext("2d")?.drawImage(source, 0, 0)
                if (first) setPainted(true)
                first = false
            },
        })
    }, [onScreen, reduced])

    return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <canvas
                ref={ref}
                className={`h-full w-full transition-opacity duration-1000 motion-reduce:transition-none ${painted ? "" : "opacity-0"}`}
            />
            <div className="absolute inset-0 bg-[linear-gradient(to_top,var(--color-ink)_22%,rgb(10_10_11/0.55)_48%,transparent_75%),linear-gradient(to_right,rgb(10_10_11/0.35),rgb(10_10_11/0.2)_70%,transparent),linear-gradient(to_bottom,rgb(10_10_11/0.5),transparent_30%)]" />
        </div>
    )
}
