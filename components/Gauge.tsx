"use client";

export default function Gauge({
  value,
  limit,
  average,
  label = "Estimated embodied carbon",
}: {
  value: number;
  limit: number;
  average: number;
  label?: string;
}) {
  const max = limit * 1.3;
  const angle = (n: number) => Math.min(1, Math.max(0, n / max)) * 180;
  const point = (n: number, radius: number) => {
    const a = ((180 - angle(n)) * Math.PI) / 180;
    return { x: 180 + radius * Math.cos(a), y: 170 - radius * Math.sin(a) };
  };
  const status =
    value > limit
      ? "Above benchmark"
      : value > average
        ? "Below limit · above average"
        : "Below regional average";
  const tone = value > limit ? "red" : value > average ? "amber" : "green";
  return (
    <section
      className={`gauge gauge-${tone}`}
      aria-label={`${label}: ${value} kilograms CO2 equivalent per cubic yard. ${status}`}
    >
      <div className="eyebrow">{label}</div>
      <svg
        viewBox="0 0 360 204"
        role="img"
        aria-label={`Carbon gauge. Regional average ${average}; legal limit ${limit}.`}
      >
        <path
          d="M 35 170 A 145 145 0 0 1 325 170"
          fill="none"
          stroke="#e7ebe6"
          strokeWidth="24"
          strokeLinecap="round"
        />
        <path
          d="M 35 170 A 145 145 0 0 1 325 170"
          fill="none"
          stroke="currentColor"
          strokeWidth="24"
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray={`${Math.min(100, Math.max(0, (value / max) * 100))} 100`}
          className="gauge-arc"
        />
        {[
          { n: average, color: "#ad6b16" },
          { n: limit, color: "#b64c3c" },
        ].map(({ n, color }) => {
          const a = point(n, 127),
            b = point(n, 164);
          return (
            <line
              key={n}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={color}
              strokeWidth="3"
            />
          );
        })}
        <g
          style={{
            transform: `rotate(${angle(value)}deg)`,
            transformOrigin: "180px 170px",
          }}
          className="gauge-needle"
        >
          <path d="M 180 164 L 65 170 L 180 176 Z" fill="#243c32" />
        </g>
        <circle cx="180" cy="170" r="9" fill="#243c32" />
        <text x="28" y="200">
          0
        </text>
        <text x="318" y="200" textAnchor="end">
          {Math.round(max)}
        </text>
      </svg>
      <div className="gauge-number">{value.toFixed(1)}</div>
      <div className="muted">kg CO₂e / yd³</div>
      <span className={`status status-${tone}`}>{status}</span>
      <div className="gauge-key">
        <span>
          <i className="dot amber" />
          Regional avg <strong>{average}</strong>
        </span>
        <span>
          <i className="dot red" />
          Legal limit <strong>{limit}</strong>
        </span>
      </div>
      <p className="fine-print">
        Indicative comparison only. Project applicability and an acceptable EPD
        are required for compliance review.
      </p>
    </section>
  );
}
