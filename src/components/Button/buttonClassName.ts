import styles from './Button.module.css';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

/** Class names for button styling — use on a router `<Link>` to make it look like a button. */
export function buttonClassName(variant: ButtonVariant = 'secondary', block = false, extra = '') {
  return [styles.button, styles[variant], block ? styles.block : '', extra]
    .filter(Boolean)
    .join(' ');
}
