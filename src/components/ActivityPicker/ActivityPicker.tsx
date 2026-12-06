import { useId } from 'react';
import { ACTIVITIES } from '@/constants/activities';
import { ACTIVITY_TYPES, type ActivityType } from '@/lib/types';
import styles from './ActivityPicker.module.css';

type ActivityPickerProps = {
  value: ActivityType | null;
  onChange: (activity: ActivityType) => void;
};

/** Grid of activity tiles (radio group). */
export default function ActivityPicker({ value, onChange }: ActivityPickerProps) {
  const name = useId();
  return (
    <fieldset className={styles.fieldset}>
      <legend className={styles.legend}>What did you do?</legend>
      <div className={styles.grid}>
        {ACTIVITY_TYPES.map((type) => {
          const { icon, label } = ACTIVITIES[type];
          return (
            <label key={type} className={`${styles.tile} ${value === type ? styles.selected : ''}`}>
              <input
                type="radio"
                name={name}
                value={type}
                checked={value === type}
                onChange={() => onChange(type)}
                className={styles.radio}
              />
              <span className={styles.icon} aria-hidden="true">
                {icon}
              </span>
              <span className={styles.label}>{label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
