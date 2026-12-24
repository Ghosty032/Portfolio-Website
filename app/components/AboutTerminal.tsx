"use client"

import { useEffect, useRef, useState } from "react"
import { aboutChat, type AboutPart } from "../data"
import { useReduced } from "./useReduced"

const partText = (part: AboutPart) => (typeof part === "string" ? part : part.text)
const answers = aboutChat.map(({ answer }) => answer.map(partText).join(""))
const TOTAL = answers.join("").length

type Progress = {
    // Which exchange, and how many characters of its question and answer are out
    chat: number
    asked: number
    answered: number
    // The word about to be replaced, while it's on screen
    wrong: string | null
    fixed: boolean
    tokens: number
    sinceStall: number
    status: "asking" | "thinking" | "streaming" | "done"
}

const START: Progress = {
    chat: 0,
    asked: 0,
    answered: 0,
    wrong: null,
    fixed: false,
    tokens: 0,
    sinceStall: 0,
    status: "asking",
}
const DONE: Progress = { ...START, chat: aboutChat.length, status: "done" }

const between = (min: number, max: number) => min + Math.random() * (max - min)

// The next moment of the stream, and how long to wait after it
function advance(p: Progress): [Progress, number] {
    const { ask, answer } = aboutChat[p.chat]
    const text = answers[p.chat]

    // Questions are typed by a person: one key at a time
    if (p.asked < ask.length) {
        const asked = p.asked + 1
        return asked < ask.length
            ? [{ ...p, asked, status: "asking" }, between(30, 80)]
            : [{ ...p, asked, status: "thinking" }, between(700, 1300)]
    }

    if (p.answered >= text.length) {
        const chat = p.chat + 1
        if (chat === aboutChat.length) return [{ ...DONE, tokens: p.tokens }, 0]
        return [{ ...START, chat, tokens: p.tokens }, between(150, 350)]
    }

    // Answers come in tokens: uneven chunks, uneven gaps, and now and then a stall
    let end = text.length
    let at = 0
    for (const part of answer) {
        if (typeof part !== "string" && part.first && !p.fixed) {
            if (p.answered === at) {
                if (p.wrong === null) return [{ ...p, wrong: part.first, tokens: p.tokens + 1, status: "streaming" }, 900]
                const wrong = p.wrong.slice(0, -1)
                return wrong ? [{ ...p, wrong }, 70] : [{ ...p, wrong: null, fixed: true }, 260]
            }
            if (p.answered < at) end = at
        }
        at += partText(part).length
    }

    const token = text.slice(p.answered, end).match(/^\s*\S{1,6}\s*$|^\s*\S{1,6}/)?.[0] ?? text.slice(p.answered, end)
    const answered = p.answered + token.length
    const next = { ...p, answered, tokens: p.tokens + 1 }
    if (answered >= text.length) return [{ ...next, status: "streaming" }, between(900, 1300)]
    if (p.sinceStall > 7 && Math.random() < 0.14) {
        return [{ ...next, sinceStall: 0, status: "thinking" }, between(400, 1200)]
    }
    return [{ ...next, sinceStall: p.sinceStall + 1, status: "streaming" }, between(25, 95)]
}

// Takes no space, so the text around it never moves
function Caret({ busy }: { busy: boolean }) {
    return (
        <span className="relative" data-caret aria-hidden="true">
            <span
                className={`absolute left-[0.08em] top-[0.05em] h-[1.1em] w-[0.5em] bg-accent ${busy ? "" : "animate-caret"}`}
            />
        </span>
    )
}

// Lays the whole answer out from the start and hides the part that hasn't
// arrived, so nothing on the page moves while it streams.
function Answer({ parts, shown, wrong, caret }: { parts: AboutPart[]; shown: number; wrong: string | null; caret: React.ReactNode }) {
    const starts = parts.map((_, i) => parts.slice(0, i).reduce((sum, part) => sum + partText(part).length, 0))

    return parts.map((part, i) => {
        const text = partText(part)
        const out = Math.min(Math.max(shown - starts[i], 0), text.length)
        const here = shown >= starts[i] && (shown < starts[i] + text.length || i === parts.length - 1)
        const body = (
            <>
                {text.slice(0, out)}
                {here && wrong === null && caret}
                {out < text.length && <span className="opacity-0">{text.slice(out)}</span>}
            </>
        )
        if (typeof part === "string") return <span key={i}>{body}</span>
        if (part.href) {
            const ready = out === text.length
            return (
                <a
                    key={i}
                    href={part.href}
                    tabIndex={ready ? undefined : -1}
                    className={`text-white underline decoration-accent underline-offset-4 transition-colors hover:text-accent ${ready ? "" : "pointer-events-none decoration-transparent"}`}
                >
                    {body}
                </a>
            )
        }
        return (
            <span key={i} className={part.first ? "whitespace-nowrap text-accent" : "text-white"}>
                {/* No width of its own, so it sits over the hidden word on the same baseline */}
                {here && wrong !== null && (
                    <span className="inline-block w-0 text-white" aria-hidden="true" data-wrong>
                        {wrong}
                        {caret}
                    </span>
                )}
                {body}
            </span>
        )
    })
}

// A terminal that answers questions about me for as long as it's on screen.
// Scroll away and it waits.
export default function AboutTerminal() {
    const boxRef = useRef<HTMLDivElement>(null)
    const progressRef = useRef(START)
    const [progress, setProgress] = useState(START)
    const [waiting, setWaiting] = useState(false)
    const reduced = useReduced()

    const now = reduced ? DONE : progress
    const done = now.status === "done"

    const jump = (to: Progress) => {
        progressRef.current = to
        setProgress(to)
        setWaiting(false)
    }

    useEffect(() => {
        const box = boxRef.current
        if (!box || reduced || done) return
        let timer: ReturnType<typeof setTimeout> | undefined

        const step = () => {
            // On small screens the text can outgrow the view: let the reader catch up
            const caret = box.querySelector("[data-caret]")
            const below = !!caret && caret.getBoundingClientRect().bottom > window.innerHeight - 12
            setWaiting(below)
            if (below) {
                timer = setTimeout(step, 200)
                return
            }
            const [next, wait] = advance(progressRef.current)
            progressRef.current = next
            setProgress(next)
            if (next.status !== "done") timer = setTimeout(step, wait)
        }

        const observer = new IntersectionObserver(
            (entries) => {
                clearTimeout(timer)
                if (entries[entries.length - 1].isIntersecting) timer = setTimeout(step, 400)
            },
            { rootMargin: "-15% 0px" }
        )
        observer.observe(box)
        return () => {
            observer.disconnect()
            clearTimeout(timer)
        }
    }, [reduced, done])

    const before = answers.slice(0, now.chat).join("").length
    const share = done ? 1 : (before + now.answered) / TOTAL
    const label = done
        ? "done"
        : waiting
          ? "scroll to continue"
          : { asking: "listening", thinking: "thinking", streaming: "streaming", done: "done" }[now.status]

    return (
        <div ref={boxRef} className="relative">
            {/* Warms up as the answers come in */}
            <div
                aria-hidden="true"
                style={{ opacity: 0.25 + share * 0.75 }}
                className="absolute -inset-y-24 left-1/2 w-screen -translate-x-1/2 bg-[radial-gradient(ellipse_45%_45%_at_8%_75%,rgb(224_24_42/0.55),transparent),radial-gradient(ellipse_45%_45%_at_92%_25%,rgb(33_82_242/0.55),transparent)] [mask-image:linear-gradient(transparent,black_20%,black_80%,transparent)] transition-opacity duration-1000"
            />

            <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-ink/90 font-mono">
                <div className="flex h-12 items-center justify-between gap-4 border-b border-line px-5 text-xs text-muted md:px-8">
                    <span className="truncate">
                        <span className="hidden sm:inline">sanskaar@portfolio:</span>~/about
                    </span>
                    <span className="flex shrink-0 items-center gap-4">
                        <span className="flex items-center gap-2" aria-hidden="true">
                            <span
                                className={`h-1.5 w-1.5 rounded-full ${done ? "bg-ok" : now.status === "streaming" && !waiting ? "bg-accent" : "bg-muted"}`}
                            />
                            {label}
                            {now.tokens > 0 && (
                                <span className="hidden tabular-nums sm:inline">· {now.tokens} tokens</span>
                            )}
                        </span>
                        {!reduced && (
                            <button
                                type="button"
                                onClick={() => jump(done ? START : { ...DONE, tokens: now.tokens })}
                                className="-mr-2 cursor-pointer px-2 py-2 text-soft transition-colors hover:text-white"
                            >
                                {done ? "Run again" : "Skip"}
                            </button>
                        )}
                    </span>
                </div>

                <div className="space-y-7 px-5 py-8 md:px-8 md:py-10">
                    {aboutChat.map(({ ask, answer }, i) => {
                        const past = i < now.chat
                        const current = i === now.chat
                        const asked = past ? ask.length : current ? now.asked : 0
                        const answering = current && asked === ask.length
                        const shown = past ? answers[i].length : current ? now.answered : -1
                        const caret = <Caret busy={now.status === "streaming" && !waiting} />
                        const Tag = i === 0 ? "h2" : "p"

                        return (
                            <div key={ask}>
                                <p className="text-sm text-muted">
                                    <span className={`text-accent ${past || current ? "" : "opacity-0"}`}>&gt; </span>
                                    {ask.slice(0, asked)}
                                    {current && !answering && caret}
                                    {asked < ask.length && <span className="opacity-0">{ask.slice(asked)}</span>}
                                </p>
                                <Tag
                                    className={
                                        i === 0
                                            ? "mb-10 mt-4 text-balance font-display text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl"
                                            : "mt-2 max-w-4xl leading-relaxed text-soft md:text-lg md:leading-relaxed"
                                    }
                                >
                                    <Answer
                                        parts={answer}
                                        shown={shown}
                                        wrong={current ? now.wrong : null}
                                        caret={answering || (done && i === aboutChat.length - 1) ? caret : null}
                                    />
                                </Tag>
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}
