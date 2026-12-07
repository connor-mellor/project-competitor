import { useState } from 'react';
import { gerbilLine, gerbilMood, type GerbilContext } from '@/lib/gerbil';
import GerbilArt from './GerbilArt';
import styles from './GerbilSays.module.css';

type GerbilSaysProps = GerbilContext & {
  /** Keeps the line stable for the day, e.g. `${date}:${userId}`. */
  seed: string;
};

/** The mascot with a speech bubble. It bobs in on load; tap it for another line. */
export default function GerbilSays({ seed, ...ctx }: GerbilSaysProps) {
  const [offset, setOffset] = useState(0);
  const line = gerbilLine(ctx, seed, offset);

  return (
    <figure className={styles.gerbil} data-mood={gerbilMood(ctx)}>
      <button
        type="button"
        className={styles.mascot}
        onClick={() => setOffset((o) => o + 1)}
        aria-label="Ask the gerbil for another line"
      >
        {/* key restarts the lift + curl animation on every tap */}
        <GerbilArt key={offset} />
      </button>
      <figcaption className={styles.bubble} aria-live="polite">
        <span key={offset} className={styles.speech}>
          {line}
        </span>
      </figcaption>
    </figure>
  );
}
