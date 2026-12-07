import type { ReactNode } from 'react';
import LogoMark from '@/components/LogoMark';
import styles from './Header.module.css';

type HeaderProps = {
  title: string;
  /** Small uppercase line above the title. */
  kicker?: ReactNode;
  /** Shows the gerbil rubber stamp in the corner. */
  stamp?: boolean;
  children?: ReactNode;
};

/** Poster-style page header: ink box, kicker, red slab title, optional gerbil stamp. */
export default function Header({ title, kicker, stamp = true, children }: HeaderProps) {
  return (
    <header className={`${styles.header} ${stamp ? styles.withStamp : ''}`}>
      {kicker && <p className={styles.kicker}>{kicker}</p>}
      <h1 className={styles.title}>{title}</h1>
      {children && <div className={styles.extra}>{children}</div>}
      {stamp && <LogoMark className={styles.stamp} />}
    </header>
  );
}
