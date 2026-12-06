import { useState, type FormEvent } from 'react';
import Button from '@/components/Button';
import ConfirmButton from '@/components/ConfirmButton';
import Header from '@/components/Header';
import HexBadge from '@/components/HexBadge';
import IconPicker from '@/components/IconPicker';
import Input from '@/components/Input';
import Panel from '@/components/Panel';
import { PROFILE_ICONS } from '@/constants/icons';
import { useAuth } from '@/hooks/AuthContext';
import { resetMockDb, updateProfile } from '@/lib/mockDb';
import type { User } from '@/lib/types';
import styles from './Profile.module.css';

function ProfileForm({ user, onSaved }: { user: User; onSaved: () => Promise<void> }) {
  const [name, setName] = useState(user.name);
  const [icon, setIcon] = useState(user.icon);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setSaved(false);
    try {
      await updateProfile({ name, icon });
      await onSaved();
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    }
  }

  const icons = PROFILE_ICONS.includes(user.icon) ? PROFILE_ICONS : [user.icon, ...PROFILE_ICONS];

  return (
    <form onSubmit={handleSubmit} className={styles.form} noValidate>
      <Input
        label="Display name"
        value={name}
        maxLength={30}
        onChange={(e) => setName(e.target.value)}
      />
      <IconPicker label="Icon" options={icons} value={icon} onChange={setIcon} />
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      <div className={styles.row}>
        {saved && (
          <span role="status" className={styles.saved}>
            Saved
          </span>
        )}
        <Button type="submit" variant="primary">
          Save
        </Button>
      </div>
    </form>
  );
}

export default function Profile() {
  const { user, refreshUser, signOut } = useAuth();
  if (!user) return null;

  return (
    <section className={styles.container}>
      <Header titleSectionOne="MY" titleSectionTwo="PROFILE" subtitle={user.email} />

      <div className={styles.identity}>
        <HexBadge icon={user.icon} size="lg" />
        <p className={styles.name}>{user.name}</p>
      </div>

      <Panel title="Edit profile">
        <ProfileForm key={user.id} user={user} onSaved={refreshUser} />
      </Panel>

      <div className={styles.footer}>
        <Button onClick={signOut}>Sign out</Button>
        <ConfirmButton
          confirmLabel="Confirm reset"
          onConfirm={async () => {
            resetMockDb();
            window.location.assign('/');
          }}
        >
          Reset demo data
        </ConfirmButton>
      </div>
      <p className={styles.help}>
        Data lives in this browser only for now. Reset restores the sample boards and signs you out.
      </p>
    </section>
  );
}
