import { ArrowUpRight } from "lucide-react"
import { profile } from "../data"
import LocalClock from "./LocalClock"
import NowPlaying from "./NowPlaying"
import Reveal from "./Reveal"

const socials = [
    { label: "GitHub", href: profile.links.github },
    { label: "LinkedIn", href: profile.links.linkedin },
    { label: "Instagram", href: profile.links.instagram },
]

export default function Contact() {
    return (
        <footer id="contact" className="relative mt-12 overflow-hidden border-t border-line">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-60 left-1/2 h-[480px] w-[900px] -translate-x-1/2 rounded-full bg-accent/10 blur-[120px]"
            />

            <div className="relative mx-auto max-w-6xl px-6 pt-24 md:pt-32">
                <Reveal>
                    <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
                        <span className="text-accent">04</span> / Contact
                    </p>
                    <h2 className="mt-4 font-display text-5xl md:text-8xl font-semibold leading-[0.95] tracking-tight text-white">
                        Let&apos;s build something
                        <br />
                        that ships<span className="text-accent">.</span>
                    </h2>
                </Reveal>

                <Reveal delay={0.1} className="mt-12 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                    <a
                        href={`mailto:${profile.email}`}
                        className="group inline-flex items-center gap-3 font-display text-2xl md:text-4xl text-soft transition-colors hover:text-accent break-all"
                    >
                        {profile.email}
                        <ArrowUpRight className="h-7 w-7 shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
                    </a>
                    <ul className="flex flex-wrap gap-x-6 gap-y-2">
                        {socials.map((s) => (
                            <li key={s.label}>
                                <a
                                    href={s.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-muted transition-colors hover:text-white"
                                >
                                    {s.label} <ArrowUpRight className="h-3.5 w-3.5" />
                                </a>
                            </li>
                        ))}
                    </ul>
                </Reveal>

                <div className="mt-24 flex flex-col gap-6 border-t border-line py-8 md:flex-row md:items-center md:justify-between">
                    <NowPlaying />
                    <div className="flex flex-wrap gap-x-6 gap-y-1 font-mono text-xs text-muted md:ml-auto">
                        <span>New Delhi · <LocalClock /></span>
                        <span>© {new Date().getFullYear()} {profile.name}</span>
                    </div>
                </div>
            </div>
        </footer>
    )
}
