"use client"

import { useEffect, useRef } from "react"
import { useReduced } from "./useReduced"

const RING = 76
// Ring size as a share of RING: hidden, and over a link. It's full size around a word.
const HIDDEN = 0.2
const LINK = 0.78
// Anything shorter than this gets its word beside it, so it stays readable
const SMALL = 110

// A spade that points where the mouse is. Over anything you can click it turns
// into a dot with a ring floating after it, and over an element with
// data-cursor="Flip" the ring fills in and shows that word.
// Only for a mouse; touch and reduced motion keep the normal pointer.
export default function Cursor() {
    const rootRef = useRef<HTMLDivElement>(null)
    const spadeRef = useRef<HTMLDivElement>(null)
    const dotRef = useRef<HTMLDivElement>(null)
    const ringRef = useRef<HTMLDivElement>(null)
    const wordRef = useRef<HTMLSpanElement>(null)
    const reduced = useReduced()

    useEffect(() => {
        const [root, spade, dot, ring, word] = [rootRef.current, spadeRef.current, dotRef.current, ringRef.current, wordRef.current]
        if (!root || !spade || !dot || !ring || !word || reduced) return
        const html = document.documentElement

        const mouse = { x: 0, y: 0, down: false }
        const at = { x: 0, y: 0, size: HIDDEN, fill: 0, on: 0 }
        let target: Element | null = null
        let shown = false
        let frame = 0
        let last = 0

        const show = (visible: boolean) => {
            shown = visible
            root.style.opacity = visible ? "1" : "0"
            html.classList.toggle("has-cursor", visible)
        }

        // Its tip is the point, so it shrinks and moves around that
        const placeSpade = () => {
            const scale = (1 - at.on * 0.6) * (mouse.down ? 0.85 : 1)
            spade.style.transform = `translate(${mouse.x}px, ${mouse.y}px) rotate(-28deg) scale(${scale}) translate(-50%, 0)`
        }

        const step = (now: number) => {
            const dt = Math.min((now - last) / 16.7, 3)
            last = now
            const ease = (from: number, to: number, rate: number) => from + (to - from) * (1 - (1 - rate) ** dt)

            // Read every frame: a card can turn over without the mouse moving
            const hit = target?.isConnected ? target.closest<HTMLElement>("[data-cursor], a, button") : null
            const label = hit?.dataset.cursor
            const small = label ? hit.getBoundingClientRect().height < SMALL : false
            if (label && word.textContent !== label) word.textContent = label

            const goal = {
                x: mouse.x + (small ? 46 : 0),
                y: mouse.y - (small ? 40 : 0),
                size: (label ? (small ? 0.8 : 1) : hit ? LINK : HIDDEN) * (mouse.down ? 0.85 : 1),
                fill: label ? 1 : 0,
                on: hit ? 1 : 0,
            }
            at.x = ease(at.x, goal.x, 0.22)
            at.y = ease(at.y, goal.y, 0.22)
            at.size = ease(at.size, goal.size, 0.2)
            at.fill = ease(at.fill, goal.fill, 0.25)
            at.on = ease(at.on, goal.on, 0.3)

            ring.style.transform = `translate(${at.x - RING / 2}px, ${at.y - RING / 2}px) scale(${at.size})`
            ring.style.opacity = String(at.on)
            ring.style.backgroundColor = `rgb(255 255 255 / ${at.fill})`
            word.style.opacity = String(at.fill)
            // The word takes the dot's place, except when it's off to the side
            dot.style.opacity = String(at.on * (small ? 1 : 1 - at.fill))
            spade.style.opacity = String(1 - at.on)
            placeSpade()

            const settled =
                Math.abs(goal.x - at.x) + Math.abs(goal.y - at.y) < 0.2 &&
                Math.abs(goal.size - at.size) + Math.abs(goal.fill - at.fill) + Math.abs(goal.on - at.on) < 0.005
            frame = shown && (!settled || hit) ? requestAnimationFrame(step) : 0
        }
        const wake = () => {
            if (frame || !shown) return
            last = performance.now() - 16.7
            frame = requestAnimationFrame(step)
        }

        const onMove = (e: PointerEvent) => {
            if (e.pointerType !== "mouse") return
            mouse.x = e.clientX
            mouse.y = e.clientY
            target = e.target as Element
            dot.style.transform = `translate(${mouse.x - 4}px, ${mouse.y - 4}px)`
            placeSpade()
            if (!shown) {
                // Appear at the pointer instead of flying in from the last spot
                at.x = mouse.x
                at.y = mouse.y
                show(true)
            }
            wake()
        }
        // The page slides under a resting mouse
        const onScroll = () => {
            if (!shown) return
            target = document.elementFromPoint(mouse.x, mouse.y)
            wake()
        }
        const onDown = (e: PointerEvent) => {
            if (e.pointerType !== "mouse") return show(false)
            mouse.down = true
            wake()
        }
        const onUp = () => {
            mouse.down = false
            wake()
        }
        const onLeave = () => show(false)

        window.addEventListener("pointermove", onMove, { passive: true })
        window.addEventListener("scroll", onScroll, { passive: true })
        window.addEventListener("pointerdown", onDown)
        window.addEventListener("pointerup", onUp)
        html.addEventListener("pointerleave", onLeave)
        return () => {
            window.removeEventListener("pointermove", onMove)
            window.removeEventListener("scroll", onScroll)
            window.removeEventListener("pointerdown", onDown)
            window.removeEventListener("pointerup", onUp)
            html.removeEventListener("pointerleave", onLeave)
            cancelAnimationFrame(frame)
            show(false)
        }
    }, [reduced])

    return (
        <div ref={rootRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70] overflow-hidden opacity-0 transition-opacity duration-150">
            {/* Dark outlines keep both visible on the off-white cards */}
            <div
                ref={ringRef}
                style={{ width: RING, height: RING }}
                className="absolute left-0 top-0 flex items-center justify-center rounded-full border-2 border-white shadow-[0_0_0_1.5px_rgb(10_10_11/0.45),0_4px_18px_rgb(0_0_0/0.25)] will-change-transform"
            >
                <span ref={wordRef} className="text-[15px] font-bold leading-none text-ink opacity-0" />
            </div>
            <div ref={spadeRef} className="absolute left-0 top-0 origin-top-left will-change-transform">
                <svg viewBox="-1 -1 26 28" className="block h-7 w-[26px] overflow-visible">
                    <path
                        d="M12 0C15 5 23.5 9.5 23.5 15.500c0 3.600-2.700 5.700-5.5 5.700-1.900 0-3.500-.9-4.500-2.500.2 3.200 1.300 5.600 3.200 7.300H7.300c1.900-1.700 3-4.100 3.200-7.300-1 1.600-2.600 2.500-4.5 2.500-2.800 0-5.500-2.100-5.500-5.700C.5 9.5 9 5 12 0Z"
                        fill="#0a0a0b"
                        stroke="#fff"
                        strokeWidth="1.75"
                        strokeLinejoin="round"
                    />
                </svg>
            </div>
            <div
                ref={dotRef}
                className="absolute left-0 top-0 h-2 w-2 rounded-full bg-white shadow-[0_0_0_1.5px_rgb(10_10_11/0.55)] will-change-transform"
            />
        </div>
    )
}
