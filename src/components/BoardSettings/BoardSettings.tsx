import { useState, type FormEvent } from 'react';
import Button from '@/components/Button';
import ConfirmButton from '@/components/ConfirmButton';
import IconPicker from '@/components/IconPicker';
import Input from '@/components/Input';
import { BOARD_ICONS } from '@/constants/icons';
import {
  deleteBoard,
  leaveBoard,
  regenerateInviteCode,
  removeMember,
  updateBoard,
} from '@/lib/mockDb';
import type { BoardSummary, User } from '@/lib/types';
import styles from './BoardSettings.module.css';

type BoardSettingsProps = {
  board: BoardSummary;
  members: User[];
  currentUserId: string;
  /** Called after a change that keeps you on the board. */
  onChanged: () => void;
  /** Called after you leave or delete the board. */
  onGone: () => void;
};

/** Owner: edit, new invite code, remove members, delete. Member: leave. */
export default function BoardSettings({
  board,
  members,
  currentUserId,
  onChanged,
  onGone,
}: BoardSettingsProps) {
  const [name, setName] = useState(board.name);
  const [icon, setIcon] = useState(board.icon);
  const [endsAt, setEndsAt] = useState(board.ends_at ?? '');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  async function run(action: () => Promise<unknown>, after: () => void) {
    setError('');
    setSaved(false);
    try {
      await action();
      after();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    }
  }

  if (board.role !== 'owner') {
    return (
      <section className={styles.memberActions}>
        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}
        <ConfirmButton onConfirm={() => run(() => leaveBoard(board.id), onGone)}>
          Leave board
        </ConfirmButton>
      </section>
    );
  }

  function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    run(
      () => updateBoard(board.id, { name, icon, ends_at: endsAt || null }),
      () => {
        setSaved(true);
        onChanged();
      }
    );
  }

  const others = members.filter((m) => m.id !== currentUserId);
  const icons = BOARD_ICONS.includes(board.icon) ? BOARD_ICONS : [board.icon, ...BOARD_ICONS];

  return (
    <details className={styles.details}>
      <summary className={styles.summary}>Board settings</summary>

      <div className={styles.body}>
        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}

        <form onSubmit={handleSave} className={styles.form} noValidate>
          <Input
            label="Board name"
            value={name}
            maxLength={40}
            onChange={(e) => setName(e.target.value)}
          />
          <IconPicker label="Icon" options={icons} value={icon} onChange={setIcon} />
          <Input
            label="End date (optional)"
            type="date"
            value={endsAt}
            min={board.starts_at}
            onChange={(e) => setEndsAt(e.target.value)}
          />
          <div className={styles.row}>
            {saved && (
              <span role="status" className={styles.saved}>
                Saved
              </span>
            )}
            <Button type="submit" variant="primary">
              Save changes
            </Button>
          </div>
        </form>

        <div className={styles.group}>
          <h3 className={styles.groupTitle}>Invite code</h3>
          <p className={styles.help}>Old links and codes stop working.</p>
          <Button onClick={() => run(() => regenerateInviteCode(board.id), onChanged)}>
            New invite code
          </Button>
        </div>

        {others.length > 0 && (
          <div className={styles.group}>
            <h3 className={styles.groupTitle}>Members</h3>
            <ul className={styles.members}>
              {others.map((m) => (
                <li key={m.id} className={styles.member}>
                  <span>
                    {m.icon} {m.name}
                  </span>
                  <ConfirmButton
                    confirmLabel="Confirm remove"
                    onConfirm={() => run(() => removeMember(board.id, m.id), onChanged)}
                  >
                    Remove
                  </ConfirmButton>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className={styles.group}>
          <h3 className={styles.groupTitle}>Danger zone</h3>
          <p className={styles.help}>Deletes the board for everyone. Logs are kept.</p>
          <ConfirmButton onConfirm={() => run(() => deleteBoard(board.id), onGone)}>
            Delete board
          </ConfirmButton>
        </div>
      </div>
    </details>
  );
}
