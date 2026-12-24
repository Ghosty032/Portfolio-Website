import { ArrowDown, ArrowUpRight, Github, Linkedin, Mail } from "lucide-react"
import { profile } from "../data"
import HeroGrid from "./HeroGrid"
import LocalClock from "./LocalClock"
import Pipeline from "./Pipeline"

export default function Hero() {
    return (
        <section id="top" className="relative flex min-h-[100svh] flex-col overflow-hidden">
            {/* Soft accent glow behind the name */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-accent/10 blur-[120px]"
            />
            <HeroGrid />

            <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-12 px-6 pt-24 pb-6">
                <div>
                    <div className="animate-rise">
                        <p className="inline-flex items-center gap-2 rounded-full border border-line bg-white/[0.03] px-3 py-1 font-mono text-xs text-soft">
                            <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-60 animate-ping motion-reduce:animate-none" />
                                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
                            </span>
                            Currently @ {profile.current}
                        </p>
                    </div>

                    {/* Never hidden: the name should paint with the HTML, before any JS. */}
                    <div>
                        <h1 className="mt-8 font-display text-[clamp(3.25rem,11vw,9.5rem)] lg:text-[clamp(6rem,10vw,7.75rem)] font-semibold leading-[0.9] tracking-tight text-white">
                            Sanskaar
                            <br className="lg:hidden" />{" "}
                            Thukral<span className="text-accent">.</span>
                        </h1>
                    </div>

                    <div className="animate-rise [animation-delay:0.1s]">
                        <p className="mt-8 font-mono text-sm uppercase tracking-[0.2em] text-accent">{profile.role}</p>
                        <p className="mt-4 max-w-3xl text-lg md:text-2xl leading-relaxed text-soft text-pretty">{profile.tagline}</p>
                    </div>

                    <div className="animate-rise mt-10 flex flex-wrap items-center gap-3 [animation-delay:0.15s]">
                        <a
                            href="#work"
                            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-accent"
                        >
                            View work <ArrowDown className="h-4 w-4" />
                        </a>
                        <a
                            href={profile.resume}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm text-white transition-colors hover:border-accent/50 hover:bg-accent/10"
                        >
                            Resume <ArrowUpRight className="h-4 w-4" />
                        </a>
                        <div className="ml-1 flex items-center gap-1">
                            <IconLink href={profile.links.github} label="GitHub"><Github className="h-5 w-5" /></IconLink>
                            <IconLink href={profile.links.linkedin} label="LinkedIn"><Linkedin className="h-5 w-5" /></IconLink>
                            <IconLink href={`mailto:${profile.email}`} label="Email"><Mail className="h-5 w-5" /></IconLink>
                        </div>
                    </div>
                </div>

                <div className="animate-rise [animation-delay:0.3s]">
                    <Pipeline />
                </div>
            </div>

            <div className="relative mx-auto flex w-full max-w-6xl items-center justify-between px-6 pb-8 font-mono text-xs text-muted">
                <span>{profile.location} · <LocalClock /></span>
                <span className="hidden sm:inline">Scroll ↓</span>
            </div>
        </section>
    )
}

function IconLink({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
    const external = href.startsWith("http")
    return (
        <a
            href={href}
            aria-label={label}
            title={label}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="rounded-full p-2.5 text-muted transition-colors hover:bg-white/5 hover:text-white"
        >
            {children}
        </a>
    )
}
