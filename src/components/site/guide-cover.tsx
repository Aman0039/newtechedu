/** A small copy of the study guide's front page: the New Tech "N" with a chapter at each corner. */
export function GuideCover() {
  return (
    <svg viewBox="0 0 240 338" aria-hidden="true" className="mx-auto w-48 -rotate-3 drop-shadow-2xl sm:w-60" fill="none">
      <rect width="240" height="338" rx="6" fill="#292524" stroke="#57534e" />
      <path d="M42 196V72l156 124V72" stroke="#0e4a5c" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M42 196V72l156 124V72" stroke="#22d3ee" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      {[[42, 196], [42, 72], [198, 196], [198, 72]].map(([x, y], index) => <g key={index}><circle cx={x} cy={y} r="14" fill="#fff" /><text x={x} y={y! + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill="#1c1917" className="font-display">{index + 1}</text></g>)}
      <text x="20" y="28" fontSize="11" fontWeight="700" fill="#fff" className="font-display">New Tech</text>
      <text fontSize="27" fontWeight="700" fill="#fff" className="font-display"><tspan x="20" y="264">Computer</tspan><tspan x="20" y="292">Study Guide</tspan></text>
      <path d="M20 312h90m20 0h90" stroke="#57534e" />
    </svg>
  );
}
