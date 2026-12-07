import { useState, type FormEvent } from 'react';
import Button from '@/components/Button';
import Input from '@/components/Input';
import GymboardLogo from '@/assets/images/gymster-dark.png';
import { useAuth } from '@/hooks/AuthContext';
import styles from './LoginForm.module.css';

type Mode = 'login' | 'signup';

export default function LoginForm() {
  const { signIn, signUp } = useAuth();

  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') await signIn(email, password);
      else await signUp(email, password, name.trim() || undefined);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
      setSubmitting(false);
    }
  }

  function toggleMode() {
    setMode((m) => (m === 'login' ? 'signup' : 'login'));
    setError('');
  }

  const isLogin = mode === 'login';

  return (
    <main className={styles.wrapper}>
      <img src={GymboardLogo} alt="Gymboard" className={styles.logo} />

      <section className={styles.card} aria-labelledby="auth-title">
        <h1 id="auth-title" className={styles.title}>
          {isLogin ? 'Log in' : 'Sign up'}
        </h1>
        <p className={styles.subtitle}>
          {isLogin ? 'Show up. Log it. Climb the board.' : 'Start a board and bring your crew.'}
        </p>

        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          {!isLogin && (
            <Input
              label="Name"
              value={name}
              maxLength={30}
              autoComplete="nickname"
              onChange={(e) => setName(e.target.value)}
            />
          )}
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            label="Password"
            type="password"
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            hint={isLogin ? undefined : 'At least 6 characters'}
          />

          {error && (
            <p role="alert" className={styles.error}>
              {error}
            </p>
          )}

          <Button type="submit" variant="primary" block disabled={submitting}>
            {submitting ? 'Please wait…' : isLogin ? 'Log in' : 'Create account'}
          </Button>
        </form>

        <Button variant="ghost" block onClick={toggleMode}>
          {isLogin ? 'Need an account? Sign up' : 'Have an account? Log in'}
        </Button>
      </section>

      {isLogin && (
        <p className={styles.demo}>
          Demo: <strong>alex@example.com</strong> with any password
        </p>
      )}
    </main>
  );
}
