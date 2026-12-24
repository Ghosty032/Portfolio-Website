import { suits } from "../data"

const PATHS: Record<keyof typeof suits, string> = {
    ai: "M50 92C20 67 5 49 5 30 5 15 16 7 28 7c10 0 18 6 22 15C54 13 62 7 72 7c12 0 23 8 23 23 0 19-15 37-45 62Z",
    automation: "M50 3c8 17 20 34 36 47-16 13-28 30-36 47-8-17-20-34-36-47C30 37 42 20 50 3Z",
    backend:
        "M50 4c8 18 44 34 44 57 0 13-10 21-21 21-8 0-15-4-19-10 1 10 5 19 13 24H33c8-5 12-14 13-24-4 6-11 10-19 10C16 82 6 74 6 61 6 38 42 22 50 4Z",
    languages:
        "M28 26a22 22 0 1 0 44 0a22 22 0 1 0-44 0ZM4 58a22 22 0 1 0 44 0a22 22 0 1 0-44 0ZM52 58a22 22 0 1 0 44 0a22 22 0 1 0-44 0ZM42 40C46 78 42 90 33 96H67C58 90 54 78 58 40Z",
}

export default function Suit({ suit, className, style }: { suit: keyof typeof suits; className?: string; style?: React.CSSProperties }) {
    return (
        <svg viewBox="0 0 100 100" fill={suits[suit].color} aria-hidden="true" className={className} style={style}>
            <path d={PATHS[suit]} />
        </svg>
    )
}
