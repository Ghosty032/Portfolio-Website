"use client"

import { useSyncExternalStore } from "react"

const subscribe = () => () => {}

// The page is built once and served for months, so a year worked out on the
// server goes stale in January. This starts from the build year, which keeps
// the server and client markup the same, then shows the visitor's.
export default function CurrentYear({ built }: { built: number }) {
    return useSyncExternalStore(subscribe, () => new Date().getFullYear(), () => built)
}
