import { useState } from 'react';
import Button from '@/components/Button';
import styles from './InvitePanel.module.css';

type InvitePanelProps = {
  code: string;
};

function inviteLink(code: string) {
  return `${window.location.origin}/join/${code}`;
}

/** Shows a board's invite code with copy-code / copy-link actions. */
export default function InvitePanel({ code }: InvitePanelProps) {
  const [copied, setCopied] = useState<'code' | 'link' | 'failed' | null>(null);

  async function copy(what: 'code' | 'link') {
    try {
      await navigator.clipboard.writeText(what === 'code' ? code : inviteLink(code));
      setCopied(what);
    } catch {
      setCopied('failed');
    }
  }

  return (
    <section className={styles.panel} aria-labelledby="invite-title">
      <h2 id="invite-title" className={styles.title}>
        Invite
      </h2>
      <p className={styles.code} aria-label={`Invite code ${code.split('').join(' ')}`}>
        {code}
      </p>
      <div className={styles.actions}>
        <Button onClick={() => copy('code')}>Copy code</Button>
        <Button onClick={() => copy('link')}>Copy link</Button>
      </div>
      <p className={styles.status} role="status">
        {copied === 'code' && 'Code copied'}
        {copied === 'link' && 'Link copied'}
        {copied === 'failed' && `Couldn't copy. Share this link: ${inviteLink(code)}`}
      </p>
    </section>
  );
}
