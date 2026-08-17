interface Props {
  label: string;
  value: number;
  tone: "ai" | "plag";
}

export function ScoreGauge({ label, value, tone }: Props) {
  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, value)) / 100) * circumference;
  const stroke = tone === "ai" ? "var(--ai)" : "var(--plag)";
  const verdict = value >= 70 ? "High risk" : value >= 35 ? "Moderate" : "Low risk";

  return (
    <div className="panel flex flex-col items-center gap-3 p-6">
      <svg width="160" height="160" viewBox="0 0 160 160" role="img" aria-label={`${label} ${value}%`}>
        <circle cx="80" cy="80" r={radius} fill="none" stroke="var(--muted)" strokeWidth="14" />
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke={stroke}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 80 80)"
          style={{ transition: "stroke-dashoffset 900ms ease" }}
        />
        <text
          x="80"
          y="88"
          textAnchor="middle"
          fill="currentColor"
          fontSize="34"
          fontWeight="700"
          fontFamily="Space Grotesk, sans-serif"
        >
          {value}%
        </text>
      </svg>
      <div className="text-center">
        <p className="font-display text-sm font-semibold tracking-wide uppercase">{label}</p>
        <p className="text-muted-foreground text-xs">{verdict}</p>
      </div>
    </div>
  );
}