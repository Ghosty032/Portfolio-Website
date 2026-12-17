import { ArrowUpRight } from "lucide-react"
import { profile, projects } from "../data"
import Reveal from "./Reveal"
import SectionHeading from "./SectionHeading"

export default function Work() {
    return (
        <section id="work" className="mx-auto max-w-6xl px-6 py-24 md:py-32">
            <SectionHeading index="01" label="Selected work" title="Things I've built outside the day job." />

            <ul className="flex flex-col gap-4">
                {projects.map((p, i) => (
                    <li key={p.title}>
                        <Reveal>
                            <a
                                href={p.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group grid gap-8 rounded-2xl border border-line bg-panel/60 p-6 md:p-10 transition-colors duration-300 hover:border-accent/40 hover:bg-panel md:grid-cols-[1fr_220px]"
                            >
                                <div className="min-w-0">
                                    <div className="flex items-start justify-between gap-4">
                                        <div>
                                            <span className="font-mono text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
                                            <h3 className="mt-2 font-display text-3xl md:text-4xl font-semibold tracking-tight text-white">
                                                {p.title}
                                            </h3>
                                        </div>
                                        <ArrowUpRight
                                            aria-hidden="true"
                                            className="mt-1 h-6 w-6 shrink-0 text-muted transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent md:hidden"
                                        />
                                    </div>
                                    <p className="mt-4 max-w-2xl leading-relaxed text-soft/80">{p.summary}</p>
                                    <ul className="mt-6 flex flex-wrap gap-2" aria-label="Tech used">
                                        {p.tech.map((t) => (
                                            <li key={t} className="rounded-md border border-line px-2.5 py-1 font-mono text-[11px] text-muted">
                                                {t}
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="flex flex-row items-end justify-between gap-4 border-t border-line pt-6 md:flex-col md:items-end md:border-t-0 md:border-l md:pt-0 md:pl-8">
                                    <ArrowUpRight
                                        aria-hidden="true"
                                        className="hidden h-6 w-6 text-muted transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent md:block"
                                    />
                                    <div className="md:text-right">
                                        <p className="font-display text-5xl md:text-6xl font-semibold tracking-tight text-accent">{p.metric.value}</p>
                                        <p className="mt-1 font-mono text-xs text-muted">{p.metric.label}</p>
                                    </div>
                                </div>
                            </a>
                        </Reveal>
                    </li>
                ))}
            </ul>

            <Reveal className="mt-8">
                <a
                    href={profile.links.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-sm text-muted transition-colors hover:text-accent"
                >
                    More on GitHub <ArrowUpRight className="h-4 w-4" />
                </a>
            </Reveal>
        </section>
    )
}
