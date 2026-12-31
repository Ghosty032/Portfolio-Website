"use client"

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, useInView } from "framer-motion"
import * as m from "framer-motion/m"
import { ArrowUp, ArrowUpRight, Check, Copy, FileText, Github, Instagram, Linkedin } from "lucide-react"
import { profile } from "../data"
import { runCardGradient } from "./cardGradient"
import JokerBot from "./JokerBot"
import { CardBack, CardEdge, Shine, useLean } from "./PlayingCard"
import { useReduced } from "./useReduced"

const HOVER_MS = 500
const LAND_MS = 1100

const links = [
    { label: "LinkedIn", href: profile.links.linkedin, icon: Linkedin },
    { label: "GitHub", href: profile.links.github, icon: Github },
    { label: "Instagram", href: profile.links.instagram, icon: Instagram },
    { label: "Spotify", href: profile.links.spotify, icon: SpotifyIcon },
    { label: "Resume", href: profile.resume, icon: FileText },
]

// The end of the page: one face-down card. Turning it over shows a business card
// with a Joker on it, and lets the gradient out across the whole section.
export default function LastCard() {
    const rootRef = useRef<HTMLDivElement>(null)
    const spotRef = useRef<HTMLDivElement>(null)
    const spillRef = useRef<HTMLCanvasElement>(null)
    const backCanvasRef = useRef<HTMLCanvasElement>(null)
    const backRef = useRef<HTMLButtonElement>(null)
    const emailRef = useRef<HTMLButtonElement>(null)
    const hoverTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

    const reduced = useReduced()
    const onScreen = useInView(rootRef, { margin: "40% 0px" })
    const dealt = useInView(spotRef, { once: true, amount: 0.35 })
    const [landed, setLanded] = useState(false)
    const [turned, setTurned] = useState(false)
    const [copied, setCopied] = useState(false)
    const up = turned || reduced
    const { style: leanStyle, lean, level } = useLean(landed && !reduced)

    useEffect(() => {
        if (!dealt) return
        const id = setTimeout(() => setLanded(true), LAND_MS)
        return () => clearTimeout(id)
    }, [dealt])

    useEffect(() => {
        if (!copied) return
        const id = setTimeout(() => setCopied(false), 2200)
        return () => clearTimeout(id)
    }, [copied])

    useEffect(() => () => clearTimeout(hoverTimer.current), [])

    useEffect(() => {
        const root = rootRef.current
        const spot = spotRef.current
        const spill = spillRef.current
        const back = backCanvasRef.current
        if (!onScreen || !root || !spot || !spill || !back) return

        const [w, h] = [root.offsetWidth, root.offsetHeight]
        const [width, height] = [Math.round(w / 5), Math.round(h / 5)]
        spill.width = width
        spill.height = height

        // Where the card lies on the spill. Measured when sizes change, not on every
        // frame, which would make the browser redo the layout each time.
        let at = [0, 0, 0, 0]
        const measure = new ResizeObserver(() => {
            const [x, y] = [width / root.offsetWidth, height / root.offsetHeight]
            at = [spot.offsetLeft * x, spot.offsetTop * y, spot.offsetWidth * x, spot.offsetHeight * y]
        })
        measure.observe(root)
        measure.observe(spot)

        const stop = runCardGradient({
            width,
            height,
            unit: (spot.offsetHeight * 1.15) / 5,
            still: reduced,
            paint: (source) => {
                spill.getContext("2d")?.drawImage(source, 0, 0)
                // The back shows the piece of the spill that's right behind it
                back.getContext("2d")?.drawImage(source, at[0], at[1], at[2], at[3], 0, 0, back.width, back.height)
            },
        })
        return () => {
            measure.disconnect()
            stop()
        }
    }, [onScreen, reduced])

    const turnOver = () => {
        clearTimeout(hoverTimer.current)
        hoverTimer.current = undefined
        const byKeyboard = document.activeElement === backRef.current
        setTurned(true)
        if (byKeyboard) requestAnimationFrame(() => emailRef.current?.focus({ preventScroll: true }))
    }

    const copyEmail = async () => {
        try {
            await navigator.clipboard.writeText(profile.email)
            setCopied(true)
        } catch {
            window.location.href = `mailto:${profile.email}`
        }
    }

    return (
        <div ref={rootRef} className="relative flex min-h-svh flex-col items-center overflow-clip px-6 pb-10 pt-24">
            {/* What pours out of the card */}
            <div
                aria-hidden="true"
                className="absolute inset-0 transition-[clip-path] duration-[1400ms] ease-[cubic-bezier(0.3,0.8,0.3,1)] motion-reduce:transition-none"
                style={{ clipPath: `circle(${up ? "150%" : "0%"} at 50% 50%)`, transitionDelay: up ? "250ms" : "0ms" }}
            >
                <canvas ref={spillRef} className="h-full w-full" />
                <div className="absolute inset-0 bg-[linear-gradient(to_bottom,var(--color-ink),rgb(10_10_11/0.35)_30%,rgb(10_10_11/0.35)_60%,var(--color-ink)_96%)]" />
            </div>

            <h2 className="relative h-[1.2em] w-full text-center font-display text-4xl font-semibold leading-tight tracking-tight text-white md:text-5xl">
                <AnimatePresence initial={false}>
                    <m.span
                        key={String(up)}
                        initial={{ opacity: 0, y: reduced ? 0 : 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: reduced ? 0 : -20 }}
                        transition={{ duration: reduced ? 0 : 0.4 }}
                        className="absolute inset-x-0"
                    >
                        {up ? "And it's me." : "One card left."}
                    </m.span>
                </AnimatePresence>
            </h2>

            <div ref={spotRef} className="relative my-8 aspect-[5/7] w-[min(20rem,82vw,max(43svh,17.5rem))]">
                <m.div
                    initial={false}
                    animate={dealt || reduced ? { y: 0, rotate: 0, opacity: 1 } : { y: -520, rotate: -200, opacity: 0 }}
                    transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 55, damping: 13, opacity: { duration: 0.1 } }}
                    className="absolute inset-0"
                >
                    <div
                        className="group absolute inset-0 [perspective:1400px]"
                        onPointerMove={(e) => {
                            lean(e, up ? 6 : 13)
                            if (e.pointerType === "mouse" && landed && !up && !hoverTimer.current) {
                                hoverTimer.current = setTimeout(turnOver, HOVER_MS)
                            }
                        }}
                        onPointerLeave={() => {
                            level()
                            clearTimeout(hoverTimer.current)
                            hoverTimer.current = undefined
                        }}
                    >
                        <m.div style={leanStyle} className="absolute inset-0 [transform-style:preserve-3d]">
                            <div
                                className={`absolute inset-0 transition-transform duration-[900ms] ease-[cubic-bezier(0.3,0.9,0.3,1)] [transform-style:preserve-3d] motion-reduce:transition-none ${up ? "[transform:rotateY(180deg)]" : ""}`}
                            >
                                <CardEdge />
                                <button
                                    ref={backRef}
                                    type="button"
                                    inert={up}
                                    data-cursor="Flip"
                                    aria-label="Turn over the last card"
                                    onClick={turnOver}
                                    className="absolute inset-0 [transform-style:preserve-3d]"
                                >
                                    <CardBack canvasRef={backCanvasRef} />
                                </button>
                                <div
                                    inert={!up}
                                    className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)_translateZ(2px)]"
                                >
                                    <Face copied={copied} emailRef={emailRef} onCopy={copyEmail} />
                                </div>
                            </div>
                        </m.div>
                    </div>
                </m.div>
            </div>

            <div className="relative flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
                <a
                    href={`mailto:${profile.email}`}
                    className="inline-flex items-center gap-2 text-lg text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white"
                >
                    {profile.email} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                    href="#top"
                    onClick={() => setTurned(false)}
                    className="inline-flex items-center gap-2 text-soft transition-colors hover:text-white"
                >
                    {turned ? "Deal again" : "Back to top"} <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </a>
            </div>
            <p role="status" className="sr-only">
                {copied ? "Email copied" : ""}
            </p>
        </div>
    )
}

function SpotifyIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
            <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
        </svg>
    )
}

function JokerIndex({ className }: { className: string }) {
    return (
        <span aria-hidden="true" className={`absolute flex w-[7cqw] flex-col items-center font-display text-[6.5cqw] font-semibold leading-[0.98] ${className}`}>
            {[..."JOKER"].map((letter) => (
                <span key={letter}>{letter}</span>
            ))}
        </span>
    )
}

// Sized in cqw, so it looks the same at any card width
function Face({ copied, emailRef, onCopy }: { copied: boolean; emailRef: React.Ref<HTMLButtonElement>; onCopy: () => void }) {
    return (
        <div className="absolute inset-0 rounded-[5.5%/4%] bg-[#f6f1e7] text-ink shadow-[0_8px_50px_rgb(0_0_0/0.45)] [container-type:inline-size]">
            <Shine mirrored />
            <JokerIndex className="left-[4.5%] top-[4%] text-[#c8102e]" />
            <JokerIndex className="bottom-[4%] right-[4.5%] rotate-180 text-[#c8102e]" />
            <div className="absolute inset-0 flex flex-col items-center px-[13cqw] pb-[6cqw] pt-[8cqw] text-center">
                <JokerBot excited={copied} className="w-[50cqw]" />
                <p className="mt-[4.5cqw] whitespace-nowrap font-display text-[7.8cqw] font-semibold leading-none tracking-tight">{profile.name}</p>
                <p className="mt-[2.5cqw] text-[4.6cqw] leading-none text-ink/70">{profile.role}</p>
                <button
                    ref={emailRef}
                    type="button"
                    data-cursor={copied ? "Copied" : "Copy"}
                    onClick={onCopy}
                    aria-label={`Copy ${profile.email}`}
                    className="mt-[5.5cqw] flex w-full items-center justify-center gap-[2cqw] rounded-full bg-ink px-[3cqw] py-[3cqw] text-[4.7cqw] font-medium leading-none text-white transition-colors hover:bg-[#c8102e]"
                >
                    {copied ? (
                        <>
                            Copied <Check className="h-[1em] w-[1em]" aria-hidden="true" />
                        </>
                    ) : (
                        <>
                            {profile.email} <Copy className="h-[1em] w-[1em] shrink-0" aria-hidden="true" />
                        </>
                    )}
                </button>
                <ul className="mt-auto grid grid-cols-2 gap-x-[6cqw] text-[4.6cqw]">
                    {links.map(({ label, href, icon: Icon }) => (
                        <li key={label} className="text-left">
                            <a
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group/link inline-flex items-center gap-[2cqw] py-[1.5cqw] transition-colors hover:text-[#c8102e]"
                            >
                                <Icon className="h-[1.25em] w-[1.25em] shrink-0" aria-hidden="true" />
                                <span className="underline decoration-ink/30 underline-offset-4 group-hover/link:decoration-current">{label}</span>
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    )
}
