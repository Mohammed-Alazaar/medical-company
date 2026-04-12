import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { SUPPORTED_LANGS } from '@/lib/types';
import type { Lang } from '@/lib/types';
import { getIndustryBySlug } from '@/lib/api';
import styles from './page.module.css';

interface Props { params: { lang: string; slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = params.lang.toUpperCase() as Lang;
  try {
    const { industry } = await getIndustryBySlug(lang, params.slug);
    const block = (industry.Language?.[lang]?.[0] || {}) as any;
    return { title: block.slideTitle ? `${block.slideTitle} | Rhazes Healthcare` : 'Rhazes Healthcare' };
  } catch { return { title: 'Rhazes Healthcare' }; }
}

export default async function IndustryDetailPage({ params }: Props) {
  const lang = params.lang.toUpperCase() as Lang;
  if (!SUPPORTED_LANGS.includes(lang)) notFound();

  let industry: any, relatedProducts: any[] = [];
  try {
    ({ industry, relatedProducts } = await getIndustryBySlug(lang, params.slug));
  } catch { notFound(); }

  const block = industry.Language?.[lang]?.[0] || {};

  return (
    <div className={styles.page}>
      {/* Hero */}
      {industry.sharedImages?.slideImage && (
        <div className={styles.hero}>
          <Image src={industry.sharedImages.slideImage} alt={block.slideTitle || params.slug} fill priority sizes="100vw" className={styles.heroImg} />
          <div className={styles.heroOverlay} />
          <div className={styles.heroContent}>
            <h1>{block.slideTitle}</h1>
            {block.slideSubTitle && <p>{block.slideSubTitle}</p>}
          </div>
        </div>
      )}

      <div className={styles.container}>
        {/* Intro */}
        {(block.introTitle || block.introDesc) && (
          <section className={styles.intro}>
            {block.introTitle && <h2>{block.introTitle}</h2>}
            {block.introDesc && <p>{block.introDesc}</p>}
          </section>
        )}

        {/* Features */}
        {(block.features || []).length > 0 && (
          <section className={styles.features}>
            <div className={styles.featuresGrid}>
              {block.features.map((f: any, i: number) => (
                <div key={i} className={styles.featureCard}>
                  {f.FeatureImage && (
                    <div className={styles.featureImg}>
                      <Image src={f.FeatureImage} alt={f.FeatureName} fill sizes="80px" className={styles.img} />
                    </div>
                  )}
                  <h3>{f.FeatureName}</h3>
                  <p>{f.FeatureDesc}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className={styles.related}>
            <h2>{lang === 'DE' ? 'Häufig verwendete Produkte' : lang === 'ES' ? 'Productos más utilizados' : lang === 'TR' ? 'Sık Kullanılan Ürünler' : lang === 'FR' ? 'Produits fréquemment utilisés' : 'Frequently Used Products'}</h2>
            <div className={styles.productGrid}>
              {relatedProducts.map((p: any) => {
                const pBlock = p.Language?.[lang]?.[0] || p.Language?.EN?.[0];
                return (
                  <Link key={p._id} href={`/${lang.toLowerCase()}/products/${p.slug}`} className={styles.productCard}>
                    {p.ProductThumbnail && (
                      <div className={styles.productImg}>
                        <Image src={p.ProductThumbnail} alt={pBlock?.ProductName || ''} fill sizes="200px" className={styles.img} />
                      </div>
                    )}
                    <span>{pBlock?.ProductName}</span>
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
