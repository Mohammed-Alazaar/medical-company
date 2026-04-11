'use client';

import { useEffect } from 'react';
import styles from './error.module.css';

interface Props {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html>
      <body>
        <div className={styles.page}>
          <div className={styles.container}>
            <div className={styles.code}>500</div>
            <h1 className={styles.heading}>Something went wrong</h1>
            <p className={styles.message}>
              An unexpected error occurred. Please try again or return to the homepage.
            </p>
            {error.digest && (
              <p className={styles.digest}>Error ID: {error.digest}</p>
            )}
            <div className={styles.actions}>
              <button className={styles.btnPrimary} onClick={reset}>
                Try again
              </button>
              <a className={styles.btnSecondary} href="/">
                Go home
              </a>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
