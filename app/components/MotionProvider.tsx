"use client"

import { LazyMotion, MotionConfig } from "framer-motion"

const features = () => import("./motionFeatures").then((file) => file.default)

// Loads only the parts of framer-motion this site uses, after the page has shown.
// `strict` makes the full-size `motion.div` an error: use `m.div` from
// "framer-motion/m". Also honours the OS "reduce motion" setting everywhere.
export default function MotionProvider({ children }: { children: React.ReactNode }) {
    return (
        <LazyMotion features={features} strict>
            <MotionConfig reducedMotion="user">{children}</MotionConfig>
        </LazyMotion>
    )
}
