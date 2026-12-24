// All site copy lives here. Update this file, not the components.

import type { DemoName } from "./components/demos"

export const profile = {
    name: "Sanskaar Thukral",
    role: "Forward Deployed Engineer",
    location: "New Delhi, India",
    tagline:
        "I build LLM pipelines, automation and full-stack tools that hold up in production, and that the people using them actually rely on.",
    about: [
        "I like building AI things that don't fall apart in production. As a Forward Deployed Engineer at Durbeen Fintech, I work next to the teams who use what I ship: analysts, relationship managers, the social team.",
        "Most of my work is turning a manual workflow into a system: a 5-stage LLM pipeline that narrates a portfolio, a bot that pulls factsheets from 34 fund houses, a calculation engine that has to show the same figures on client and server.",
    ],
    current: "Durbeen Fintech",
    email: "tsanskaar@gmail.com",
    resume: "/Sanskaar_s_Resume.pdf",
    links: {
        github: "https://github.com/Ghosty032",
        linkedin: "https://www.linkedin.com/in/sanskaar-thukral-128118253/",
        instagram: "https://www.instagram.com/sanskxxr1",
    },
}

export type Pipeline = {
    name: string
    input: { title: string; detail: string }
    stages: { label: string; tool?: string }[]
    output: { title: string; detail: string }
    // What goes wrong when the animation breaks this run. stage counts from 1.
    failure: { stage: number; error: string; fix: string }
}

// Animated in the hero. The layout expects exactly 5 stages each.
export const pipelines: Pipeline[] = [
    {
        name: "Factsheets",
        input: { title: "34 fund house sites", detail: "no usable APIs" },
        stages: [
            { label: "Start monthly run", tool: "n8n" },
            { label: "Probe URLs" },
            { label: "Open the site", tool: "Browserless" },
            { label: "Download factsheets" },
            { label: "Split by fund" },
        ],
        output: { title: "Per-fund PDFs", detail: "across 12 sectors" },
        failure: { stage: 3, error: "Site timed out", fix: "Retried, back online" },
    },
    {
        name: "Portfolio",
        input: { title: "Uploaded portfolio", detail: "statement or PDF" },
        stages: [
            { label: "Parse", tool: "12B vision" },
            { label: "Resolve" },
            { label: "Look-through" },
            { label: "Narrate", tool: "70B text" },
            { label: "Persist", tool: "Postgres" },
        ],
        output: { title: "Narrated report", detail: "streamed live" },
        failure: { stage: 4, error: "Model timed out", fix: "Retried, back online" },
    },
    {
        name: "News",
        input: { title: "3 news sources", detail: "polled every 30 minutes" },
        stages: [
            { label: "Collect headlines", tool: "n8n" },
            { label: "Sort into 6 sectors" },
            { label: "Draft X posts", tool: "Groq" },
            { label: "Build PDF digest" },
            { label: "Send to the team", tool: "Telegram" },
        ],
        output: { title: "Digest delivered", detail: "twice a day" },
        failure: { stage: 5, error: "Message not sent", fix: "Resent, back online" },
    },
]

export type Project = {
    title: string
    summary: string
    metric: { value: string; label: string }
    tech: string[]
    // Animated illustration, from components/demos.tsx
    demo: DemoName
    link: string
}

export const projects: Project[] = [
    {
        title: "VaultFlow.ai",
        demo: "vaultflow",
        summary:
            "AI study companion. Drop in a pile of course material and get back an ordered roadmap: what to learn first, and exactly where each topic is covered, even when documents use different terms for the same idea.",
        metric: { value: "7", label: "input formats" },
        tech: ["Next.js", "FastAPI", "Supabase", "pgvector", "NetworkX", "NVIDIA NIM"],
        link: "https://github.com/Ghosty032/Vaultflow.ai",
    },
    {
        title: "FashAr-V2",
        demo: "fashar",
        summary:
            "AI stylist. Upload a photo of your clothes and get shoppable outfits from a live catalog. Each model call has one scoped job, so it stays on task instead of drifting into generic chat.",
        metric: { value: "<10s", label: "photo to outfit, 30% faster than V1" },
        tech: ["Next.js", "FastAPI", "LangGraph", "Pinecone", "Supabase", "NVIDIA NIM"],
        link: "https://github.com/Ghosty032/FashAr-V2",
    },
    {
        title: "Retinal OCT Classifier",
        demo: "oct",
        summary:
            "Detects retinal diseases (CNV, DME, drusen) from OCT scans. SMOTE and custom loss functions handle class imbalance, to lift F1 on the rarer conditions.",
        metric: { value: "92%", label: "classification accuracy" },
        tech: ["Python", "TensorFlow", "Keras", "Flask"],
        link: "https://github.com/Ghosty032/retinal-oct",
    },
    {
        title: "LinkedIn Content Automation",
        demo: "linkedin",
        summary:
            "Pipeline that scrapes AI/ML news, turns it into LinkedIn-ready posts with an LLM, and schedules publishing through n8n.",
        metric: { value: "Daily", label: "auto-scheduled posts" },
        tech: ["Python", "n8n", "LLM APIs", "BeautifulSoup"],
        link: "https://github.com/Ghosty032/Linkedin-Automation",
    },
]

export type Role = {
    company: string
    title: string
    period: string
    location: string
    current?: boolean
    highlights: string[]
    tech: string[]
}

export const experience: Role[] = [
    {
        company: "Durbeen Fintech",
        title: "Forward Deployed Engineer",
        period: "Mar 2026 — Present",
        location: "New Delhi, India",
        current: true,
        highlights: [
            "Scoped requirements with the business development and analyst teams, then built an n8n RPA pipeline that pulls factsheets from 34 AMC sites without usable APIs and splits them into per-fund PDFs across 12 sectors.",
            "Built and support a news automation pipeline for the relationship managers and social media team: it polls 3 sources every 30 minutes, sorts headlines into 6 sectors, and delivers twice-daily digests and LLM-drafted X posts over Telegram and WhatsApp.",
            "Designed a 5-stage LLM document pipeline: a 12B vision model extracts data from uploaded statements, the results are validated against live market data, and a 70B model narrates the report, streamed over SSE.",
            "Shipped a full-stack financial planning platform with 5 calculators for 10-15 internal users, deployed on Vercel and Railway behind a GitHub Actions CI gate.",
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

// Skills shown with a real example. Names that also appear in `stack` are left
// out of the "also in the toolbox" list.
const durbeen = { label: "Durbeen Fintech", href: "#experience" }

export const skills: { name: string; use: string; where: { label: string; href: string } }[] = [
    {
        name: "n8n",
        use: "Pulls monthly factsheets from 34 fund house websites and splits them into a PDF per fund.",
        where: durbeen,
    },
    {
        name: "NVIDIA NIM",
        use: "Runs one model that reads uploaded portfolio statements and a larger one that writes the report.",
        where: durbeen,
    },
    {
        name: "FastAPI",
        use: "Powers the backend of a financial planning platform with 5 calculators, used by the team in-house.",
        where: durbeen,
    },
    {
        name: "TypeScript",
        use: "Runs those calculations in the browser, tested against the Python version so the figures always match.",
        where: durbeen,
    },
    {
        name: "GitHub Actions",
        use: "Tests every change to the planning platform before it goes live.",
        where: durbeen,
    },
    {
        name: "pgvector",
        use: "Finds the same idea across course files, even when each one calls it something different.",
        where: { label: "VaultFlow.ai", href: "#work" },
    },
    {
        name: "LangGraph",
        use: "Breaks an AI stylist into single-job steps, so it recommends outfits instead of making small talk.",
        where: { label: "FashAr-V2", href: "#work" },
    },
    {
        name: "TensorFlow",
        use: "Trained a model that sorts eye scans by condition with 92% accuracy.",
        where: { label: "Retinal OCT", href: "#work" },
    },
]

export const stack: { group: string; items: string[] }[] = [
    { group: "AI & LLMs", items: ["LangGraph", "RAG", "NVIDIA NIM", "Groq", "pgvector", "Pinecone", "TensorFlow"] },
    { group: "Backend & Data", items: ["Python", "FastAPI", "SQLAlchemy", "PostgreSQL", "Supabase"] },
    { group: "Frontend", items: ["TypeScript", "Next.js", "React", "Tailwind CSS"] },
    { group: "Automation & DevOps", items: ["n8n", "Browserless", "Docker", "GitHub Actions", "Vercel", "Railway"] },
]
