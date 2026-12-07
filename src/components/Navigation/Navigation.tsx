import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { BarChart3, CalendarCheck, Trophy, User } from 'lucide-react';
import GymboardLogo from '@/assets/images/gymster-dark.png';
import styles from './Navigation.module.css';

type NavItem = {
  to: string;
  icon: ReactNode;
  label: string;
};

const items: NavItem[] = [
  { to: '/today', icon: <CalendarCheck aria-hidden="true" />, label: 'Today' },
  { to: '/boards', icon: <Trophy aria-hidden="true" />, label: 'Boards' },
  { to: '/stats', icon: <BarChart3 aria-hidden="true" />, label: 'Stats' },
  { to: '/profile', icon: <User aria-hidden="true" />, label: 'Profile' },
];

/** Tab bar: fixed to the bottom on phones, a top bar with the logo on wider screens. */
export default function Navigation() {
  return (
    <header className={styles.bar}>
      <Link to="/today" className={styles.brand} aria-label="Gymboard home">
        <img src={GymboardLogo} alt="" className={styles.logo} />
        <span className={styles.wordmark}>Gymboard</span>
      </Link>
      <nav aria-label="Main" className={styles.tabs}>
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `${styles.tab} ${isActive ? styles.active : ''}`}
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
