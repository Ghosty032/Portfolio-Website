import { profile } from "../data"
import { MenuColumn, MenuStatus, type MenuItem } from "./MenuParts"

// The menu over the hero on wider screens: plain columns, no bar. It scrolls
// away with the page and the menu button takes over.
export default function HeroMenu({ columns, hidden }: { columns: MenuItem[][]; hidden: boolean }) {
    const [first, second] = columns
    return (
        <div
            className={`absolute inset-x-0 top-0 z-40 hidden transition-opacity duration-300 focus-within:opacity-100 md:block ${hidden ? "opacity-0" : ""}`}
        >
            <div className="mx-auto grid max-w-6xl grid-cols-[1.3fr_1fr_1fr_1.5fr] gap-x-6 px-6 pt-7 text-[13px] font-semibold text-white">
                <a href="#top" className="justify-self-start font-display text-xl leading-7 tracking-tight">
                    Sanskaar<span className="text-accent">.</span>
                </a>
                <nav aria-label="Main" className="col-span-2 grid grid-cols-2 gap-x-6">
                    <MenuColumn items={first} />
                    <MenuColumn items={[...second, { href: profile.resume, label: "Resume" }]} />
                </nav>
                <MenuStatus />
            </div>
        </div>
    )
}
