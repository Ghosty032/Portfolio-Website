"use client"

import { useEffect, useRef } from "react"

const CELL = 64
const LINES =
    "[background-image:linear-gradient(var(--grid-line)_1px,transparent_1px),linear-gradient(90deg,var(--grid-line)_1px,transparent_1px)] [background-size:64px_64px]"

// Faint grid behind the hero. With a mouse, the lines near the cursor light up
// in the accent colour. Touch and reduced-motion users just get the plain grid.
export default function HeroGrid() {
    const glowRef = useRef<HTMLDivElement>(null)
    const cellRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const glow = glowRef.current
        const cell = cellRef.current
        const section = glow?.closest("section")
        if (!glow || !cell || !section) return
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

        const target = { x: 0, y: 0 }
        const current = { x: 0, y: 0 }
        let frame = 0
        let inside = false

        // Ease toward the cursor, and stop the loop once it has caught up.
        const step = () => {
            current.x += (target.x - current.x) * 0.18
            current.y += (target.y - current.y) * 0.18
            glow.style.setProperty("--x", `${current.x}px`)
            glow.style.setProperty("--y", `${current.y}px`)
            const settled = Math.abs(target.x - current.x) < 0.5 && Math.abs(target.y - current.y) < 0.5
            frame = settled ? 0 : requestAnimationFrame(step)
        }

        const show = (visible: boolean) => {
            inside = visible
            glow.style.opacity = visible ? "1" : "0"
            cell.style.opacity = visible ? "1" : "0"
        }

        const onMove = (e: PointerEvent) => {
            if (e.pointerType !== "mouse") return
            const rect = section.getBoundingClientRect()
            target.x = e.clientX - rect.left
            target.y = e.clientY - rect.top
            cell.style.transform = `translate(${Math.floor(target.x / CELL) * CELL}px, ${Math.floor(target.y / CELL) * CELL}px)`
            if (!inside) {
                // Appear at the cursor instead of flying in from the last spot.
                Object.assign(current, target)
                show(true)
            }
            if (!frame) frame = requestAnimationFrame(step)
        }
        const onLeave = () => show(false)

        section.addEventListener("pointermove", onMove)
        section.addEventListener("pointerleave", onLeave)
        return () => {
            section.removeEventListener("pointermove", onMove)
            section.removeEventListener("pointerleave", onLeave)
            cancelAnimationFrame(frame)
        }
    }, [])

    return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div
                className={`absolute inset-0 opacity-[0.35] [--grid-line:var(--color-line)] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)] ${LINES}`}
            />
            <div ref={cellRef} className="absolute left-0 top-0 h-16 w-16 bg-accent/10 opacity-0 transition-opacity duration-300" />
            <div
                ref={glowRef}
                className={`absolute inset-0 opacity-0 transition-opacity duration-500 [--grid-line:rgb(43_218_206/0.55)] [mask-image:radial-gradient(260px_circle_at_var(--x,0)_var(--y,0),black,transparent)] ${LINES}`}
            />
        </div>
    )
}
