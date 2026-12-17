"use client"

import { useEffect, useState } from "react"

const format = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
})

// Rendered empty on the server and filled in after mount, so the server and
// client markup never disagree about the time.
export default function LocalClock() {
    const [time, setTime] = useState("")

    useEffect(() => {
        const tick = () => setTime(format.format(new Date()))
        tick()
        const id = setInterval(tick, 15_000)
        return () => clearInterval(id)
    }, [])

    return (
        <span className="tabular-nums" suppressHydrationWarning>
            {time || "--:-- --"} IST
        </span>
    )
}
