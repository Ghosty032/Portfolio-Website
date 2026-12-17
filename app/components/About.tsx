import { profile, stack } from "../data"
import Reveal from "./Reveal"
import SectionHeading from "./SectionHeading"

export default function About() {
    return (
        <section id="about" className="mx-auto max-w-6xl px-6 py-24 md:py-32">
            <SectionHeading index="03" label="About" title="Systems over demos." />

            <div className="grid gap-16 md:grid-cols-[1.2fr_1fr] md:gap-20">
                <Reveal className="space-y-6 text-lg md:text-xl leading-relaxed text-soft">
                    {profile.about.map((para) => (
                        <p key={para}>{para}</p>
                    ))}
                    <p className="font-mono text-sm text-muted">
                        B.Tech, Electronics &amp; Communication (Minor in AI), MAIT · 2026
                    </p>
                </Reveal>

                <Reveal delay={0.1}>
                    <dl className="divide-y divide-line border-y border-line">
                        {stack.map((s) => (
                            <div key={s.group} className="py-5">
                                <dt className="font-mono text-xs uppercase tracking-[0.15em] text-muted">{s.group}</dt>
                                <dd className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-white">
                                    {s.items.map((item) => (
                                        <span key={item}>{item}</span>
                                    ))}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </Reveal>
            </div>
        </section>
    )
}
