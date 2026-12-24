"use client"

import { useSpring } from "framer-motion"

// Parts shared by the skill cards and the Joker at the end of the page.

const clamp = (n: number) => Math.min(1, Math.max(0, n))

// Leans a card towards the cursor and moves the light on it
export function useLean(active: boolean) {
    const rotateX = useSpring(0, { stiffness: 180, damping: 18 })
    const rotateY = useSpring(0, { stiffness: 180, damping: 18 })
    return {
        style: { rotateX, rotateY },
        lean(e: React.PointerEvent<HTMLElement>, degrees = 13) {
            if (e.pointerType !== "mouse" || !active) return
            const box = e.currentTarget.getBoundingClientRect()
            const across = clamp((e.clientX - box.left) / box.width)
            const down = clamp((e.clientY - box.top) / box.height)
            rotateX.set((0.5 - down) * 2 * degrees)
            rotateY.set((across - 0.5) * 2 * degrees)
            e.currentTarget.style.setProperty("--shine-x", `${across * 100}%`)
            e.currentTarget.style.setProperty("--shine-y", `${down * 100}%`)
        },
        level() {
            rotateX.set(0)
            rotateY.set(0)
        },
    }
}

// The card's thickness, seen when it leans or turns
export function CardEdge() {
    return [-1, 1].map((z) => (
        <span
            key={z}
            className="absolute inset-0 rounded-[5.5%/4%] bg-[#cfc8b9]"
            style={{ transform: `translateZ(${z}px)` }}
        />
    ))
}

// Light that follows the cursor across the card
export function Shine({ mirrored = false }: { mirrored?: boolean }) {
    const x = mirrored ? "calc(100% - var(--shine-x, 50%))" : "var(--shine-x, 50%)"
    return (
        <span
            className="pointer-events-none absolute inset-0 rounded-[5.5%/4%] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{ background: `radial-gradient(circle at ${x} var(--shine-y, 50%), rgb(255 255 255 / 0.38), transparent 55%)` }}
        />
    )
}

export function CardBack({ canvasRef }: { canvasRef: React.Ref<HTMLCanvasElement> }) {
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
