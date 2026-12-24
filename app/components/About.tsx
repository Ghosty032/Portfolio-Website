import { profile } from "../data"
import Reveal from "./Reveal"
import SectionHeading from "./SectionHeading"

export default function About() {
    return (
        <section id="about" className="mx-auto max-w-6xl px-6 py-24 md:py-32">
            <SectionHeading index="04" label="About" title="Systems over demos." />

            {/* Story: paragraphs side by side */}
            <div className="grid gap-8 md:grid-cols-2 md:gap-16">
                {profile.about.map((para, i) => (
                    <Reveal key={para} delay={i * 0.08}>
                        <p className="text-lg md:text-xl leading-relaxed text-soft">{para}</p>
                    </Reveal>
                ))}
            </div>

            <Reveal delay={0.15}>
                <p className="mt-8 font-mono text-sm text-muted">
                    B.Tech, Electronics &amp; Communication (Minor in AI), MAIT · 2026
                </p>
            </Reveal>
        </section>
    )
}
