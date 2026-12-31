import ChipStacks from "./ChipStacks"
import Reveal from "./Reveal"
import SkillCards from "./SkillCards"

// Main skills as a hand of cards, then the other tools as stacks of chips.
export default function Skills() {
    return (
        <section aria-label="Skills">
            <SkillCards />
            <div className="mx-auto max-w-6xl px-6 pb-24 pt-20 md:pb-32 md:pt-28">
                <Reveal>
                    <h3 className="font-display text-4xl font-semibold tracking-tight text-white md:text-6xl">The rest of the stack.</h3>
                </Reveal>
                <ChipStacks />
            </div>
        </section>
    )
}
