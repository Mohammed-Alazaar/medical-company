import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SUPPORTED_LANGS } from '@/lib/types';
import type { Lang } from '@/lib/types';
import { getGlossary } from '@/lib/api';
import styles from './page.module.css';

interface Props { params: { lang: string } }
const headings: Record<Lang, string> = { EN: 'Laboratory Glossary', DE: 'Laborlexikon', ES: 'Glosario de Laboratorio', TR: 'Laboratuvar Sözlüğü', FR: 'Glossaire de Laboratoire' };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = params.lang.toUpperCase() as Lang;
  return { title: `${headings[lang]} | Rhazes Healthcare` };
}

export default async function GlossaryPage({ params }: Props) {
  const lang = params.lang.toUpperCase() as Lang;
  if (!SUPPORTED_LANGS.includes(lang)) notFound();

  const { terms } = await getGlossary(lang).catch(() => ({ terms: [], categories: [] }));

  // Glossary model: root `term`/`definition` fields are English;
  // other languages live in `translations.{lowercase_lang}.term/definition`
  function termText(t: any): string {
    const ll = lang.toLowerCase();
    return t.translations?.[ll]?.term || t.term || '';
  }
  function termDef(t: any): string {
    const ll = lang.toLowerCase();
    return t.translations?.[ll]?.definition || t.definition || '';
  }

  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const byLetter: Record<string, any[]> = {};
  terms.forEach((term: any) => {
    const word = termText(term);
    const letter = word[0]?.toUpperCase() || '#';
    if (!byLetter[letter]) byLetter[letter] = [];
    byLetter[letter].push(term);
  });

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <h1 className={styles.heading}>{headings[lang]}</h1>

        {/* Alphabet nav */}
        <nav className={styles.alphaNav}>
          {alphabet.map((l) => (
            <a key={l} href={`#letter-${l}`} className={`${styles.alphaBtn} ${byLetter[l] ? '' : styles.disabled}`}>
              {l}
            </a>
          ))}
        </nav>

        {/* Terms */}
        {terms.length === 0 ? (
          <p className={styles.empty}>No glossary terms available yet.</p>
        ) : (
          <div className={styles.terms}>
            {alphabet.filter((l) => byLetter[l]).map((l) => (
              <section key={l} id={`letter-${l}`} className={styles.letterSection}>
                <h2 className={styles.letter}>{l}</h2>
                {byLetter[l].map((term: any) => (
                  <div key={term._id} className={styles.term}>
                    <h3>{termText(term)}</h3>
                    <div dangerouslySetInnerHTML={{ __html: termDef(term) }} />
                  </div>
                ))}
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
