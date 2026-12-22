// A glowing price line that only goes up, drawn behind the bear
const LINE = "M0 270 L70 250 L120 262 L190 220 L240 236 L310 190 L360 205 L430 150 L480 172 L550 128 L610 140 L680 92 L730 110 L800 62 L860 78 L930 30 L1000 12";

export function Chart({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 1000 300" preserveAspectRatio="none" className={`pointer-events-none ${className}`}>
      <defs>
        <linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ccff00" stopOpacity="0.28" />
          <stop offset="1" stopColor="#00c805" stopOpacity="0" />
        </linearGradient>
        <filter id="chart-glow" x="-10%" y="-50%" width="120%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <path d={`${LINE} L1000 300 L0 300 Z`} fill="url(#chart-fill)" />
      <path d={LINE} fill="none" stroke="#ccff00" strokeWidth="10" strokeOpacity="0.5" filter="url(#chart-glow)" vectorEffect="non-scaling-stroke" />
      <path d={LINE} fill="none" stroke="#ccff00" strokeWidth="3" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
