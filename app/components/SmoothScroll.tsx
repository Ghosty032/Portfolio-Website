"use client"

import { useEffect } from "react"
import Lenis from "lenis"

// Lenis smooths wheel scrolling while keeping the page on native scroll, so
// sticky positioning and framer-motion's useScroll (the Work track) still work.
// Skipped entirely for reduced-motion users; touch keeps native scrolling.
export default function SmoothScroll() {
    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

        const lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
            syncTouch: false,
            autoRaf: true,
            // Smooth-scroll in-page links (#work, #contact...). The nav offset
            // comes from scroll-padding-top in globals.css.
            anchors: true,
        })

        return () => lenis.destroy()
    }, [])

    return null
}
