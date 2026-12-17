import Reveal from "./Reveal"

export default function SectionHeading({ index, label, title }: { index: string; label: string; title: string }) {
    return (
        <Reveal className="mb-12 md:mb-16">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
                <span className="text-accent">{index}</span> / {label}
            </p>
            <h2 className="mt-4 font-display text-4xl md:text-6xl font-semibold tracking-tight text-white max-w-3xl">
                {title}
            </h2>
        </Reveal>
    )
}
