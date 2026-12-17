"use client"

import { motion } from "framer-motion"

import {
    Code2, Braces, AppWindow, Zap, Database, Network,
    FileSearch, Cpu, Workflow, Container, GitBranch,
} from "lucide-react"

// md: 3 columns. Python fills a 2x2 block, so the rest must add up to a
// multiple of 3 cells (6 + 9 here); on mobile (2 columns) the md-only span
// collapses and the cells still pair up evenly. Re-check both when editing.
const techStack = [
    { name: "Python", span: "col-span-2 row-span-2", icon: <Code2 className="w-8 h-8" />, glow: true },
    { name: "TypeScript", span: "col-span-1", icon: <Braces className="w-6 h-6" /> },
    { name: "Next.js", span: "col-span-1", icon: <AppWindow className="w-6 h-6" /> },
    { name: "FastAPI", span: "col-span-1", icon: <Zap className="w-6 h-6" /> },
    { name: "PostgreSQL", span: "col-span-1", icon: <Database className="w-6 h-6" /> },
    { name: "LangGraph", span: "col-span-1", icon: <Network className="w-6 h-6" /> },
    { name: "RAG", span: "col-span-1", icon: <FileSearch className="w-6 h-6" /> },
    { name: "NVIDIA NIM", span: "col-span-1 md:col-span-2", icon: <Cpu className="w-6 h-6" /> },
    { name: "n8n", span: "col-span-1", icon: <Workflow className="w-6 h-6" /> },
    { name: "Docker", span: "col-span-1", icon: <Container className="w-6 h-6" /> },
    { name: "GitHub Actions", span: "col-span-1", icon: <GitBranch className="w-6 h-6" /> },
]

export default function MiniBentoGrid() {
    return (<>
        <div className="flex flex-col items-center justify-center text-white text-4xl md:text-6xl mt-20 md:mt-35 font-clash font-semibold px-4">
            <span className="bg-white/10 backdrop-blur-md border border-white/20 px-6 md:px-8 py-3 md:py-4 rounded-2xl text-center">ABOUT ME</span>
        </div>
        <div className="min-h-screen bg-transparent flex flex-col md:flex-row items-center justify-center md:justify-between px-6 md:px-20 py-12 md:pt-12 gap-12 md:gap-16">
            {/* Left: Text Section */}
            <div className="flex flex-col items-start max-w-2xl text-center md:text-left">
                <div className="text-white text-4xl md:text-6xl font-clash mb-4 md:mb-6 w-full">Hey, I&apos;m Sanskaar</div>
                <div className="text-white text-xl md:text-4xl font-chillax leading-relaxed">
                    I like building AI things that don&apos;t fall apart in production. RAG pipelines, multimodal agents, LLM apps — that&apos;s my zone. These days I&apos;m a Forward Deployed Engineer at Durbeen Fintech, shipping LLM pipelines and automation that finance teams use every day.
                </div>
            </div>

            {/* Right: Tech Stack Section */}
            <div className="w-full max-w-md mt-8 md:mt-0">
                <h2 className="font-clash text-[#E7EAE5] text-2xl md:text-4xl font-bold mb-6 text-center md:text-left">
                    <span className="bg-white/10 backdrop-blur-md border border-white/20 px-4 md:px-6 py-2 md:py-3 rounded-2xl inline-block">Tech Stack</span>
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {techStack.map((tech) => (
                        <motion.div
                            key={tech.name}
                            className={`${tech.span} bg-zinc-900/80 backdrop-blur-sm border border-zinc-800 rounded-xl p-3 flex flex-col items-center justify-center relative overflow-hidden group cursor-pointer min-h-[80px]`}
                            whileHover={{ scale: 1.05 }}
                            transition={{ type: "spring", stiffness: 300, damping: 20 }}
                        >
                            {/* Glow effect for Next.js */}
                            {tech.glow && (
                                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                            )}

                            {/* Icon */}
                            <div className="text-zinc-400 group-hover:text-white transition-colors duration-300 mb-2">
                                {tech.icon}
                            </div>

                            {/* Name */}
                            <span className="font-chillax text-zinc-300 text-xs font-medium text-center group-hover:text-white transition-colors duration-300">
                                {tech.name}
                            </span>
                        </motion.div>


                    ))}
                </div>
            </div>
        </div>
    </>
    )
}
