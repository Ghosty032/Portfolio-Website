// The pipeline robot, dressed up as the Joker
export default function JokerBot({ excited, className }: { excited: boolean; className?: string }) {
    return (
        <svg viewBox="0 0 120 112" aria-hidden="true" className={`overflow-visible ${className}`} strokeLinecap="round" strokeLinejoin="round">
            <g className={excited ? "animate-hop" : ""}>
                <g stroke="#1c1c20" strokeWidth="3.5">
                    {/* Hat: orange on the left, teal on the right, ink point in the middle */}
                    <path d="M34 50C32 32 24 24 10 30c4-18 28-24 42-6l8 26Z" fill="#e4502f" />
                    <path d="M86 50c2-18 10-26 24-20-4-18-28-24-42-6l-8 26Z" fill="#12a196" />
                    <path d="M44 50C46 32 52 20 60 6c8 14 14 26 16 44Z" fill="#1c1c20" />
                    <circle cx="10" cy="32" r="5" fill="#f5b63f" />
                    <circle cx="110" cy="32" r="5" fill="#f5b63f" />
                    <circle cx="60" cy="6" r="5" fill="#f5b63f" />
                    {/* Resting arm */}
                    <path d="M42 88l-12 6" fill="none" />
                    {/* Waving arm */}
                    <g className="animate-wave" style={{ transformOrigin: "78px 88px" }}>
                        <path d="M78 90l24-14" fill="none" />
                        <circle cx="105" cy="74" r="4.5" fill="#f6f1e7" />
                    </g>
                    {/* Body and wheels */}
                    <path d="M42 80v18h36V80" fill="#f6f1e7" />
                    <circle cx="49" cy="104" r="5" fill="#f6f1e7" />
                    <circle cx="71" cy="104" r="5" fill="#f6f1e7" />
                    {/* Head */}
                    <rect x="30" y="46" width="60" height="36" rx="11" fill="#f6f1e7" />
                    <path d="M42 63q4.500-6 9 0M69 63q4.500-6 9 0" fill="none" />
                    <path d={excited ? "M52 70q8 9 16 0Z" : "M53 71q7 5 14 0"} fill={excited ? "#1c1c20" : "none"} />
                </g>
                <circle cx="39" cy="70" r="3" fill="#e4502f" opacity="0.5" />
                <circle cx="81" cy="70" r="3" fill="#e4502f" opacity="0.5" />
            </g>
        </svg>
    )
}
