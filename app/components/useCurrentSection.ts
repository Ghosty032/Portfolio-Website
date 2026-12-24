import { useEffect, useState } from "react"

const IDS = ["top", "work", "experience", "skills", "about", "contact"]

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
        const io = new IntersectionObserver(
            (entries) => {
                for (const e of entries) if (e.isIntersecting) setCurrent(ids.get(e.target) ?? "top")
            },
            { rootMargin: "-50% 0px -50% 0px" },
        )
        ids.forEach((_, section) => io.observe(section))
        return () => io.disconnect()
    }, [])

    return current
}
