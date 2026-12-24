import { useSyncExternalStore } from "react"

interface Track {
    isPlaying: boolean
    title?: string
    artist?: string
    album?: string
    albumImageUrl?: string
    songUrl?: string
}

// Shared, so the hero and the footer make one request between them
let track: Track | null = null
let timer: ReturnType<typeof setInterval> | undefined
const listeners = new Set<() => void>()

const load = async () => {
    try {
        const res = await fetch("/api/spotify/now-playing")
        track = await res.json()
    } catch {
        track = null
    }
    listeners.forEach((l) => l())
}

const subscribe = (onChange: () => void) => {
    listeners.add(onChange)
    if (listeners.size === 1) {
        load()
        timer = setInterval(load, 30_000)
    }
    return () => {
        listeners.delete(onChange)
        if (listeners.size === 0) clearInterval(timer)
    }
}

// The song playing on Spotify, or null when nothing is, it's still loading, or
// Spotify is unavailable.
export const useNowPlaying = () => {
    const current = useSyncExternalStore(subscribe, () => track, () => null)
    return current?.isPlaying && current.title ? current : null
}
