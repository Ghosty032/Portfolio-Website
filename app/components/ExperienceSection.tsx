"use client"

import { motion } from "framer-motion"

type Role = {
    company: string
    title: string
    period: string
    location: string
    current?: boolean
    highlights: string[]
    tech: string[]
}

const experience: Role[] = [
    {
        company: "Durbeen Fintech",
        title: "Forward Deployed Engineer",
        period: "Mar 2026 — Present",
        location: "New Delhi, India",
        current: true,
        highlights: [
            "Shipped a full-stack financial planning platform with 5 calculators, deployed on Vercel and Railway behind a GitHub Actions CI gate.",
            "Designed a 5-stage LLM pipeline that turns an uploaded portfolio into a narrated report, orchestrating two NVIDIA NIM models (70B text, 12B vision) streamed over SSE.",
            "Built an n8n RPA pipeline that pulls monthly factsheets from 34 AMC sites with headless Chromium and splits them into per-fund PDFs across 12 sectors.",
            "Built a news automation stack that sorts headlines into 6 sectors and delivers twice-daily digests and LLM-drafted posts over Telegram and WhatsApp.",
            "Ported the Python calculation engine to client-side TypeScript, validated against shared test vectors, so client and server figures never drift.",
        ],
        tech: ["Next.js", "FastAPI", "PostgreSQL", "NVIDIA NIM", "n8n", "Docker", "GitHub Actions"],
    },
    {
        company: "NexEdge Pvt Ltd",
        title: "Data Analyst Intern",
        period: "Jul 2025 — Aug 2025",
        location: "New Delhi, India",
        highlights: [
            "Evaluated Mutual Funds, AIFs and PMS products to support client advisory recommendations.",
            "Built a Python scraping pipeline for real-time financial data, replacing a manual collection process.",
        ],
        tech: ["Python", "Web Scraping", "Pandas"],
    },
]

export default function ExperienceSection() {
    return (
        <section className="relative bg-transparent py-24 md:py-32 px-6 md:px-8">
            <h2 className="font-clash text-white text-4xl md:text-6xl font-bold text-center mb-16 md:mb-24 tracking-tight">
                <span className="bg-white/10 backdrop-blur-md border border-white/20 px-6 md:px-8 py-3 md:py-4 rounded-2xl inline-block">
                    EXPERIENCE
                </span>
            </h2>

            <ol className="relative max-w-4xl mx-auto border-l border-white/10 md:border-l-0">
                {experience.map((role) => (
                    <motion.li
                        key={role.company}
                        initial={{ opacity: 0, y: 40 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-80px" }}
                        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                        className="group/item relative grid grid-cols-1 md:grid-cols-[200px_1fr] md:gap-x-10 pl-8 md:pl-0"
                    >
                        {/* Desktop: date column with the timeline rail on its right edge */}
                        <div className="hidden md:flex flex-col items-end text-right pt-8 pr-10 pb-14 group-last/item:pb-0 border-r border-white/10 relative">
                            <span className="font-chillax text-white/80 text-sm tracking-wide whitespace-nowrap">{role.period}</span>
                            <span className="font-chillax text-white/40 text-xs mt-1">{role.location}</span>
                            <TimelineDot current={role.current} className="-right-[7px] top-9" />
                        </div>

                        {/* Mobile: dot on the left rail */}
                        <TimelineDot current={role.current} className="md:hidden -left-[7px] top-8" />

                        <div className="min-w-0 pb-14 group-last/item:pb-0">
                        <div className="group relative border border-white/10 rounded-2xl p-6 md:p-8 bg-white/[0.03] backdrop-blur-sm hover:border-[#2bdace]/40 hover:bg-white/[0.06] transition-all duration-500">
                            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 mb-1">
                                <h3 className="font-clash text-white text-2xl md:text-3xl font-bold">{role.company}</h3>
                                {role.current && (
                                    <span className="font-chillax text-[10px] uppercase tracking-widest text-[#2bdace] border border-[#2bdace]/40 rounded-full px-2.5 py-0.5">
                                        Current
                                    </span>
                                )}
                            </div>
                            <p className="font-chillax text-[#2bdace] text-base md:text-lg mb-1">{role.title}</p>
                            <p className="md:hidden font-chillax text-white/40 text-xs mb-4">
                                {role.period} · {role.location}
                            </p>

                            <ul className="mt-4 md:mt-5 space-y-3 mb-6">
                                {role.highlights.map((h) => (
                                    <li key={h} className="flex gap-3 font-chillax text-white/60 text-sm md:text-base leading-relaxed">
                                        <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-[#2bdace]/70" />
                                        <span>{h}</span>
                                    </li>
                                ))}
                            </ul>

                            <div className="flex flex-wrap gap-2">
                                {role.tech.map((t) => (
                                    <span
                                        key={t}
                                        className="font-chillax text-xs text-[#2bdace] border border-[#2bdace]/30 rounded-full px-3 py-1 uppercase tracking-wider"
                                    >
                                        {t}
                                    </span>
                                ))}
                            </div>
                        </div>
                        </div>
                    </motion.li>
                ))}
            </ol>
        </section>
    )
}

function TimelineDot({ current, className = "" }: { current?: boolean; className?: string }) {
    return (
        <span className={`absolute flex h-3.5 w-3.5 ${className}`} aria-hidden="true">
            {current && (
                <span className="absolute inline-flex h-full w-full rounded-full bg-[#2bdace] opacity-60 animate-ping motion-reduce:animate-none" />
            )}
            <span
                className={`relative inline-flex h-3.5 w-3.5 rounded-full border-2 ${current ? "bg-[#2bdace] border-[#2bdace]" : "bg-black border-white/40"}`}
            />
        </span>
    )
}
