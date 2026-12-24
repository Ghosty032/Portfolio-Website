"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { Disc } from "lucide-react"

interface SpotifyData {
    isPlaying: boolean
    title?: string
    artist?: string
    album?: string
    albumImageUrl?: string
    songUrl?: string
}

export default function NowPlaying() {
    const [spotify, setSpotify] = useState<SpotifyData | null>(null)

    useEffect(() => {
        const load = async () => {
            try {
                const res = await fetch("/api/spotify/now-playing")
                setSpotify(await res.json())
            } catch {
                setSpotify({ isPlaying: false })
            }
        }
        load()
        const id = setInterval(load, 30_000)
        return () => clearInterval(id)
    }, [])

    // Nothing playing, still loading, or Spotify unavailable: show no card.
    if (!spotify?.isPlaying || !spotify.title) return null

    return (
        <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-line bg-panel">
                {spotify.albumImageUrl ? (
                    <Image
                        src={spotify.albumImageUrl}
                        alt={spotify.album ?? "Album art"}
                        width={40}
                        height={40}
                        unoptimized
                        className="h-full w-full object-cover"
                    />
                ) : (
                    <Disc className="h-5 w-5 text-muted" aria-hidden="true" />
                )}
            </div>
            <div className="min-w-0 font-mono text-xs">
                <p className="flex items-center gap-2 text-muted">
                    Now playing
                    <span className="flex h-3 items-end gap-0.5" aria-hidden="true">
                        <span className="w-0.5 rounded-full bg-accent animate-equalizer-1" />
                        <span className="w-0.5 rounded-full bg-accent animate-equalizer-2" />
                        <span className="w-0.5 rounded-full bg-accent animate-equalizer-3" />
                    </span>
                </p>
                <a
                    href={spotify.songUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block truncate text-soft transition-colors hover:text-accent"
                >
                    {spotify.title} — {spotify.artist}
                </a>
            </div>
        </div>
    )
}
