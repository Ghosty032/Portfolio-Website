import { useSyncExternalStore } from "react"

const QUERY = "(prefers-reduced-motion: reduce)"

const subscribe = (onChange: () => void) => {
    const mq = window.matchMedia(QUERY)
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
}

// True when the visitor asked for reduced motion. Safe to use while hydrating.
export const useReduced = () =>
    useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false)
