"use client"

import Image from "next/image"
import { profile } from "../data"
import LocalClock from "./LocalClock"
import { useNowPlaying } from "./useNowPlaying"

export type MenuItem = { href: string; label: string }

// A column of links. An arrow slides in beside the one you point at, and stays
// beside the section you're in.
export function MenuColumn({
    items,
    current,
    large = false,
    onPick,
}: {
    items: MenuItem[]
    current?: string
    large?: boolean
    onPick?: () => void
}) {
    return (
        <ul>
            {items.map((l) => {
                const here = l.href === `#${current}`
                return (
                    <li key={l.href}>
                        <a
                            href={l.href}
                            onClick={onPick}
                            aria-current={here ? "location" : undefined}
                            {...(l.href.startsWith("#") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                            className={`group relative inline-block ${large ? "py-1 pr-8 font-display text-4xl font-semibold leading-tight tracking-tight md:text-5xl" : "pr-6 leading-7"}`}
                        >
                            <svg
                                viewBox="0 0 6 8"
                                fill="currentColor"
                                aria-hidden="true"
                                className={`absolute left-0 top-1/2 -translate-y-1/2 transition-[translate,opacity] duration-300 ease-out group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 motion-reduce:transition-none ${large ? "h-5 w-4 text-[#f0592f]" : "h-2 w-1.5"} ${here ? "" : "-translate-x-1.5 opacity-0"}`}
                            >
                                <path d="M0 0L6 4L0 8Z" />
                            </svg>
                            <span
                                className={`inline-block transition-transform duration-300 ease-out motion-reduce:transition-none ${large ? "group-hover:translate-x-7 group-focus-visible:translate-x-7" : "group-hover:translate-x-3.5 group-focus-visible:translate-x-3.5"} ${here ? (large ? "translate-x-7" : "translate-x-3.5") : ""}`}
                            >
                                {l.label}
                            </span>
                        </a>
                    </li>
                )
            })}
        </ul>
    )
}

// Job, local time and whatever is playing on Spotify
export function MenuStatus({ large = false }: { large?: boolean }) {
    const song = useNowPlaying()
    const cover = large ? 56 : 20
    return (
        <ul className="min-w-0 leading-7">
            <li className="truncate">Currently @ {profile.current}</li>
            <li>
                New Delhi, <LocalClock />
            </li>
            {song && (
                <li className={large ? "mt-4" : ""}>
                    <a
                        href={song.songUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Listening to ${song.title} by ${song.artist}`}
                        className={`flex items-center transition-colors hover:text-accent ${large ? "gap-3" : "h-7 gap-2"}`}
                    >
                        {song.albumImageUrl && (
                            <Image
                                src={song.albumImageUrl}
                                alt=""
                                width={cover}
                                height={cover}
                                unoptimized
                                className={`shrink-0 object-cover ${large ? "h-14 w-14 rounded-md" : "h-5 w-5 rounded-[3px]"}`}
                            />
                        )}
                        <span className={`min-w-0 ${large ? "leading-snug" : ""}`}>
                            <span className="block truncate">{song.title}</span>
                            {large && <span className="block truncate font-normal text-soft">{song.artist}</span>}
                        </span>
                        <span className="flex h-3 shrink-0 items-end gap-0.5" aria-hidden="true">
                            <span className="w-0.5 rounded-full bg-current animate-equalizer-1" />
                            <span className="w-0.5 rounded-full bg-current animate-equalizer-2" />
                            <span className="w-0.5 rounded-full bg-current animate-equalizer-3" />
                        </span>
                    </a>
                </li>
            )}
        </ul>
    )
}
