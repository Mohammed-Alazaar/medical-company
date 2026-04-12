import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { SUPPORTED_LANGS } from '@/lib/types';
import type { Lang } from '@/lib/types';
import { getModelDetails } from '@/lib/api';
import styles from './page.module.css';

interface Props { params: { lang: string; productSlug: string; modelSlug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = params.lang.toUpperCase() as Lang;
  try {
    const { model } = await getModelDetails(lang, params.productSlug, params.modelSlug);
    const block = model.Language?.[lang]?.[0] || model.Language?.EN?.[0];
    return { title: block?.ModelName ? `${block.ModelName} | [YOUR BRAND NAME]` : '[YOUR BRAND NAME]' };
  } catch {
    return { title: '[YOUR BRAND NAME]' };
  }
}

export default async function ModelPage({ params }: Props) {
  const lang = params.lang.toUpperCase() as Lang;
  if (!SUPPORTED_LANGS.includes(lang)) notFound();

  let product: any, model: any;
  try {
    ({ product, model } = await getModelDetails(lang, params.productSlug, params.modelSlug));
  } catch {
    notFound();
  }

  const productBlock = product.Language?.[lang]?.[0] || product.Language?.EN?.[0];
  const modelBlock = model.Language?.[lang]?.[0] || model.Language?.EN?.[0];
  if (!modelBlock) notFound();

  const specs: Array<{ key: string; value: string }> = modelBlock.technicalSpecifications || [];
  const downloads: Array<{ label: string; url: string }> = modelBlock.downloads || [];

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* Breadcrumb */}
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link href={`/${lang.toLowerCase()}`}>Home</Link>
          <span aria-hidden>›</span>
          <Link href={`/${lang.toLowerCase()}/products/${product.slug}`}>{productBlock?.ProductName}</Link>
          <span aria-hidden>›</span>
          <span>{modelBlock.ModelName}</span>
        </nav>

        <div className={styles.hero}>
          {/* Gallery */}
          <div className={styles.gallery}>
            {model.ModelThumbnail && (
              <div className={styles.mainImg}>
                <Image src={model.ModelThumbnail} alt={modelBlock.ModelName} fill priority sizes="(max-width:768px) 100vw, 500px" className={styles.img} />
              </div>
            )}
            {(model.ModelPhotos || []).slice(0, 3).map((photo: string, i: number) => (
              <div key={i} className={styles.thumbImg}>
                <Image src={photo} alt={`${modelBlock.ModelName} ${i + 1}`} fill sizes="120px" className={styles.img} />
              </div>
            ))}
          </div>

          {/* Info */}
          <div className={styles.info}>
            <h1>{modelBlock.ModelName}</h1>
            {productBlock?.ProductName && (
              <p className={styles.productName}>{productBlock.ProductName}</p>
            )}
            {(model.productCode || model.availableSizes) && (
              <div className={styles.catalogueInfo}>
                {model.productCode && (
                  <span className={styles.catalogueCode}>
                    {lang === 'DE' ? 'Code' : lang === 'ES' ? 'Código' : lang === 'TR' ? 'Kod' : lang === 'FR' ? 'Code' : 'Code'}: <strong>{model.productCode}</strong>
                  </span>
                )}
                {model.availableSizes && (
                  <span className={styles.catalogueSizes}>
                    {lang === 'DE' ? 'Größen' : lang === 'ES' ? 'Tamaños' : lang === 'TR' ? 'Boyutlar' : lang === 'FR' ? 'Tailles' : 'Sizes'}: <strong>{model.availableSizes}</strong>
                  </span>
                )}
              </div>
            )}
            {(modelBlock.ModelDesc || modelBlock.Desc) && (
              <div className={styles.desc} dangerouslySetInnerHTML={{ __html: modelBlock.ModelDesc || modelBlock.Desc }} />
            )}

            {downloads.length > 0 && (
              <div className={styles.downloads}>
                <h3>{lang === 'DE' ? 'Downloads' : lang === 'ES' ? 'Descargas' : lang === 'TR' ? 'İndirmeler' : lang === 'FR' ? 'Téléchargements' : 'Downloads'}</h3>
                <ul>
                  {downloads.map((d, i) => (
                    <li key={i}>
                      <a href={d.url} target="_blank" rel="noopener noreferrer" className={styles.downloadLink}>
                        📄 {d.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <Link
              href={`/${lang.toLowerCase()}/request-a-quote?product=${encodeURIComponent(productBlock?.ProductName || '')}&model=${encodeURIComponent(modelBlock.ModelName)}`}
              className={styles.quoteBtn}
            >
              {lang === 'DE' ? 'Angebot anfordern' : lang === 'ES' ? 'Solicitar Cotización' : lang === 'TR' ? 'Teklif İste' : lang === 'FR' ? 'Demander un Devis' : 'Request a Quote'}
            </Link>
          </div>
        </div>

        {/* Technical Specifications */}
        {specs.length > 0 && (
          <section className={styles.specs}>
            <h2>{lang === 'DE' ? 'Technische Daten' : lang === 'ES' ? 'Especificaciones Técnicas' : lang === 'TR' ? 'Teknik Özellikler' : lang === 'FR' ? 'Spécifications Techniques' : 'Technical Specifications'}</h2>
            <table className={styles.table}>
              <tbody>
                {specs.map((spec, i) => (
                  <tr key={i} className={i % 2 === 0 ? styles.even : ''}>
                    <td className={styles.specKey}>{spec.key}</td>
                    <td className={styles.specValue}>{spec.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {/* Back link */}
        <Link href={`/${lang.toLowerCase()}/products/${product.slug}`} className={styles.backLink}>
          ← {lang === 'DE' ? 'Zurück zu' : lang === 'ES' ? 'Volver a' : lang === 'TR' ? 'Geri dön' : lang === 'FR' ? 'Retour à' : 'Back to'} {productBlock?.ProductName}
        </Link>
      </div>
    </div>
  );
}
