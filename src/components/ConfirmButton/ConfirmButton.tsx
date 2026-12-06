import { useEffect, useState, type ReactNode } from 'react';
import Button from '@/components/Button';

type ConfirmButtonProps = {
  children: ReactNode;
  confirmLabel?: string;
  onConfirm: () => void | Promise<void>;
  disabled?: boolean;
};

/** Two-step destructive button: first press arms it, second press (within 4s) confirms. */
export default function ConfirmButton({
  children,
  confirmLabel = 'Tap again to confirm',
  onConfirm,
  disabled,
}: ConfirmButtonProps) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(t);
  }, [armed]);

  return (
    <Button
      variant="danger"
      disabled={disabled}
      aria-live="polite"
      onClick={async () => {
        if (!armed) return setArmed(true);
        setArmed(false);
        await onConfirm();
      }}
    >
      {armed ? confirmLabel : children}
    </Button>
  );
}
