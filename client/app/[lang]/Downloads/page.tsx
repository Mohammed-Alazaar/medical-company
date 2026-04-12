import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SUPPORTED_LANGS } from '@/lib/types';
import type { Lang } from '@/lib/types';
import { getDownloads } from '@/lib/api';
import styles from './page.module.css';

interface Props { params: { lang: string } }

const headings: Record<Lang, string> = { EN: 'Downloads', DE: 'Downloads', ES: 'Descargas', TR: 'İndirmeler', FR: 'Téléchargements' };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = params.lang.toUpperCase() as Lang;
  return { title: `${headings[lang]} | Rhazes Healthcare` };
}

export default async function DownloadsPage({ params }: Props) {
  const lang = params.lang.toUpperCase() as Lang;
  if (!SUPPORTED_LANGS.includes(lang)) notFound();

  const { products } = await getDownloads(lang).catch(() => ({ categories: [], products: [] }));

  const noDownloads = lang === 'DE' ? 'Keine Downloads verfügbar.' : lang === 'ES' ? 'No hay descargas disponibles.' : lang === 'TR' ? 'İndirme mevcut değil.' : lang === 'FR' ? 'Aucun téléchargement disponible.' : 'No downloads available.';
  const downloadLabel = lang === 'DE' ? 'Herunterladen' : lang === 'ES' ? 'Descargar' : lang === 'TR' ? 'İndir' : lang === 'FR' ? 'Télécharger' : 'Download';

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <h1 className={styles.heading}>{headings[lang]}</h1>

        {products.length === 0 && <p className={styles.empty}>{noDownloads}</p>}

        {products.map((product: any) => {
          const pBlock = product.Language?.[lang]?.[0] || product.Language?.EN?.[0];
          if (!pBlock) return null;

          const allDownloads: Array<{ label: string; url: string; modelName?: string }> = [];

          (product.Models || []).forEach((model: any) => {
            const mBlock = model.Language?.[lang]?.[0] || model.Language?.EN?.[0];
            (mBlock?.downloads || []).forEach((d: any) => {
              allDownloads.push({ ...d, modelName: mBlock?.ModelName });
            });
          });

          if (allDownloads.length === 0) return null;

          return (
            <section key={product._id} className={styles.productSection}>
              <h2>{pBlock.ProductName}</h2>
              <ul className={styles.list}>
                {allDownloads.map((dl, i) => (
                  <li key={i} className={styles.item}>
                    <span className={styles.fileIcon}>📄</span>
                    <div>
                      <p className={styles.modelName}>{dl.modelName}</p>
                      <p className={styles.dlLabel}>{dl.label}</p>
                    </div>
                    <a href={dl.url} target="_blank" rel="noopener noreferrer" className={styles.dlBtn} download>
                      {downloadLabel} ↓
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
