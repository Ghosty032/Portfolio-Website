import { Check, LoaderCircle, X } from "lucide-react"

// Building blocks for the hero pipeline.

export const DOTS =
    "bg-[radial-gradient(circle,currentColor_1.5px,transparent_2px)] bg-[length:10px_4px] bg-repeat-x bg-left"

export type NodeState = "waiting" | "active" | "ok" | "broken"

const nodeColors: Record<NodeState, string> = {
    waiting: "border-white/20 text-muted",
    active: "border-ok/50 text-ok",
    ok: "border-ok bg-ok text-ink",
    broken: "border-danger bg-danger text-ink",
}

export function StepNode({ state }: { state: NodeState }) {
    return (
        <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${nodeColors[state]}`}
        >
            {state === "broken" && <X className="h-4 w-4" strokeWidth={3} />}
            {state === "ok" && <Check className="h-4 w-4" strokeWidth={3} />}
            {state === "active" && <LoaderCircle className="h-4 w-4 motion-safe:animate-spin" />}
            {state === "waiting" && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
        </span>
    )
}
