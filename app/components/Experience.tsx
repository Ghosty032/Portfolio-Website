import { experience } from "../data"
import Reveal from "./Reveal"
import SectionHeading from "./SectionHeading"

export default function Experience() {
    return (
        <section id="experience" className="mx-auto max-w-6xl px-6 py-24 md:py-32">
            <SectionHeading index="02" label="Experience" title="Where I've shipped." />

            <ol className="border-t border-line">
                {experience.map((role) => (
                    <li key={role.company} className="border-b border-line">
                        <Reveal className="grid gap-6 py-10 md:grid-cols-[240px_1fr] md:gap-12 md:py-14">
                            <div className="font-mono text-xs text-muted">
                                <p className="flex items-center gap-2 text-soft">
                                    {role.current && (
                                        <span className="relative flex h-2 w-2" aria-hidden="true">
                                            <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-60 animate-ping motion-reduce:animate-none" />
                                            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
                                        </span>
                                    )}
                                    {role.period}
                                </p>
                                <p className="mt-1.5">{role.location}</p>
                            </div>

                            <div className="min-w-0">
                                <h3 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-white">
                                    {role.company}
                                </h3>
                                <p className="mt-1 text-accent">{role.title}</p>

                                <ul className="mt-6 space-y-3">
                                    {role.highlights.map((h) => (
                                        <li key={h} className="flex gap-3 leading-relaxed text-soft/80">
                                            <span aria-hidden="true" className="mt-[0.7em] h-px w-3 shrink-0 bg-accent/70" />
                                            <span>{h}</span>
                                        </li>
                                    ))}
                                </ul>

                                <ul className="mt-6 flex flex-wrap gap-2" aria-label="Tech used">
                                    {role.tech.map((t) => (
                                        <li key={t} className="rounded-md border border-line px-2.5 py-1 font-mono text-[11px] text-muted">
                                            {t}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </Reveal>
                    </li>
                ))}
            </ol>
        </section>
    )
}
