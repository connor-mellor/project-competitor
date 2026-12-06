import type { ReactNode } from 'react';
import styles from './StatTile.module.css';

type StatTileProps = {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  highlight?: boolean;
};

export default function StatTile({ label, value, sub, highlight = false }: StatTileProps) {
  return (
    <div className={`${styles.tile} ${highlight ? styles.highlight : ''}`}>
      <span className={styles.label}>{label}</span>
      <span className={styles.value}>{value}</span>
      {sub && <span className={styles.sub}>{sub}</span>}
    </div>
  );
}
