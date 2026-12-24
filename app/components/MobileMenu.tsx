"use client"

import { useEffect, useRef, useState } from "react"
import { Menu, X } from "lucide-react"

// Section links for phones, where the inline nav links don't fit.
export default function MobileMenu({ links }: { links: { href: string; label: string }[] }) {
    const [open, setOpen] = useState(false)
    const rootRef = useRef<HTMLDivElement>(null)
    const buttonRef = useRef<HTMLButtonElement>(null)

    useEffect(() => {
        if (!open) return
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key !== "Escape") return
            setOpen(false)
            buttonRef.current?.focus()
        }
        const onPointerDown = (e: PointerEvent) => {
            if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
        }
        document.addEventListener("keydown", onKeyDown)
        document.addEventListener("pointerdown", onPointerDown)
        return () => {
            document.removeEventListener("keydown", onKeyDown)
            document.removeEventListener("pointerdown", onPointerDown)
        }
    }, [open])

    return (
        <div ref={rootRef} className="sm:hidden">
            <button
                ref={buttonRef}
                type="button"
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label={open ? "Close menu" : "Open menu"}
                onClick={() => setOpen((o) => !o)}
                className="-mr-2 flex h-11 w-11 items-center justify-center rounded-md text-soft transition-colors hover:text-white"
            >
                {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
            <ul
                id="mobile-menu"
                hidden={!open}
                className="absolute inset-x-0 top-full border-y border-line bg-ink px-6 py-3"
            >
                {links.map((l) => (
                    <li key={l.href}>
                        <a
                            href={l.href}
                            onClick={() => setOpen(false)}
                            className="block py-3 text-lg text-soft transition-colors hover:text-white"
                        >
                            {l.label}
                        </a>
                    </li>
                ))}
            </ul>
        </div>
    )
}
