"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { profile } from "../data"
import HeroMenu from "./HeroMenu"
import { MenuColumn, MenuStatus } from "./MenuParts"
import { useCurrentSection } from "./useCurrentSection"

const columns = [
    [
        { href: "#experience", label: "Experience" },
        { href: "#work", label: "Work" },
        { href: "#skills", label: "Skills" },
    ],
    [
        { href: "#about", label: "About" },
        { href: "#contact", label: "Contact" },
    ],
]

// How far down the page, in pixels, the menu button takes over from the hero menu
const SCROLLED = 80

const subscribe = (onChange: () => void) => {
    window.addEventListener("scroll", onChange, { passive: true })
    return () => window.removeEventListener("scroll", onChange)
}

// Whether an off-white sheet is behind the buttons, which sit about 34px down
const overPaper = () => {
    const sheet = document.querySelector("[data-paper]")
    const next = sheet?.nextElementSibling
    return !!sheet && sheet.getBoundingClientRect().top < 34 && !(next && next.getBoundingClientRect().top < 34)
}

const corner = "pointer-events-auto flex h-11 items-center rounded-full transition-colors duration-300"
const pill = "border border-white/12 px-4 text-white backdrop-blur-md"

// At the top of the page: link columns on wider screens. Further down, and
// always on phones: name, resume and a round button that slides the menu down.
export default function Nav() {
    const scrolled = useSyncExternalStore(subscribe, () => window.scrollY > SCROLLED, () => false)
    const onPaper = useSyncExternalStore(subscribe, overPaper, () => false)
    const [open, setOpen] = useState(false)
    const current = useCurrentSection()
    const buttonRef = useRef<HTMLButtonElement>(null)

    const close = () => {
        setOpen(false)
        buttonRef.current?.focus({ preventScroll: true })
    }

    useEffect(() => {
        if (!open) return
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key !== "Escape") return
            setOpen(false)
            buttonRef.current?.focus({ preventScroll: true })
        }
        document.addEventListener("keydown", onKeyDown)
        return () => document.removeEventListener("keydown", onKeyDown)
    }, [open])

    return (
        <header>
            <HeroMenu columns={columns} hidden={scrolled} />

            <div
                onBlur={(e) => {
                    // Tabbing out of the open menu closes it
                    if (open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false)
                }}
            >
                <div
                    className={`pointer-events-none fixed inset-x-0 top-0 z-[52] flex items-center gap-2 p-3 transition-[opacity,visibility] duration-300 sm:px-6 ${scrolled || open ? "" : "md:invisible md:opacity-0"}`}
                >
                    <a
                        href="#top"
                        onClick={() => setOpen(false)}
                        className={`${corner} ${pill} ${onPaper && !open ? "bg-ink" : "bg-ink/80"} mr-auto font-display font-semibold tracking-tight hover:border-white/30`}
                    >
                        Sanskaar<span className="text-accent">.</span>
                    </a>
                    <a
                        href={profile.resume}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`${corner} ${pill} ${onPaper && !open ? "bg-ink" : "bg-ink/80"} text-sm hover:bg-white hover:text-ink`}
                    >
                        Resume
                    </a>
                    <button
                        ref={buttonRef}
                        type="button"
                        aria-expanded={open}
                        aria-controls="menu"
                        aria-label={open ? "Close menu" : "Open menu"}
                        onClick={() => setOpen((o) => !o)}
                        className={`${corner} group relative w-11 hover:bg-accent ${onPaper && !open ? "bg-ink text-white hover:text-ink" : "bg-white text-ink"}`}
                    >
                        {["-translate-y-[3.5px]", "translate-y-[3.5px]"].map((offset, i) => (
                            <span
                                key={offset}
                                className={`absolute left-1/2 top-1/2 -ml-2 -mt-px h-0.5 w-4 rounded-full bg-current transition-[translate,rotate] duration-300 motion-reduce:transition-none ${open ? (i ? "-rotate-45" : "rotate-45") : offset}`}
                            />
                        ))}
                    </button>
                </div>

                <div
                    aria-hidden="true"
                    onClick={close}
                    className={`fixed inset-0 z-[50] bg-black/60 transition-opacity duration-300 ${open ? "" : "pointer-events-none opacity-0"}`}
                />
                <nav
                    id="menu"
                    aria-label="Menu"
                    inert={!open}
                    className={`fixed inset-x-0 top-0 z-[51] max-h-svh overflow-y-auto border-b border-line bg-ink bg-[radial-gradient(ellipse_60%_90%_at_0%_110%,rgb(224_24_42/0.5),transparent),radial-gradient(ellipse_50%_80%_at_100%_-10%,rgb(33_82_242/0.45),transparent)] text-white transition-[translate,visibility] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${open ? "" : "invisible -translate-y-full"}`}
                >
                    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-x-6 px-6 pb-10 pt-24 md:grid-cols-[1fr_1fr_0.9fr] md:pb-14 md:pt-28">
                        {columns.map((items) => (
                            <MenuColumn key={items[0].href} items={items} current={current} large onPick={close} />
                        ))}
                        <div className="mt-8 min-w-0 text-sm font-medium md:mt-2">
                            <MenuStatus large />
                        </div>
                    </div>
                </nav>
            </div>
        </header>
    )
}
