"use client"

import { useEffect, useRef } from "react"
import { useIsPresent } from "framer-motion"
import * as m from "framer-motion/m"
import { SolidChip, TILT, type ChipColor } from "./PokerChip"
import { useLean } from "./PlayingCard"
import { useReduced } from "./useReduced"

export type Flipped = {
    name: string
    use: string
    group: string
    color: ChipColor
    // The chip in the stack: where this one takes off from, and lands again
    from: HTMLElement
}

// Room kept under the chip for the words and the button
const WORDS = 200
// Lands on its back, where the name is, after one extra turn
const LANDED = 540
// Scrolling this far puts the chip back
const SCROLL_AWAY = 80

// One chip, flipped out of its stack and up to the middle of the screen, with the
// page faded behind it. A click, Escape or scrolling away puts it back.
export default function ChipFlip({ chip, onClose }: { chip: Flipped; onClose: () => void }) {
    const buttonRef = useRef<HTMLButtonElement>(null)
    const present = useIsPresent()
    const reduced = useReduced()
    const { style: leanStyle, lean } = useLean(!reduced)
    // Only ever rendered after a click, so the window is there
    const high = window.innerHeight
    const size = Math.min(320, window.innerWidth * 0.72, high * 0.44, high - WORDS - 30)
    // Where the middle of the chip ends up. Higher on short screens.
    const middle = Math.min(high * 0.4, high - WORDS - size / 2)

    // Lines this chip up with the one in the stack. Read again on the way back.
    const inStack = () => {
        const box = chip.from.getBoundingClientRect()
        return {
            x: box.left + box.width / 2 - document.documentElement.clientWidth / 2,
            y: box.top + box.height / 2 - middle,
            scale: box.width / size,
        }
    }

    useEffect(() => {
        const { from } = chip
        const start = window.scrollY
        buttonRef.current?.focus({ preventScroll: true })
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose()
            // There is only one thing to focus here
            if (e.key === "Tab") e.preventDefault()
        }
        const onScroll = () => {
            if (Math.abs(window.scrollY - start) > SCROLL_AWAY) onClose()
        }
        if (present) {
            window.addEventListener("keydown", onKey)
            window.addEventListener("scroll", onScroll, { passive: true })
        } else {
            from.focus({ preventScroll: true })
        }
        return () => {
            window.removeEventListener("keydown", onKey)
            window.removeEventListener("scroll", onScroll)
        }
    }, [chip, onClose, present])

    const flight = {
        stack: () => ({ ...inStack(), transition: { duration: 0.5, ease: [0.5, 0, 0.3, 1] as const } }),
        shown: () => {
            const { y } = inStack()
            return {
                x: 0,
                // Tossed up past the middle, then down into place
                y: [y, Math.min(y, 0) - high * 0.1, 0],
                scale: 1,
                transition: {
                    duration: 0.95,
                    ease: [0.3, 0.6, 0.2, 1] as const,
                    y: { duration: 0.95, times: [0, 0.45, 1], ease: ["easeOut", "easeInOut"] as const },
                },
            }
        },
    }
    const turn = {
        stack: { rotateX: TILT, transition: { duration: 0 } },
        shown: { rotateX: LANDED, transition: { duration: 0.95, ease: [0.3, 0.6, 0.2, 1] as const } },
        // The nearest turn that lies flat again
        back: { rotateX: 360 + TILT, transition: { duration: 0.5, ease: [0.5, 0, 0.3, 1] as const } },
    }
    const fade = (delay: number) => ({
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0, transition: { delay: reduced ? 0 : delay, duration: 0.35 } },
        exit: { opacity: 0, transition: { duration: 0.15 } },
    })

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label={chip.name}
            onClick={onClose}
            onPointerMove={(e) => lean(e, 14)}
            className={`fixed inset-0 z-[55] ${present ? "" : "pointer-events-none"}`}
        >
            {/* 85% ink over the page leaves it at 15% */}
            <m.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.4 } }}
                exit={{ opacity: 0, transition: { duration: 0.45 } }}
                className="absolute inset-0 bg-ink/85"
            />
            <div
                aria-hidden="true"
                className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2"
                style={{ top: middle, width: size, height: size }}
            >
                <m.div
                    {...(reduced
                        ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
                        : { variants: flight, initial: "stack", animate: "shown", exit: "stack" })}
                    className="absolute inset-0 [perspective:1600px]"
                >
                    <m.div style={leanStyle} className="absolute inset-0 [transform-style:preserve-3d]">
                        <m.div
                            {...(reduced
                                ? { style: { rotateX: LANDED } }
                                : { variants: turn, initial: "stack", animate: "shown", exit: "back" })}
                            className="absolute inset-0 [transform-style:preserve-3d]"
                        >
                            <SolidChip name={chip.name} color={chip.color} size={size} />
                        </m.div>
                    </m.div>
                </m.div>
            </div>
            <div
                className="absolute inset-x-0 flex flex-col items-center px-6 text-center"
                style={{ top: middle + size / 2 + 28 }}
            >
                <m.p {...fade(0.55)} className="text-sm text-muted">
                    {chip.group}
                </m.p>
                <m.p {...fade(0.6)} className="mt-2 max-w-md text-balance text-xl leading-snug text-white md:text-2xl">
                    {chip.use}
                </m.p>
                <m.button
                    {...fade(0.7)}
                    ref={buttonRef}
                    type="button"
                    className="mt-6 h-10 rounded-full border border-white/25 px-4 text-sm text-white transition-colors hover:bg-white hover:text-ink"
                >
                    Back to stack
                </m.button>
            </div>
        </div>
    )
}
