import { useEffect, useState } from "react"

const IDS = ["top", "experience", "work", "skills", "about", "contact"]

// The id of the section in the middle of the screen
export function useCurrentSection() {
    const [current, setCurrent] = useState("top")

    useEffect(() => {
        const ids = new Map<Element, string>()
        for (const id of IDS) {
            // #skills is a marker inside its section, not the section itself
            const section = document.getElementById(id)?.closest("section, footer")
            if (section) ids.set(section, id)
        }
        // Sheets overlap while one covers another: the later one is on top
        const inView = new Set<string>()
        const io = new IntersectionObserver(
            (entries) => {
                for (const e of entries) {
                    const id = ids.get(e.target)
                    if (id) inView[e.isIntersecting ? "add" : "delete"](id)
                }
                const last = IDS.findLast((id) => inView.has(id))
                if (last) setCurrent(last)
            },
            { rootMargin: "-50% 0px -50% 0px" },
        )
        ids.forEach((_, section) => io.observe(section))
        return () => io.disconnect()
    }, [])

    return current
}
