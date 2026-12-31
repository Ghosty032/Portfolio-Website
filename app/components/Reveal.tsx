"use client"

import * as m from "framer-motion/m"

// Fades its children up into place the first time they scroll into view.
export default function Reveal({
    children,
    delay = 0,
    className,
}: {
    children: React.ReactNode
    delay?: number
    className?: string
}) {
    return (
        <m.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
            className={className}
        >
            {children}
        </m.div>
    )
}
