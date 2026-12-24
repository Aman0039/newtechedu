import styles from "./wordmark.module.css";

const n = "M24 148V34L132 148V34";

/** The name at full width, with the logo's network line as its N. A packet of data runs through it once, when the footer is reached. Decoration: the footer already has the name as a link. */
export function Wordmark() {
  return (
    <svg viewBox="5 12 906 158" fill="none" aria-hidden="true" className="block w-full overflow-visible">
      <path d={n} stroke="#155e75" strokeWidth="38" strokeLinejoin="round" strokeLinecap="round" />
      <path d={n} stroke="#22d3ee" strokeWidth="19" strokeLinejoin="round" />
      <path d={n} stroke="#cffafe" strokeWidth="2" strokeDasharray="0.5 8" strokeLinecap="round" />
      <rect x="-7" y="-7" width="14" height="14" rx="3" fill="#fbbf24" className={styles.packet} style={{ offsetPath: `path("${n}")` }} />
      {[[24, 148], [24, 34], [132, 148], [132, 34]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="14" fill="#fff" />)}
      <text x="166" y="160" textLength="758" lengthAdjust="spacingAndGlyphs" fontSize="200" fill="#fff" className="font-display font-bold">ew Tech</text>
    </svg>
  );
}
