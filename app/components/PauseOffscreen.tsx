"use client"

import { useEffect } from "react"

// Marks sections, and parts with data-pauses, that are out of view, and globals.css pauses the animations in
// them. The browser would otherwise restyle the page on every frame for a
// spinner or a waving Joker nobody can see.
export default function PauseOffscreen() {
    useEffect(() => {
        const io = new IntersectionObserver(
            (entries) => {
                for (const e of entries) e.target.toggleAttribute("data-offscreen", !e.isIntersecting)
            },
            { rootMargin: "10%" }
        )
        document.querySelectorAll("section, footer, [data-pauses]").forEach((el) => io.observe(el))
        return () => io.disconnect()
    }, [])

    return null
}
