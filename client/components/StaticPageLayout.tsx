import styles from './StaticPageLayout.module.css';

interface Props {
  title: string;
  children: React.ReactNode;
}

export default function StaticPageLayout({ title, children }: Props) {
  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <h1 className={styles.title}>{title}</h1>
        <div className={styles.content}>{children}</div>
      </div>
    </div>
  );
}
