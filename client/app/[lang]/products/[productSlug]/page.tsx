import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { SUPPORTED_LANGS } from '@/lib/types';
import type { Lang } from '@/lib/types';
import { getProductDetails } from '@/lib/api';
import styles from './page.module.css';

interface Props { params: { lang: string; productSlug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = params.lang.toUpperCase() as Lang;
  try {
    const { product } = await getProductDetails(lang, params.productSlug);
    const block = product.Language?.[lang]?.[0] || product.Language?.EN?.[0];
    return {
      title: block?.ProductName ? `${block.ProductName} | DragLab` : 'DragLab',
      description: block?.ProductNameDesc || '',
    };
  } catch {
    return { title: 'DragLab' };
  }
}

export default async function ProductPage({ params }: Props) {
  const lang = params.lang.toUpperCase() as Lang;
  if (!SUPPORTED_LANGS.includes(lang)) notFound();

  let product;
  try {
    ({ product } = await getProductDetails(lang, params.productSlug));
  } catch {
    notFound();
  }

  const block = product.Language?.[lang]?.[0] || product.Language?.EN?.[0];
  if (!block) notFound();

  const publishedModels = (product.Models || []).filter(
    (m) => m?.Language?.[lang]?.[0]?.publish === true || m?.Language?.EN?.[0]?.publish === true
  );

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* Breadcrumb */}
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link href={`/${lang.toLowerCase()}`}>Home</Link>
          <span aria-hidden>›</span>
          <span>{block.ProductName}</span>
        </nav>

        {/* Hero */}
        <div className={styles.hero}>
          <div className={styles.gallery}>
            {product.ProductSketch && (
              <div className={styles.mainImg}>
                <Image
                  src={product.ProductSketch}
                  alt={block.ProductName}
                  fill
                  sizes="(max-width:768px) 100vw, 500px"
                  className={styles.img}
                  priority
                />
              </div>
            )}
            {(product.ProductPhotos || []).slice(0, 4).map((photo, i) => (
              <div key={i} className={styles.thumbImg}>
                <Image src={photo} alt={`${block.ProductName} ${i + 1}`} fill className={styles.img} sizes="100px" />
              </div>
            ))}
          </div>

          <div className={styles.info}>
            <h1>{block.ProductName}</h1>
            {block.ProductNameDesc && <p className={styles.nameDesc}>{block.ProductNameDesc}</p>}
            {block.ProductDesc && (
              <div className={styles.desc} dangerouslySetInnerHTML={{ __html: block.ProductDesc }} />
            )}
            {block.ApplicationsIntro && (
              <div className={styles.section}>
                <h2>{lang === 'DE' ? 'Anwendungen' : lang === 'ES' ? 'Aplicaciones' : lang === 'TR' ? 'Uygulamalar' : lang === 'FR' ? 'Applications' : 'Applications'}</h2>
                <p>{block.ApplicationsIntro}</p>
                {(block.Applications || []).length > 0 && (
                  <ul className={styles.appList}>
                    {block.Applications!.map((app, i) => <li key={i}>{app}</li>)}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Models */}
        {publishedModels.length > 0 && (
          <section className={styles.models}>
            <h2>{lang === 'DE' ? 'Modelle' : lang === 'ES' ? 'Modelos' : lang === 'TR' ? 'Modeller' : lang === 'FR' ? 'Modèles' : 'Models'}</h2>
            <div className={styles.modelsGrid}>
              {publishedModels.map((model) => {
                const mBlock = model.Language?.[lang]?.[0] || model.Language?.EN?.[0];
                if (!mBlock) return null;
                return (
                  <Link
                    key={model.slug}
                    href={`/${lang.toLowerCase()}/products/${product.slug}/${model.slug}`}
                    className={styles.modelCard}
                  >
                    {model.ModelThumbnail && (
                      <div className={styles.modelImg}>
                        <Image src={model.ModelThumbnail} alt={mBlock.ModelName} fill className={styles.img} sizes="200px" />
                      </div>
                    )}
                    <span>{mBlock.ModelName}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
