import Link from 'next/link';
import Image from 'next/image';
import type { Lang, Product } from '@/lib/types';
import styles from './HomeProducts.module.css';

const headings: Record<Lang, string> = {
  EN: 'Featured Products', DE: 'Empfohlene Produkte', ES: 'Productos Destacados',
  TR: 'Öne Çıkan Ürünler', FR: 'Produits en Vedette',
};

interface Props { products: Product[]; lang: Lang }

export default function HomeProducts({ products, lang }: Props) {
  if (!products.length) return null;

  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <h2 className={styles.heading}>{headings[lang]}</h2>
        <div className={styles.grid}>
          {products.map((product) => {
            const block = product.Language?.[lang]?.[0] || product.Language?.EN?.[0];
            if (!block) return null;
            return (
              <Link
                key={product._id}
                href={`/${lang.toLowerCase()}/products/${product.slug}`}
                className={styles.card}
              >
                <div className={styles.imageWrap}>
                  {(product.ProductThumbnail || product.ProductSketch) && (
                    <Image
                      src={product.ProductThumbnail || product.ProductSketch!}
                      alt={block.ProductName}
                      fill
                      sizes="(max-width: 768px) 100vw, 280px"
                      className={styles.image}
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
      </div>
    </section>
  );
}
