import styles from './LogoMark.module.css';

type LogoMarkProps = {
  className?: string;
  /** Accessible name; omit when decorative (e.g. next to the wordmark). */
  title?: string;
};

/**
 * The Gymster badge: a double hexagon with the gerbil (cap, headphones) behind a barbell.
 * Ink is `currentColor`; the stencil gaps use `--logo-paper` (defaults to the page colour), so set
 * that on whatever surface the mark sits on.
 */
export default function LogoMark({ className = '', title }: LogoMarkProps) {
  const a11y = title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true };
  const ink = styles.ink;
  const inkGap = `${styles.ink} ${styles.gap}`;
  return (
    <svg viewBox="0 0 120 120" className={`${styles.mark} ${className}`} {...a11y}>
      {/* double hexagon frame */}
      <polygon
        className={styles.rule}
        strokeWidth="6"
        points="60,5 107.6,32.5 107.6,87.5 60,115 12.4,87.5 12.4,32.5"
      />
      <polygon
        className={styles.rule}
        strokeWidth="2.5"
        points="60,15 98.9,37.5 98.9,82.5 60,105 21.1,82.5 21.1,37.5"
      />

      {/* gerbil: tail, body, belly */}
      <path
        className={ink}
        d="M46 94 C 34 96, 29 88, 31 81 C 32 78, 35 79, 35 81 C 34 87, 38 90, 46 89 Z"
      />
      <path
        className={inkGap}
        d="M58 54 C 72 54, 79 66, 79 79 C 79 90, 71 97, 60 97 C 49 97, 42 90, 42 80 C 42 66, 47 54, 58 54 Z"
      />
      <path
        className={styles.paper}
        d="M70 60 C 77 66, 80 77, 77 87 C 75 92, 70 94, 67 92 C 70 82, 71 70, 70 60 Z"
      />
      {/* ear, head */}
      <circle className={inkGap} cx="48" cy="29" r="6.5" />
      <circle className={styles.paper} cx="48" cy="29" r="2.8" />
      <path
        className={inkGap}
        d="M62 27 C 76 27, 84 36, 85 44 C 86 51, 81 56, 72 57 C 58 58, 45 53, 45 43 C 45 34, 51 27, 62 27 Z"
      />
      {/* snout, buck teeth, nose, mouth, whiskers, eye */}
      <ellipse className={styles.paper} cx="76" cy="49" rx="10" ry="7" />
      <rect
        className={`${styles.paper} ${styles.outline}`}
        x="80"
        y="54"
        width="3.6"
        height="4.2"
        rx="0.8"
      />
      <path className={styles.line} strokeWidth="0.9" d="M81.8 54.5 L 81.8 57.8" />
      <circle className={ink} cx="85" cy="46" r="2.4" />
      <path className={styles.line} strokeWidth="1.4" d="M85 48.5 C 85 52, 82 53, 79 51.5" />
      <path className={styles.line} strokeWidth="1" d="M80 47.5 L 94 45 M80 50 L 94 51.5" />
      <circle className={styles.paper} cx="72" cy="40.5" r="2.6" />
      <circle className={ink} cx="72.8" cy="40.5" r="1.4" />
      {/* cap: brim, crown */}
      <path
        className={inkGap}
        d="M58 31 L 86 31 C 90 31, 91 34, 89 35.5 C 88 36.5, 86 36.5, 84 36.5 L 58 36.5 Z"
      />
      <path className={ink} d="M47 35 C 48 24, 57 20, 65 22 C 72 24, 76 29, 76 34 L 47 34 Z" />
      {/* headphones */}
      <path className={styles.bandGap} d="M49 41 C 45 30, 51 21, 61 21" />
      <path className={styles.band} d="M49 41 C 45 30, 51 21, 61 21" />
      <rect className={inkGap} x="44" y="38" width="8.5" height="12" rx="3" />

      {/* barbell across the frame, paws on the bar */}
      <rect className={inkGap} x="3" y="78" width="114" height="4" rx="2" />
      <rect className={inkGap} x="12" y="66" width="7" height="28" rx="2" />
      <rect className={inkGap} x="19.5" y="70" width="5" height="20" rx="1.5" />
      <rect className={inkGap} x="101" y="66" width="7" height="28" rx="2" />
      <rect className={inkGap} x="95.5" y="70" width="5" height="20" rx="1.5" />
      <ellipse className={inkGap} cx="56" cy="80" rx="4" ry="3.2" />
      <ellipse className={inkGap} cx="68" cy="80" rx="4" ry="3.2" />
    </svg>
  );
}
