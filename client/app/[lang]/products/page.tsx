import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { SUPPORTED_LANGS } from '@/lib/types';
import type { Lang } from '@/lib/types';
import { getProducts } from '@/lib/api';
import type { Product } from '@/lib/types';
import styles from './page.module.css';

interface Props { params: { lang: string } }

const headings: Record<Lang, string> = {
  EN: 'Our Products', DE: 'Unsere Produkte', ES: 'Nuestros Productos',
  TR: 'Ürünlerimiz', FR: 'Nos Produits',
};

const descriptions: Record<Lang, string> = {
  EN: 'High-quality laboratory equipment engineered for precision and reliability.',
  DE: 'Hochwertige Laborgeräte, die auf Präzision und Zuverlässigkeit ausgelegt sind.',
  ES: 'Equipos de laboratorio de alta calidad diseñados para precisión y fiabilidad.',
  TR: 'Hassasiyet ve güvenilirlik için tasarlanmış yüksek kaliteli laboratuvar ekipmanları.',
  FR: 'Équipements de laboratoire de haute qualité conçus pour la précision et la fiabilité.',
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = params.lang.toUpperCase() as Lang;
  return {
    title: `${headings[lang] || 'Products'} | DragLab`,
    description: descriptions[lang] || descriptions.EN,
  };
}

export default async function ProductsPage({ params }: Props) {
  const lang = params.lang.toUpperCase() as Lang;
  if (!SUPPORTED_LANGS.includes(lang)) notFound();

  const { products } = await getProducts(lang).catch(() => ({ products: [] as Product[] }));

  // Group by category
  const grouped: Record<string, Product[]> = {};
  for (const p of products) {
    const cat = p.ProductCategory || 'Other';
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(p);
  }

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div className={styles.heroInner}>
          <h1>{headings[lang]}</h1>
          <p>{descriptions[lang]}</p>
        </div>
      </div>

      <div className={styles.container}>
        {Object.keys(grouped).length === 0 ? (
          <p className={styles.empty}>No products available.</p>
        ) : Object.keys(grouped).length === 1 ? (
          // No categories — flat grid
          <div className={styles.grid}>
            {products.map((product) => {
              const block = product.Language?.[lang]?.[0] || product.Language?.EN?.[0];
              if (!block) return null;
              return (
                <Link key={product._id} href={`/${lang.toLowerCase()}/products/${product.slug}`} className={styles.card}>
                  <div className={styles.imgWrap}>
                    {(product.ProductThumbnail || product.ProductSketch) && (
                      <Image
                        src={product.ProductThumbnail || product.ProductSketch!}
                        alt={block.ProductName}
                        fill
                        sizes="(max-width: 768px) 100vw, 320px"
                        className={styles.img}
                      />
                    )}
                  </div>
                  <div className={styles.info}>
                    <h2>{block.ProductName}</h2>
                    {block.ProductNameDesc && <p>{block.ProductNameDesc}</p>}
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          // Grouped by category
          Object.entries(grouped).map(([category, items]) => (
            <section key={category} className={styles.section}>
              <h2 className={styles.categoryTitle}>{category}</h2>
              <div className={styles.grid}>
                {items.map((product) => {
                  const block = product.Language?.[lang]?.[0] || product.Language?.EN?.[0];
                  if (!block) return null;
                  return (
                    <Link key={product._id} href={`/${lang.toLowerCase()}/products/${product.slug}`} className={styles.card}>
                      <div className={styles.imgWrap}>
                        {(product.ProductThumbnail || product.ProductSketch) && (
                          <Image
                            src={product.ProductThumbnail || product.ProductSketch!}
                            alt={block.ProductName}
                            fill
                            sizes="(max-width: 768px) 100vw, 320px"
                            className={styles.img}
                          />
                        )}
                      </div>
                      <div className={styles.info}>
                        <h3>{block.ProductName}</h3>
                        {block.ProductNameDesc && <p>{block.ProductNameDesc}</p>}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
