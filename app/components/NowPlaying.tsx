"use client"

import Image from "next/image"
import { Disc } from "lucide-react"
import { useNowPlaying } from "./useNowPlaying"

export default function NowPlaying() {
    const song = useNowPlaying()
    if (!song) return null

    return (
        <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-line bg-panel">
                {song.albumImageUrl ? (
                    <Image
                        src={song.albumImageUrl}
                        alt={song.album ?? "Album art"}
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
                    href={song.songUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block truncate text-soft transition-colors hover:text-accent"
                >
                    {song.title} — {song.artist}
                </a>
            </div>
        </div>
    )
}
