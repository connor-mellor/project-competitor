import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '@/components/Header';
import Input from '@/components/Input';
import IconPicker from '@/components/IconPicker';
import Button, { buttonClassName } from '@/components/Button';
import { BOARD_ICONS } from '@/constants/icons';
import { createBoard } from '@/lib/mockDb';
import { addDays, toDateString } from '@/lib/dates';
import styles from './NewBoard.module.css';

export default function NewBoard() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [icon, setIcon] = useState(BOARD_ICONS[0]);
  const [endsAt, setEndsAt] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const board = await createBoard({ name, icon, ends_at: endsAt || null });
      navigate(`/boards/${board.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setSubmitting(false);
    }
  }

  const today = toDateString();

  return (
    <section className={styles.container}>
      <Header titleSectionOne="NEW" titleSectionTwo="BOARD" subtitle="Rally the crew" />

      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        <Input
          label="Board name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={40}
          placeholder="e.g. Office Lifters"
          autoFocus
          required
        />
        <IconPicker label="Icon" options={BOARD_ICONS} value={icon} onChange={setIcon} />
        <Input
          label="End date (optional)"
          type="date"
          value={endsAt}
          min={today}
          onChange={(e) => setEndsAt(e.target.value)}
          hint="Leave empty for an ongoing board. Days count from today."
        />
        <div className={styles.quickDates}>
          {[30, 90].map((n) => (
            <Button key={n} variant="ghost" onClick={() => setEndsAt(addDays(today, n))}>
              {n} days
            </Button>
          ))}
          {endsAt && (
            <Button variant="ghost" onClick={() => setEndsAt('')}>
              No end
            </Button>
          )}
        </div>

        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}

        <div className={styles.buttons}>
          <Link to="/boards" className={buttonClassName('ghost')}>
            Cancel
          </Link>
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? 'Creating…' : 'Create board'}
          </Button>
        </div>
      </form>
    </section>
  );
}
