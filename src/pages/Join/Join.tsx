import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Header from '@/components/Header';
import { buttonClassName } from '@/components/Button';
import { joinBoardByCode } from '@/lib/mockDb';
import styles from './Join.module.css';

/** `/join/:code` — joins the board then opens it. Works after login, as RequireAuth keeps the URL. */
export default function Join() {
  const { code = '' } = useParams();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    joinBoardByCode(code)
      .then((board) => {
        if (!cancelled) navigate(`/boards/${board.id}`, { replace: true });
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Something went wrong');
      });
    return () => {
      cancelled = true;
    };
  }, [code, navigate]);

  return (
    <section className={styles.container}>
      <Header titleSectionOne="JOIN" titleSectionTwo="BOARD" subtitle={`Code ${code}`} />
      {error ? (
        <div className={styles.error}>
          <p role="alert">{error}</p>
          <Link to="/boards" className={buttonClassName()}>
            Go to my boards
          </Link>
        </div>
      ) : (
        <p className={styles.loading}>Joining…</p>
      )}
    </section>
  );
}
