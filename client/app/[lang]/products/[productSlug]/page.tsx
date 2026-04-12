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
      title: block?.ProductName ? `${block.ProductName} | [YOUR BRAND NAME]` : '[YOUR BRAND NAME]',
      description: block?.ProductNameDesc || '',
    };
  } catch {
    return { title: '[YOUR BRAND NAME]' };
  }
}

const modelLabels: Record<Lang, string> = { EN: 'Models', DE: 'Modelle', ES: 'Modelos', TR: 'Modeller', FR: 'Modèles' };
const breadHome: Record<Lang, string> = { EN: 'Home', DE: 'Startseite', ES: 'Inicio', TR: 'Ana Sayfa', FR: 'Accueil' };
const productsLabel: Record<Lang, string> = { EN: 'Products', DE: 'Produkte', ES: 'Productos', TR: 'Ürünler', FR: 'Produits' };
const codeLabel: Record<Lang, string> = { EN: 'Code', DE: 'Code', ES: 'Código', TR: 'Kod', FR: 'Code' };
const sizesLabel: Record<Lang, string> = { EN: 'Sizes', DE: 'Größen', ES: 'Tamaños', TR: 'Boyutlar', FR: 'Tailles' };
const quoteLabel: Record<Lang, string> = { EN: 'Request a Quote', DE: 'Angebot anfordern', ES: 'Solicitar Cotización', TR: 'Teklif İste', FR: 'Demander un Devis' };

export default async function ProductPage({ params }: Props) {
  const lang = params.lang.toUpperCase() as Lang;
  if (!SUPPORTED_LANGS.includes(lang)) notFound();

  let product: any;
  try {
    ({ product } = await getProductDetails(lang, params.productSlug));
  } catch {
    notFound();
  }

  const block = product.Language?.[lang]?.[0] || product.Language?.EN?.[0];
  if (!block) notFound();

  const publishedModels = (product.Models || []).filter(
    (m: any) => m?.Language?.[lang]?.[0]?.publish === true || m?.Language?.EN?.[0]?.publish === true
  );

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* Breadcrumb */}
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link href={`/${lang.toLowerCase()}`}>{breadHome[lang]}</Link>
          <span aria-hidden>›</span>
          <Link href={`/${lang.toLowerCase()}/products`}>{productsLabel[lang]}</Link>
          <span aria-hidden>›</span>
          <span>{block.ProductName}</span>
        </nav>

        {/* Hero */}
        <div className={styles.hero}>
          <div className={styles.gallery}>
            {product.ProductSketch && (
              <div className={styles.mainImg}>
                <Image src={product.ProductSketch} alt={block.ProductName} fill sizes="(max-width:768px) 100vw, 500px" className={styles.img} priority />
              </div>
            )}
            {(product.ProductPhotos || []).slice(0, 4).map((photo: string, i: number) => (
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
                    {block.Applications!.map((app: string, i: number) => <li key={i}>{app}</li>)}
                  </ul>
                )}
              </div>
            )}
            <Link href={`/${lang.toLowerCase()}/request-a-quote?product=${encodeURIComponent(block.ProductName)}`} className={styles.quoteBtn}>
              {quoteLabel[lang]}
            </Link>
          </div>
        </div>

        {/* Models */}
        {publishedModels.length > 0 && (
          <section className={styles.models}>
            <h2>{modelLabels[lang]}</h2>
            <div className={styles.modelsGrid}>
              {publishedModels.map((model: any) => {
                const mBlock = model.Language?.[lang]?.[0] || model.Language?.EN?.[0];
                if (!mBlock) return null;
                return (
                  <Link key={model.slug} href={`/${lang.toLowerCase()}/products/${product.slug}/${model.slug}`} className={styles.modelCard}>
                    {model.ModelThumbnail && (
                      <div className={styles.modelImg}>
                        <Image src={model.ModelThumbnail} alt={mBlock.ModelName} fill className={styles.img} sizes="200px" />
                      </div>
                    )}
                    <div className={styles.modelInfo}>
                      <span className={styles.modelName}>{mBlock.ModelName}</span>
                      {mBlock.ModelNameDesc && <span className={styles.modelDesc}>{mBlock.ModelNameDesc}</span>}
                      {model.productCode && (
                        <span className={styles.modelCode}>{codeLabel[lang]}: {model.productCode}</span>
                      )}
                      {model.availableSizes && (
                        <span className={styles.modelSizes}>{sizesLabel[lang]}: {model.availableSizes}</span>
                      )}
                    </div>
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
