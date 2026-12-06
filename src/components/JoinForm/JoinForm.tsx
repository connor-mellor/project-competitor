import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '@/components/Button';
import Input from '@/components/Input';
import { joinBoardByCode } from '@/lib/mockDb';
import styles from './JoinForm.module.css';

/** Join a board by invite code, then open it. */
export default function JoinForm() {
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const board = await joinBoardByCode(code);
      navigate(`/boards/${board.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form} noValidate>
      <Input
        label="Join with a code"
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
        maxLength={6}
        placeholder="ABC123"
        autoCapitalize="characters"
        autoComplete="off"
        spellCheck={false}
        error={error || undefined}
      />
      <Button type="submit" disabled={submitting || code.trim().length === 0}>
        Join
      </Button>
    </form>
  );
}
