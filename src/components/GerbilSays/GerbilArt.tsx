import styles from './GerbilSays.module.css';

/**
 * The coach gerbil: same stencil style as the logo (ink silhouette, paper gaps, cap, headphones,
 * lifting belt), curling a dumbbell. Colours come from tokens; `.arm` is animated in CSS.
 */
export default function GerbilArt({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={`${styles.art} ${className}`} aria-hidden="true">
      {/* tail */}
      <path
        className={styles.ink}
        d="M36 96 C 18 98, 10 86, 14 74 C 16 70, 20 72, 19 76 C 17 85, 24 91, 37 89 Z"
      />
      {/* feet */}
      <ellipse className={`${styles.ink} ${styles.gap}`} cx="48" cy="109" rx="10" ry="5" />
      <ellipse className={`${styles.ink} ${styles.gap}`} cx="70" cy="109" rx="10" ry="5" />
      {/* body + belly patch */}
      <path
        className={`${styles.ink} ${styles.gap}`}
        d="M60 52 C 82 52, 88 74, 86 90 C 84 104, 72 109, 58 109 C 42 109, 32 102, 32 86 C 32 66, 42 52, 60 52 Z"
      />
      <path
        className={styles.paper}
        d="M68 66 C 78 66, 80 80, 78 90 C 76 98, 70 102, 66 102 C 60 100, 58 92, 60 82 C 61 72, 62 66, 68 66 Z"
      />
      {/* lifting belt */}
      <path className={styles.paper} d="M33 86 L 86 86 L 86 95 L 34 95 Z" />
      <path className={styles.line} d="M33 86 L 86 86 M34 95 L 86 95" />
      <rect
        className={`${styles.paper} ${styles.outline}`}
        x="62"
        y="84.5"
        width="11"
        height="12"
      />
      <rect className={styles.ink} x="65.5" y="88" width="4" height="5" />
      <circle className={styles.ink} cx="42" cy="90.5" r="1.2" />
      <circle className={styles.ink} cx="48" cy="90.5" r="1.2" />
      <circle className={styles.ink} cx="54" cy="90.5" r="1.2" />
      {/* head, cheek patch, nose, mouth, whiskers, eye */}
      <path
        className={`${styles.ink} ${styles.gap}`}
        d="M58 22 C 76 22, 88 32, 90 44 C 92 54, 82 62, 66 62 C 50 62, 40 54, 40 42 C 40 30, 46 22, 58 22 Z"
      />
      <path
        className={styles.paper}
        d="M66 46 C 74 42, 88 42, 91 48 C 92 54, 84 60, 72 60 C 64 60, 60 54, 66 46 Z"
      />
      <path className={styles.ink} d="M88 45 L 93 46 L 90 50 Z" />
      <path className={styles.line} d="M90 50 C 89 54, 85 55, 83 53" />
      <path className={`${styles.line} ${styles.thin}`} d="M84 50 L 95 48 M84 52 L 95 54" />
      <g className={styles.eye}>
        <circle className={styles.paper} cx="76" cy="40" r="3.6" />
        <circle className={styles.ink} cx="77" cy="40" r="2" />
      </g>
      {/* cap: brim, then crown */}
      <path
        className={`${styles.ink} ${styles.gap}`}
        d="M62 26 L 94 26 C 100 26, 102 30, 100 32 C 98 34, 94 34, 92 34 L 62 34 Z"
      />
      <path
        className={styles.ink}
        d="M44 30 C 46 14, 60 10, 72 14 C 80 17, 84 24, 84 30 L 84 31 L 44 31 Z"
      />
      {/* headphones */}
      <path className={`${styles.line} ${styles.bandGap}`} d="M45 36 C 41 22, 50 11, 62 11" />
      <path className={`${styles.line} ${styles.band}`} d="M45 36 C 41 22, 50 11, 62 11" />
      <rect className={`${styles.ink} ${styles.gap}`} x="40" y="33" width="11" height="15" rx="4" />
      {/* arm curling a dumbbell; pivots at the shoulder */}
      <g className={styles.arm}>
        <path
          className={`${styles.ink} ${styles.gap}`}
          d="M64 74 C 72 80, 86 82, 94 78 C 99 75, 99 68, 95 66 C 90 68, 84 72, 76 71 C 70 70, 62 68, 64 74 Z"
        />
        <rect className={`${styles.ink} ${styles.gap}`} x="95" y="56" width="4" height="26" />
        <rect
          className={`${styles.ink} ${styles.gap}`}
          x="91"
          y="52"
          width="12"
          height="7"
          rx="1"
        />
        <rect
          className={`${styles.ink} ${styles.gap}`}
          x="91"
          y="79"
          width="12"
          height="7"
          rx="1"
        />
      </g>
    </svg>
  );
}
