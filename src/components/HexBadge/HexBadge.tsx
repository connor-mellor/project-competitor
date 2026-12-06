import styles from './HexBadge.module.css';

type HexBadgeProps = {
  icon: string;
  size?: 'sm' | 'md' | 'lg';
  /** Fills the badge with the accent colour (e.g. logged today, rank 1). */
  active?: boolean;
  label?: string;
};

/** Hexagon frame for board icons and avatars — echoes the Gymboard logo. */
export default function HexBadge({ icon, size = 'md', active = false, label }: HexBadgeProps) {
  return (
    <span
      className={`${styles.outer} ${styles[size]} ${active ? styles.active : ''}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <span className={styles.inner}>{icon}</span>
    </span>
  );
}
