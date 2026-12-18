import { profile, stack } from "../data"
import Reveal from "./Reveal"
import SectionHeading from "./SectionHeading"

export default function About() {
    return (
        <section id="about" className="mx-auto max-w-6xl px-6 py-24 md:py-32">
            <SectionHeading index="03" label="About" title="Systems over demos." />

            {/* Story: paragraphs side by side */}
            <div className="grid gap-8 md:grid-cols-2 md:gap-16">
                {profile.about.map((para, i) => (
                    <Reveal key={para} delay={i * 0.08}>
                        <p className="text-lg md:text-xl leading-relaxed text-soft">{para}</p>
                    </Reveal>
                ))}
            </div>

            {/* Stack: one column per group, in a single row */}
            <Reveal delay={0.1} className="mt-16 md:mt-20">
                <dl className="grid grid-cols-2 border-y border-line lg:grid-cols-4">
                    {stack.map((s, i) => (
                        <div
                            key={s.group}
                            className={`py-6 pr-4 lg:px-6 lg:py-8 ${i % 2 === 1 ? "pl-4 border-l border-line" : ""} ${i >= 2 ? "border-t border-line lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""} lg:first:pl-0`}
                        >
                            <dt className="font-mono text-xs uppercase tracking-[0.15em] text-accent">{s.group}</dt>
                            <dd className="mt-4">
                                <ul className="space-y-1.5 text-white">
                                    {s.items.map((item) => (
                                        <li key={item}>{item}</li>
                                    ))}
                                </ul>
                            </dd>
                        </div>
                    ))}
                </dl>
            </Reveal>

            <Reveal delay={0.15}>
                <p className="mt-8 font-mono text-sm text-muted">
                    B.Tech, Electronics &amp; Communication (Minor in AI), MAIT · 2026
                </p>
            </Reveal>
        </section>
    )
}
