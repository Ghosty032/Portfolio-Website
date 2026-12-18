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
            // Smooth-scroll in-page links (#work, #contact...) and land them
            // below the fixed 64px nav.
            anchors: { offset: -64 },
        })

        return () => lenis.destroy()
    }, [])

    return null
}
