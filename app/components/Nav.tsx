import { profile } from "../data"
import MobileMenu from "./MobileMenu"

const links = [
    { href: "#work", label: "Work" },
    { href: "#experience", label: "Experience" },
    { href: "#skills", label: "Skills" },
    { href: "#about", label: "About" },
    { href: "#contact", label: "Contact" },
]

export default function Nav() {
    return (
        <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-ink/70 backdrop-blur-md">
            <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
                <a href="#top" className="font-display text-lg font-semibold tracking-tight text-white">
                    Sanskaar<span className="text-accent">.</span>
                </a>
                <div className="flex items-center gap-1 sm:gap-2">
                    {links.map((l) => (
                        <a
                            key={l.href}
                            href={l.href}
                            className="hidden sm:inline-block rounded-md px-3 py-2 text-sm text-muted transition-colors hover:text-white"
                        >
                            {l.label}
                        </a>
                    ))}
                    <a
                        href={profile.resume}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-2 rounded-full border border-line bg-white/[0.04] px-4 py-1.5 text-sm text-white transition-colors hover:border-accent/50 hover:bg-accent/10"
                    >
                        Resume
                    </a>
                    <MobileMenu links={links} />
                </div>
            </nav>
        </header>
    )
}
