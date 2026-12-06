import { useId, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import styles from './Input.module.css';

type FieldProps = {
  label: string;
  hint?: string;
  error?: string;
};

type InputProps = FieldProps & InputHTMLAttributes<HTMLInputElement> & { multiline?: false };
type TextAreaProps = FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement> & { multiline: true };

/** Labelled text input. Pass `multiline` for a textarea. */
export default function Input(props: InputProps | TextAreaProps) {
  const autoId = useId();
  const id = props.id ?? autoId;
  const { label, hint, error } = props;
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const controlProps = {
    id,
    className: `${styles.control} ${error ? styles.invalid : ''}`,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
  };

  let control;
  if (props.multiline) {
    const { label: _l, hint: _h, error: _e, multiline: _m, ...rest } = props;
    control = <textarea {...rest} {...controlProps} />;
  } else {
    const { label: _l, hint: _h, error: _e, multiline: _m, ...rest } = props;
    control = <input {...rest} {...controlProps} />;
  }

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {control}
      {error ? (
        <p id={`${id}-error`} className={styles.error}>
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className={styles.hint}>
            {hint}
          </p>
        )
      )}
    </div>
  );
}
