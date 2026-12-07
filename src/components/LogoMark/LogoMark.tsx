import styles from './LogoMark.module.css';

type LogoMarkProps = {
  className?: string;
  /** Accessible name; omit when decorative (e.g. next to the wordmark). */
  title?: string;
};

/**
 * The Gymster mark: the gerbil face-on, in cap and headphones, holding a barbell. Stencil style
 * like the original badge. Ink is `currentColor`; the stencil gaps use `--logo-paper` (defaults
 * to the page colour), so set that on whatever surface the mark sits on.
 */
export default function LogoMark({ className = '', title }: LogoMarkProps) {
  const a11y = title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true };
  const ink = styles.ink;
  const inkGap = `${styles.ink} ${styles.gap}`;
  const paper = styles.paper;
  return (
    <svg viewBox="0 0 120 120" className={`${styles.mark} ${className}`} {...a11y}>
      {/* feet, body, belly */}
      <ellipse className={inkGap} cx="47" cy="109" rx="9" ry="5" />
      <ellipse className={inkGap} cx="73" cy="109" rx="9" ry="5" />
      <ellipse className={inkGap} cx="60" cy="88" rx="25" ry="22" />
      <ellipse className={paper} cx="60" cy="98" rx="9" ry="8" />

      {/* ears */}
      <ellipse className={inkGap} cx="37" cy="31" rx="5.5" ry="7.5" transform="rotate(-25 37 31)" />
      <ellipse
        className={paper}
        cx="37"
        cy="31.5"
        rx="2.2"
        ry="4"
        transform="rotate(-25 37 31.5)"
      />
      <ellipse className={inkGap} cx="83" cy="31" rx="5.5" ry="7.5" transform="rotate(25 83 31)" />
      <ellipse className={paper} cx="83" cy="31.5" rx="2.2" ry="4" transform="rotate(25 83 31.5)" />

      {/* head with chubby cheeks */}
      <path
        className={inkGap}
        d="M60 29 C 76 29, 86 38, 88 50 C 91 60, 88 72, 76 75 C 68 77, 52 77, 44 75 C 32 72, 29 60, 32 50 C 34 38, 44 29, 60 29 Z"
      />
      {/* cap: crown, then the brim seen from the front */}
      <path className={inkGap} d="M37 44 C 37 20, 83 20, 83 44 Z" />
      <path className={inkGap} d="M31 45 C 42 38, 78 38, 89 45 C 80 50, 40 50, 31 45 Z" />
      {/* headphones */}
      <path className={styles.bandGap} d="M33 52 C 28 14, 92 14, 87 52" />
      <path className={styles.band} d="M33 52 C 28 14, 92 14, 87 52" />
      <rect className={inkGap} x="26" y="46" width="10" height="16" rx="4" />
      <rect className={inkGap} x="84" y="46" width="10" height="16" rx="4" />

      {/* eyes */}
      <circle className={paper} cx="49" cy="55" r="4" />
      <circle className={ink} cx="49.5" cy="55.5" r="2.2" />
      <circle className={paper} cx="71" cy="55" r="4" />
      <circle className={ink} cx="70.5" cy="55.5" r="2.2" />
      {/* cheek band, nose, mouth, buck teeth, whiskers */}
      <path
        className={paper}
        d="M36 63 C 40 58, 50 59, 60 60 C 70 59, 80 58, 84 63 C 85 69, 78 73, 70 73 C 66 73, 63 72, 60 72 C 57 72, 54 73, 50 73 C 42 73, 35 69, 36 63 Z"
      />
      <ellipse className={ink} cx="60" cy="61" rx="3.6" ry="2.6" />
      <path
        className={styles.line}
        strokeWidth="1.4"
        d="M60 63.5 L 60 65 M55 65 C 57.5 67.5, 60 66.5, 60 65 C 60 66.5, 62.5 67.5, 65 65"
      />
      <rect
        className={`${paper} ${styles.outline}`}
        x="57.6"
        y="66.5"
        width="4.8"
        height="4.6"
        rx="0.8"
      />
      <path className={styles.line} strokeWidth="0.9" d="M60 67 L 60 70.6" />
      <path
        className={styles.line}
        strokeWidth="1"
        d="M52 64 L 40 62 M52 66.5 L 40 68 M68 64 L 80 62 M68 66.5 L 80 68"
      />

      {/* barbell and paws */}
      <rect className={inkGap} x="4" y="85.5" width="112" height="5" rx="2.5" />
      <rect className={inkGap} x="7" y="72" width="7" height="32" rx="2" />
      <rect className={inkGap} x="14.5" y="76" width="5" height="24" rx="1.5" />
      <rect className={inkGap} x="106" y="72" width="7" height="32" rx="2" />
      <rect className={inkGap} x="100.5" y="76" width="5" height="24" rx="1.5" />
      <ellipse className={inkGap} cx="46" cy="88" rx="5" ry="4" />
      <ellipse className={inkGap} cx="74" cy="88" rx="5" ry="4" />
    </svg>
  );
}
