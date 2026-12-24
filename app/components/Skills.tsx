import { skills, stack } from "../data"
import Reveal from "./Reveal"
import SkillCards from "./SkillCards"

const featured = new Set(skills.map((s) => s.name))
const others = stack
    .map((g) => ({ ...g, items: g.items.filter((item) => !featured.has(item)) }))
    .filter((g) => g.items.length > 0)

// Main skills as a hand of cards, then the rest of the stack as a plain list.
export default function Skills() {
    return (
        <section aria-label="Skills">
            <SkillCards />
            <Reveal className="mx-auto max-w-6xl px-6 pb-24 pt-16 md:pb-32">
                <h3 className="text-lg text-white">Also in the toolbox</h3>
                <dl className="mt-6 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
                    {others.map((g) => (
                        <div key={g.group}>
                            <dt className="text-sm text-muted">{g.group}</dt>
                            <dd className="mt-1.5 leading-relaxed text-soft">{g.items.join(", ")}</dd>
                        </div>
                    ))}
                </dl>
            </Reveal>
        </section>
    )
}
