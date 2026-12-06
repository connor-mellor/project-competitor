import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { BarChart3, CalendarCheck, Menu, User, Users, X } from 'lucide-react';
import GymboardLogo from '@/assets/images/gymster-dark.png';
import styles from './Navigation.module.css';

type NavigationProps = {
  open: boolean;
  setOpen: (open: boolean) => void;
};

type NavItem = {
  to: string;
  icon: ReactNode;
  label: string;
};

const mainItems: NavItem[] = [
  { to: '/today', icon: <CalendarCheck />, label: 'Today' },
  { to: '/boards', icon: <Users />, label: 'Boards' },
  { to: '/stats', icon: <BarChart3 />, label: 'Stats' },
];

const bottomItems: NavItem[] = [{ to: '/profile', icon: <User />, label: 'Profile' }];

export default function Navigation({ open, setOpen }: NavigationProps) {
  const closeOnMobile = () => {
    if (window.matchMedia('(max-width: 768px)').matches) setOpen(false);
  };

  const renderLink = (item: NavItem) => (
    <NavLink
      key={item.to}
      to={item.to}
      onClick={closeOnMobile}
      className={({ isActive }) => `${styles.navLink} ${isActive ? styles.active : ''}`}
    >
      {item.icon}
      {item.label}
    </NavLink>
  );

  return (
    <nav className={`${styles.navigation} ${open ? styles.open : ''}`} aria-label="Main">
      <button
        className={styles.menuTab}
        onClick={() => setOpen(!open)}
        aria-label={open ? 'Close navigation' : 'Open navigation'}
        aria-expanded={open}
      >
        {open ? <X /> : <Menu />}
      </button>

      <div className={styles.scrollArea}>
        <div className={styles.imageContainer}>
          <img src={GymboardLogo} alt="Gymboard" />
        </div>
        <div className={styles.navLinks}>{mainItems.map(renderLink)}</div>
        <div className={styles.bottomLinks}>{bottomItems.map(renderLink)}</div>
      </div>
    </nav>
  );
}
