"use client"

import { useEffect } from "react"
import type Lenis from "lenis"

// Lenis smooths wheel scrolling while keeping the page on native scroll, so
// sticky positioning and in-view animations still work. Skipped entirely for
// reduced-motion users, and on touch screens, which scroll smoothly by themselves:
// there it isn't even downloaded, and globals.css smooths in-page links.
export default function SmoothScroll() {
    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
        if (!window.matchMedia("(any-hover: hover) and (any-pointer: fine)").matches) return

        let lenis: Lenis | undefined
        let gone = false
        import("lenis").then(({ default: Lenis }) => {
            if (gone) return
            lenis = new Lenis({
                duration: 1.2,
                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
                smoothWheel: true,
                syncTouch: false,
                autoRaf: true,
                // Smooth-scroll in-page links (#work, #contact...)
                anchors: true,
            })
        })

        return () => {
            gone = true
            lenis?.destroy()
        }
    }, [])

    return null
}
