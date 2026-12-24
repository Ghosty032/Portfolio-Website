import AboutTerminal from "./AboutTerminal"
import Reveal from "./Reveal"

export default function About() {
    return (
        <section id="about" className="overflow-x-clip px-4 py-24 sm:px-6 md:py-32">
            <Reveal className="mx-auto max-w-[calc(72rem-3rem)]">
                <p className="mb-6 px-2 font-mono text-xs uppercase tracking-[0.2em] text-muted sm:px-0">
                    <span className="text-accent">04</span> / About
                </p>
                <AboutTerminal />
            </Reveal>
        </section>
    )
}
