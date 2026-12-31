// All site copy lives here. Update this file, not the components.

import type { DemoName } from "./components/demos"

export const profile = {
    name: "Sanskaar Thukral",
    role: "Forward Deployed Engineer",
    location: "New Delhi, India",
    tagline:
        "I build LLM pipelines, automation and full-stack tools that hold up in production, and that the people using them actually rely on.",
    current: "Durbeen Fintech",
    email: "tsanskaar@gmail.com",
    resume: "/Sanskaar_s_Resume.pdf",
    links: {
        github: "https://github.com/Ghosty032",
        linkedin: "https://www.linkedin.com/in/sanskaar-thukral-128118253/",
        instagram: "https://www.instagram.com/sanskxxr1",
        spotify: "https://open.spotify.com/user/31qkqkos5gd5ludcxqaaomimhad4",
    },
}

// The About section streams these in order, like an AI model answering.
// `first` is written, then deleted and replaced by `text`. Keep it the shorter of the two.
export type AboutPart = string | { text: string; first?: string; href?: string }

export const aboutChat: { ask: string; answer: AboutPart[] }[] = [
    {
        ask: "who is sanskaar?",
        answer: ["I build AI ", { text: "systems", first: "demos" }, " that don't fall apart in production."],
    },
    {
        ask: "what does a forward deployed engineer do?",
        answer: [
            "I work next to the people who use what I ship: ",
            { text: "analysts, relationship managers, the social team" },
            ". I find the part of their day that's still done by hand and turn it into a system.",
        ],
    },
    {
        ask: "give me an example",
        answer: [
            "A bot that pulls factsheets from ",
            { text: "34 fund houses" },
            ", so nobody has to open 34 websites. And a ",
            { text: "5-stage pipeline" },
            " that reads a portfolio and writes the report.",
        ],
    },
    {
        ask: "and outside the day job?",
        answer: [
            "More building. ",
            { text: "A study companion, an AI stylist and a model that reads eye scans", href: "#work" },
            ".",
        ],
    },
    {
        ask: "what did you study?",
        answer: ["B.Tech in Electronics & Communication with a ", { text: "minor in AI" }, ", MAIT, 2026."],
    },
    {
        ask: "wait, is this a real AI?",
        answer: [
            "No, it's a script. The stutters are on purpose. ",
            { text: "The real me is one card away", href: "#contact" },
            ".",
        ],
    },
]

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
        input: { title: "3 news sources", detail: "every 30 minutes" },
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

// Skill cards. The number on each card is how many examples it has (1 to 4; 1 is an ace).
export const suits = {
    ai: { label: "AI", color: "#c8102e" },
    automation: { label: "Automation", color: "#c8102e" },
    backend: { label: "Backend", color: "#1c1c20" },
    languages: { label: "Languages", color: "#1c1c20" },
}

const places = {
    durbeen: { label: "Durbeen Fintech", href: "#experience" },
    nexedge: { label: "NexEdge", href: "#experience" },
    vaultflow: { label: "VaultFlow.ai", href: "#work" },
    fashar: { label: "FashAr-V2", href: "#work" },
    oct: { label: "Retinal OCT", href: "#work" },
    linkedin: { label: "LinkedIn Automation", href: "#work" },
    site: { label: "Source code", href: "https://github.com/Ghosty032/Portfolio-Website" },
}

export type Skill = {
    name: string
    suit: keyof typeof suits
    examples: { title: string; text: string; where: { label: string; href: string } }[]
}

export const skills: Skill[] = [
    {
        name: "n8n",
        suit: "automation",
        examples: [
            {
                title: "Factsheet bot",
                text: "Pulls monthly factsheets from 34 fund house websites and splits them into a PDF per fund.",
                where: places.durbeen,
            },
            {
                title: "News digests",
                text: "Checks 3 sources every 30 minutes and sends the team a digest twice a day.",
                where: places.durbeen,
            },
            {
                title: "LinkedIn posts",
                text: "Schedules AI news posts, from headline to published.",
                where: places.linkedin,
            },
        ],
    },
    {
        name: "Python",
        suit: "languages",
        examples: [
            {
                title: "Calculation engine",
                text: "The source of truth for every figure in a financial planning platform.",
                where: places.durbeen,
            },
            {
                title: "Data scraper",
                text: "Collects live financial data that used to be gathered by hand.",
                where: places.nexedge,
            },
            {
                title: "Eye scan model",
                text: "Sorts retinal scans by condition with 92% accuracy.",
                where: places.oct,
            },
            {
                title: "News scraper",
                text: "Finds the AI stories that become LinkedIn posts.",
                where: places.linkedin,
            },
        ],
    },
    {
        name: "NVIDIA NIM",
        suit: "ai",
        examples: [
            {
                title: "Portfolio reports",
                text: "One model reads uploaded statements, and a larger one writes the report.",
                where: places.durbeen,
            },
            {
                title: "Diagram reader",
                text: "Turns diagrams and image-only slides into searchable topics.",
                where: places.vaultflow,
            },
            {
                title: "Clothing reader",
                text: "Picks out the clothes in an uploaded photo.",
                where: places.fashar,
            },
        ],
    },
    {
        name: "RAG",
        suit: "ai",
        examples: [
            {
                title: "Study roadmap",
                text: "Finds the same idea across course files, even under different names.",
                where: places.vaultflow,
            },
            {
                title: "Outfit search",
                text: "Finds matching clothes in a live catalog.",
                where: places.fashar,
            },
        ],
    },
    {
        name: "FastAPI",
        suit: "backend",
        examples: [
            {
                title: "Planning platform",
                text: "The backend for 5 financial calculators, used in-house.",
                where: places.durbeen,
            },
            {
                title: "VaultFlow",
                text: "Takes in course files and serves the finished roadmap.",
                where: places.vaultflow,
            },
            {
                title: "FashAr",
                text: "Connects the photo, the models and the catalog.",
                where: places.fashar,
            },
        ],
    },
    {
        name: "TypeScript",
        suit: "languages",
        examples: [
            {
                title: "Browser calculations",
                text: "The Python engine, rebuilt for the browser and tested so the figures always match.",
                where: places.durbeen,
            },
            {
                title: "This website",
                text: "Everything you're looking at, including the robot.",
                where: places.site,
            },
        ],
    },
    {
        name: "Docker",
        suit: "backend",
        examples: [
            {
                title: "Factsheet bot",
                text: "Runs its 4 services together as one stack.",
                where: places.durbeen,
            },
            {
                title: "News digests",
                text: "Packages the whole news pipeline.",
                where: places.durbeen,
            },
        ],
    },
    {
        name: "LangGraph",
        suit: "ai",
        examples: [
            {
                title: "AI stylist",
                text: "Breaks the job into single steps, so it recommends outfits instead of making small talk.",
                where: places.fashar,
            },
        ],
    },
]

// Everything else, as stacks of poker chips. The first item is the top chip.
export const toolbox: { group: string; color: "red" | "blue" | "paper" | "black"; items: { name: string; use: string }[] }[] = [
    {
        group: "AI & LLMs",
        color: "red",
        items: [
            { name: "Groq", use: "Drafts the X posts in the news pipeline." },
            { name: "pgvector", use: "Matches the same idea across course files in VaultFlow." },
            { name: "Pinecone", use: "Finds matching clothes in FashAr's catalog." },
            { name: "TensorFlow", use: "Powers the model that reads eye scans." },
        ],
    },
    {
        group: "Backend & Data",
        color: "blue",
        items: [
            { name: "PostgreSQL", use: "Stores the finished portfolio reports." },
            { name: "Supabase", use: "Sits behind VaultFlow and FashAr." },
            { name: "SQLAlchemy", use: "Connects the planning platform to its database." },
        ],
    },
    {
        group: "Frontend",
        color: "paper",
        items: [
            { name: "Next.js", use: "Runs this site, VaultFlow and FashAr." },
            { name: "React", use: "Every part of this page, down to the chip you just picked." },
            { name: "Tailwind CSS", use: "Styles everything you see here." },
        ],
    },
    {
        group: "Automation & DevOps",
        color: "black",
        items: [
            { name: "GitHub Actions", use: "Tests the planning platform before it ships." },
            { name: "Browserless", use: "Opens fund house websites for the factsheet bot." },
            { name: "Vercel", use: "Hosts this site and the planning platform." },
            { name: "Railway", use: "Hosts the planning platform, alongside Vercel." },
        ],
    },
]
