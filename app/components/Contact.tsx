import { profile } from "../data"
import CurrentYear from "./CurrentYear"
import LastCard from "./LastCard"
import LocalClock from "./LocalClock"
import NowPlaying from "./NowPlaying"

export default function Contact() {
    return (
        <footer id="contact" className="relative mt-12">
            <LastCard />
            <div className="mx-auto flex max-w-6xl flex-col gap-6 border-t border-line px-6 py-8 md:flex-row md:items-center md:justify-between">
                <NowPlaying />
                <div className="flex flex-wrap gap-x-6 gap-y-1 font-mono text-xs text-muted md:ml-auto">
                    <span>New Delhi · <LocalClock /></span>
                    <span>© <CurrentYear built={new Date().getFullYear()} /> {profile.name}</span>
                </div>
            </div>
        </footer>
    )
}
