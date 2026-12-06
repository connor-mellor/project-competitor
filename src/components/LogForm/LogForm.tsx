import { useState, type FormEvent } from 'react';
import ActivityPicker from '@/components/ActivityPicker';
import Button from '@/components/Button';
import Input from '@/components/Input';
import { upsertTodayLog } from '@/lib/mockDb';
import type { ActivityType, Log } from '@/lib/types';
import styles from './LogForm.module.css';

const NOTE_MAX = 280;

type LogFormProps = {
  /** Prefills the form when editing today's log. */
  initial?: Log | null;
  onSaved: (log: Log) => void;
  onCancel: () => void;
};

/** Create or edit today's log: activity, optional duration, optional note. */
export default function LogForm({ initial, onSaved, onCancel }: LogFormProps) {
  const [activity, setActivity] = useState<ActivityType | null>(initial?.activity ?? null);
  const [duration, setDuration] = useState(initial?.duration_min?.toString() ?? '');
  const [note, setNote] = useState(initial?.note ?? '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!activity) {
      setError('Pick an activity');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const log = await upsertTodayLog({
        activity,
        duration_min: duration.trim() === '' ? null : Number(duration),
        note,
      });
      onSaved(log);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form} noValidate>
      <ActivityPicker value={activity} onChange={setActivity} />
      <Input
        label="Minutes (optional)"
        type="number"
        inputMode="numeric"
        min={1}
        max={600}
        step={1}
        value={duration}
        onChange={(e) => setDuration(e.target.value)}
      />
      <Input
        multiline
        label="Note (optional)"
        value={note}
        maxLength={NOTE_MAX}
        rows={3}
        placeholder="How did it go?"
        onChange={(e) => setNote(e.target.value)}
        hint={`${note.length}/${NOTE_MAX}`}
      />
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      <div className={styles.buttons}>
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={submitting}>
          {submitting ? 'Saving…' : initial ? 'Save changes' : 'Log it'}
        </Button>
      </div>
    </form>
  );
}
