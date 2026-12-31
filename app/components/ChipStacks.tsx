"use client"

import { useCallback, useState } from "react"
import { createPortal } from "react-dom"
import { AnimatePresence } from "framer-motion"
import * as m from "framer-motion/m"
import { toolbox } from "../data"
import ChipFlip, { type Flipped } from "./ChipFlip"
import { ChipDefs, EDGE, H, StackedChip, W } from "./PokerChip"

// Chips are never stacked perfectly straight. Percent of a chip's width.
const NUDGE = [0.6, -1.2, 1, -0.4]

const drop = {
    up: { y: -170, opacity: 0 },
    down: (delay: number) => ({
        y: 0,
        opacity: 1,
        transition: { delay, type: "spring" as const, stiffness: 240, damping: 24, opacity: { delay, duration: 0.12 } },
    }),
}

// The tools that aren't skill cards, as poker chips with their names on the edge.
// Pointing at a chip pulls it out and says where it was used; a click flips it up
// to the middle of the screen.
export default function ChipStacks() {
    const [flipped, setFlipped] = useState<Flipped | null>(null)
    // The gap it left. Stays until the chip has landed back in it.
    const [gap, setGap] = useState<string | null>(null)
    const putBack = useCallback(() => setFlipped(null), [])

    return (
        <>
            <ChipDefs />
            <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-5 md:mt-16 lg:grid-cols-4 lg:gap-x-8">
                {toolbox.map((stack, i) => (
                    <ChipStack
                        key={stack.group}
                        stack={stack}
                        wait={i * 0.12}
                        gap={gap}
                        out={flipped?.name}
                        onFlip={(chip) => {
                            setFlipped(chip)
                            setGap(chip.name)
                        }}
                    />
                ))}
            </div>
            {gap !== null &&
                createPortal(
                    <AnimatePresence onExitComplete={() => setGap(null)}>
                        {flipped && <ChipFlip key={flipped.name} chip={flipped} onClose={putBack} />}
                    </AnimatePresence>,
                    document.body
                )}
        </>
    )
}

function ChipStack({
    stack,
    wait,
    gap,
    out,
    onFlip,
}: {
    stack: (typeof toolbox)[number]
    wait: number
    gap: string | null
    out?: string
    onFlip: (chip: Flipped) => void
}) {
    const [picked, setPicked] = useState(0)
    const { group, color, items } = stack
    // Chips above the gap drop into it, and lift again when that chip comes back
    const missing = items.findIndex((item) => item.name === out)
    return (
        // Two shared rows, so every stack stands on the same line
        <div role="group" aria-label={group} className="row-span-2 grid grid-rows-subgrid">
            <m.ul
                initial="up"
                whileInView="down"
                viewport={{ once: true, amount: 0.3 }}
                className="w-[92%] max-w-64 self-end lg:w-[88%]"
            >
                {items.map((item, i) => (
                    <m.li
                        key={item.name}
                        variants={drop}
                        custom={wait + (items.length - 1 - i) * 0.09}
                        className="relative"
                        // Each chip covers the top of the one below it
                        style={{ zIndex: items.length - i, marginTop: i ? `${((EDGE - H) / W) * 100}%` : 0 }}
                    >
                        <button
                            type="button"
                            aria-haspopup="dialog"
                            aria-label={`${item.name}: ${item.use}`}
                            onPointerMove={(e) => {
                                if (e.pointerType === "mouse" && gap === null) setPicked(i)
                            }}
                            onFocus={() => setPicked(i)}
                            onClick={(e) => {
                                if (gap !== null) return
                                setPicked(i)
                                onFlip({ ...item, group, color, from: e.currentTarget })
                            }}
                            className="block w-full transition-transform duration-300 ease-[cubic-bezier(0.3,1.4,0.5,1)] motion-reduce:transition-none"
                            style={{
                                transform: `translate(${picked === i ? 9 : NUDGE[i % NUDGE.length]}%, ${i < missing ? (EDGE / H) * 100 : 0}%)`,
                                opacity: gap === item.name ? 0 : 1,
                            }}
                        >
                            <StackedChip name={item.name} color={color} />
                        </button>
                    </m.li>
                ))}
            </m.ul>
            <div className="pb-8 lg:pb-0">
                <h4 className="text-sm text-muted">{group}</h4>
                {/* All in one spot, so the tallest sets the height and nothing jumps */}
                <div className="mt-2 grid">
                    {items.map((item, i) => (
                        <p
                            key={item.name}
                            className={`col-start-1 row-start-1 text-[15px] leading-snug text-soft transition-opacity duration-200 md:text-base ${picked === i ? "" : "invisible opacity-0"}`}
                        >
                            <span className="block font-medium text-white">{item.name}</span>
                            {item.use}
                        </p>
                    ))}
                </div>
            </div>
        </div>
    )
}
