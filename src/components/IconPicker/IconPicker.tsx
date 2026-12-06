import { useId } from 'react';
import styles from './IconPicker.module.css';

type IconPickerProps = {
  label: string;
  options: string[];
  value: string;
  onChange: (icon: string) => void;
};

/** A radio group of emoji icons. */
export default function IconPicker({ label, options, value, onChange }: IconPickerProps) {
  const name = useId();
  return (
    <fieldset className={styles.fieldset}>
      <legend className={styles.legend}>{label}</legend>
      <div className={styles.grid}>
        {options.map((icon) => (
          <label key={icon} className={`${styles.option} ${icon === value ? styles.selected : ''}`}>
            <input
              type="radio"
              name={name}
              value={icon}
              checked={icon === value}
              onChange={() => onChange(icon)}
              className={styles.radio}
            />
            <span aria-hidden="true">{icon}</span>
            <span className={styles.srOnly}>{icon}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
