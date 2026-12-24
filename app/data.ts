// All site copy lives here. Update this file, not the components.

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
    link: string
}

export const projects: Project[] = [
    {
        title: "VaultFlow.ai",
        summary:
            "AI study companion. Ingests PDFs, slides, transcripts, YouTube and web articles (plus Google Drive imports), runs RAG on pgvector to match concepts across documents that use different terms, and orders everything into a prerequisite roadmap with exact page, slide and timestamp pointers.",
        metric: { value: "7", label: "input formats" },
        tech: ["Next.js", "FastAPI", "Supabase", "pgvector", "NetworkX", "NVIDIA NIM"],
        link: "https://github.com/Ghosty032/Vaultflow.ai",
    },
    {
        title: "FashAr-V2",
        summary:
            "AI stylist. Reads clothing details from a photo with Qwen2.5-VL-72B, then runs RAG over a live Pinecone catalog to return shoppable outfits. A state-based LangGraph workflow keeps the model on task instead of drifting into generic chat.",
        metric: { value: "<10s", label: "photo to outfit, 30% faster than V1" },
        tech: ["Next.js", "FastAPI", "LangGraph", "Pinecone", "Supabase", "NVIDIA NIM"],
        link: "https://github.com/Ghosty032/FashAr-V2",
    },
    {
        title: "Retinal OCT Classifier",
        summary:
            "CNN that detects retinal diseases (CNV, DME, DRUSEN) from OCT scans. Class imbalance is handled with SMOTE and custom loss functions to lift minority-class F1, with a clinical dashboard for scan upload and diagnosis.",
        metric: { value: "92%", label: "classification accuracy" },
        tech: ["Python", "TensorFlow", "Keras", "Flask"],
        link: "https://github.com/Ghosty032/retinal-oct",
    },
    {
        title: "LinkedIn Content Automation",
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

export const stack: { group: string; items: string[] }[] = [
    { group: "AI & LLMs", items: ["LangGraph", "RAG", "NVIDIA NIM", "Groq", "pgvector", "Pinecone", "TensorFlow"] },
    { group: "Backend & Data", items: ["Python", "FastAPI", "SQLAlchemy", "PostgreSQL", "Supabase"] },
    { group: "Frontend", items: ["TypeScript", "Next.js", "React", "Tailwind CSS"] },
    { group: "Automation & DevOps", items: ["n8n", "Browserless", "Docker", "GitHub Actions", "Vercel", "Railway"] },
]
