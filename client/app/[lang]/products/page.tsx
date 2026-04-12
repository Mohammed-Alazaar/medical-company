import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { SUPPORTED_LANGS } from '@/lib/types';
import type { Lang, Product, ProductCategory } from '@/lib/types';
import { getProducts } from '@/lib/api';
import styles from './page.module.css';

interface Props { params: { lang: string } }

const headings: Record<Lang, string> = {
  EN: 'Our Products', DE: 'Unsere Produkte', ES: 'Nuestros Productos',
  TR: 'Ürünlerimiz', FR: 'Nos Produits',
};

const descriptions: Record<Lang, string> = {
  EN: 'High-quality surgical instruments engineered for precision, durability, and performance. ISO 9001 · ISO 13485 · CE Marked.',
  DE: 'Hochwertige chirurgische Instrumente, gefertigt für Präzision, Langlebigkeit und Leistung. ISO 9001 · ISO 13485 · CE-zertifiziert.',
  ES: 'Instrumentos quirúrgicos de alta calidad diseñados para precisión, durabilidad y rendimiento. ISO 9001 · ISO 13485 · Marcado CE.',
  TR: 'Hassasiyet, dayanıklılık ve performans için tasarlanmış yüksek kaliteli cerrahi aletler. ISO 9001 · ISO 13485 · CE işaretli.',
  FR: 'Instruments chirurgicaux de haute qualité conçus pour la précision, la durabilité et la performance. ISO 9001 · ISO 13485 · Marquage CE.',
};

const uncategorized: Record<Lang, string> = {
  EN: 'Other', DE: 'Sonstige', ES: 'Otros', TR: 'Diğer', FR: 'Autres',
};

const jumpToLabel: Record<Lang, string> = {
  EN: 'Jump to category', DE: 'Zur Kategorie', ES: 'Ir a categoría', TR: 'Kategoriye git', FR: 'Aller à la catégorie',
};

const modelsLabel: Record<Lang, string> = {
  EN: 'models', DE: 'Modelle', ES: 'modelos', TR: 'model', FR: 'modèles',
};

async function getCategories(): Promise<ProductCategory[]> {
  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3010';
  try {
    const res = await fetch(`${apiBase}/api/product-categories`, { next: { revalidate: 300 } });
    const data = await res.json();
    return data.categories || [];
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = params.lang.toUpperCase() as Lang;
  return {
    title: `${headings[lang] || 'Products'} | [YOUR BRAND NAME]`,
    description: descriptions[lang] || descriptions.EN,
  };
}

export default async function ProductsPage({ params }: Props) {
  const lang = params.lang.toUpperCase() as Lang;
  if (!SUPPORTED_LANGS.includes(lang)) notFound();

  const [{ products }, categories] = await Promise.all([
    getProducts(lang).catch(() => ({ products: [] as Product[] })),
    getCategories(),
  ]);

  // Build category name lookup
  const catNameMap: Record<string, string> = {};
  for (const cat of categories) {
    catNameMap[cat.slug] = cat.name?.[lang] || cat.name?.EN || cat.slug;
  }

  // Group products by categorySlug
  const grouped: Record<string, Product[]> = {};
  for (const p of products) {
    const key = p.categorySlug || '__none__';
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(p);
  }

  // Sort groups: known categories first (by sortOrder from API), then uncategorized
  const sortedKeys = [
    ...categories.map(c => c.slug).filter(s => grouped[s]),
    ...(grouped['__none__'] ? ['__none__'] : []),
  ];

  const hasCategories = sortedKeys.length > 1 || (sortedKeys.length === 1 && sortedKeys[0] !== '__none__');

  function catLabel(key: string) {
    return key === '__none__' ? uncategorized[lang] : (catNameMap[key] || key);
  }

  function ProductCard({ product }: { product: Product }) {
    const block = product.Language?.[lang]?.[0] || product.Language?.EN?.[0];
    if (!block) return null;
    const modelCount = (product.Models ?? []).filter(
      (m: any) => m?.Language?.[lang]?.[0]?.publish === true || m?.Language?.EN?.[0]?.publish === true
    ).length;
    return (
      <Link href={`/${lang.toLowerCase()}/products/${product.slug}`} className={styles.card}>
        <div className={styles.imgWrap}>
          {(product.ProductThumbnail || product.ProductSketch) && (
            <Image
              src={product.ProductThumbnail || product.ProductSketch!}
              alt={block.ProductName}
              fill
              sizes="(max-width: 768px) 100vw, 280px"
              className={styles.img}
            />
          )}
        </div>
        <div className={styles.info}>
          <h2>{block.ProductName}</h2>
          {block.ProductNameDesc && <p>{block.ProductNameDesc}</p>}
          {modelCount > 0 && (
            <span className={styles.modelCount}>{modelCount} {modelsLabel[lang]}</span>
          )}
        </div>
      </Link>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div className={styles.heroInner}>
          <h1>{headings[lang]}</h1>
          <p>{descriptions[lang]}</p>
        </div>
      </div>

      {/* Category quick-nav */}
      {hasCategories && sortedKeys.length > 2 && (
        <div className={styles.catNav}>
          <div className={styles.catNavInner}>
            <span className={styles.catNavLabel}>{jumpToLabel[lang]}:</span>
            <div className={styles.catNavLinks}>
              {sortedKeys.map(key => (
                <a key={key} href={`#cat-${key}`} className={styles.catNavLink}>
                  {catLabel(key)}
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className={styles.container}>
        {products.length === 0 ? (
          <p className={styles.empty}>No products available.</p>
        ) : !hasCategories ? (
          <div className={styles.grid}>
            {products.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        ) : (
          sortedKeys.map(key => (
            <section key={key} id={`cat-${key}`} className={styles.section}>
              <div className={styles.categoryHeader}>
                <h2 className={styles.categoryTitle}>{catLabel(key)}</h2>
                <span className={styles.categoryCount}>{grouped[key].length}</span>
              </div>
              <div className={styles.grid}>
                {grouped[key].map(p => <ProductCard key={p._id} product={p} />)}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
