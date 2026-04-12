'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import type { Lang, Product } from '@/lib/types';
import { getProducts, submitQuoteRequest } from '@/lib/api';
import styles from '../forms.module.css';
import css from './quote.module.css';

const L: Record<string, Record<Lang, string>> = {
  heading:      { EN: 'Request a Quote', DE: 'Angebot anfragen', ES: 'Solicitar Cotización', TR: 'Teklif Al', FR: 'Demander un Devis' },
  secProducts:  { EN: 'Select Products', DE: 'Produkte auswählen', ES: 'Seleccionar Productos', TR: 'Ürün Seçin', FR: 'Sélectionner des Produits' },
  secHint:      { EN: 'Click a product to view its models. Multiple selections allowed.', DE: 'Klicken Sie auf ein Produkt, um Modelle anzuzeigen.', ES: 'Haga clic en un producto para ver sus modelos.', TR: 'Modelleri görmek için bir ürüne tıklayın.', FR: 'Cliquez sur un produit pour voir ses modèles.' },
  models:       { EN: 'models', DE: 'Modelle', ES: 'modelos', TR: 'model', FR: 'modèles' },
  qty:          { EN: 'Qty', DE: 'Menge', ES: 'Cant.', TR: 'Adet', FR: 'Qté' },
  company:      { EN: 'Company Name', DE: 'Firmenname', ES: 'Nombre de Empresa', TR: 'Şirket Adı', FR: "Nom de l'Entreprise" },
  contact:      { EN: 'Contact Name', DE: 'Kontaktperson', ES: 'Nombre de Contacto', TR: 'İletişim Kişisi', FR: 'Nom du Contact' },
  email:        { EN: 'Email', DE: 'E-Mail', ES: 'Correo', TR: 'E-posta', FR: 'Email' },
  phone:        { EN: 'Phone', DE: 'Telefon', ES: 'Teléfono', TR: 'Telefon', FR: 'Téléphone' },
  country:      { EN: 'Country', DE: 'Land', ES: 'País', TR: 'Ülke', FR: 'Pays' },
  industry:     { EN: 'Industry', DE: 'Branche', ES: 'Industria', TR: 'Sektör', FR: 'Secteur' },
  message:      { EN: 'Additional Information', DE: 'Zusätzliche Informationen', ES: 'Información Adicional', TR: 'Ek Bilgiler', FR: 'Informations Supplémentaires' },
  submit:       { EN: 'Request Quote', DE: 'Angebot anfordern', ES: 'Solicitar Cotización', TR: 'Teklif İste', FR: 'Demander Devis' },
  success:      { EN: 'Your quote request has been submitted. We will contact you shortly.', DE: 'Ihre Anfrage wurde übermittelt.', ES: 'Su solicitud ha sido enviada.', TR: 'Talebiniz iletildi.', FR: 'Votre demande a été soumise.' },
  error:        { EN: 'Something went wrong.', DE: 'Fehler.', ES: 'Error.', TR: 'Hata.', FR: 'Erreur.' },
  loadingProds: { EN: 'Loading products…', DE: 'Produkte werden geladen…', ES: 'Cargando productos…', TR: 'Ürünler yükleniyor…', FR: 'Chargement des produits…' },
};
function t(key: string, lang: Lang) { return L[key]?.[lang] || L[key]?.EN || key; }

function productName(p: Product, lang: Lang): string {
  return p.Language?.[lang]?.[0]?.ProductName || p.Language?.EN?.[0]?.ProductName || p.slug;
}
function modelName(m: Product['Models'][number], lang: Lang): string {
  return m.Language?.[lang]?.[0]?.ModelName || m.Language?.EN?.[0]?.ModelName || m.slug;
}

export default function QuotePage() {
  const params = useParams();
  const lang = ((params.lang as string) || 'EN').toUpperCase() as Lang;

  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProds, setLoadingProds] = useState(true);

  // selectedProductSlugs: which product cards are toggled on
  const [selectedProductSlugs, setSelectedProductSlugs] = useState<Set<string>>(new Set());
  // selectedModelSlugs: productSlug → set of selected model slugs
  const [selectedModelSlugs, setSelectedModelSlugs] = useState<Map<string, Set<string>>>(new Map());
  // modelQtys: modelSlug → quantity
  const [modelQtys, setModelQtys] = useState<Map<string, number>>(new Map());

  const [form, setForm] = useState({ companyName: '', contactName: '', email: '', phone: '', country: '', industry: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  useEffect(() => {
    getProducts(lang)
      .then(({ products: fetched }) => {
        setProducts(fetched);

        // Pre-select from URL params (e.g. ?product=slug&model=slug)
        const sp = new URLSearchParams(window.location.search);
        const preProduct = sp.get('product');
        const preModel = sp.get('model');
        if (preProduct) {
          setSelectedProductSlugs(new Set([preProduct]));
          if (preModel) {
            setSelectedModelSlugs(new Map([[preProduct, new Set([preModel])]]));
            setModelQtys(new Map([[preModel, 1]]));
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoadingProds(false));
  }, [lang]);

  function toggleProduct(slug: string) {
    setSelectedProductSlugs(prev => {
      const next = new Set(prev);
      if (next.has(slug)) {
        next.delete(slug);
        // clear model selections for this product
        setSelectedModelSlugs(m => { const n = new Map(m); n.delete(slug); return n; });
      } else {
        next.add(slug);
      }
      return next;
    });
  }

  function toggleModel(productSlug: string, mSlug: string) {
    setSelectedModelSlugs(prev => {
      const next = new Map(prev);
      const set = new Set(next.get(productSlug) || []);
      if (set.has(mSlug)) {
        set.delete(mSlug);
      } else {
        set.add(mSlug);
        setModelQtys(q => new Map(q).set(mSlug, q.get(mSlug) ?? 1));
      }
      next.set(productSlug, set);
      return next;
    });
  }

  function setQty(mSlug: string, val: string) {
    const n = Math.max(1, parseInt(val, 10) || 1);
    setModelQtys(prev => new Map(prev).set(mSlug, n));
  }

  function update(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('loading');
    try {
      const fd = new FormData();
      Object.entries({ ...form, lang }).forEach(([k, v]) => fd.append(k, v));

      for (const productSlug of Array.from(selectedProductSlugs)) {
        const prod = products.find(p => p.slug === productSlug);
        if (!prod) continue;
        fd.append('selectedProducts[]', productName(prod, lang));

        const mSlugs = selectedModelSlugs.get(productSlug) || new Set<string>();
        for (const mSlug of Array.from(mSlugs)) {
          const m = prod.Models.find(x => x.slug === mSlug);
          const mName = m ? modelName(m, lang) : mSlug;
          fd.append('selectedModels[]', mName);
          fd.append('selectedModelQtys[]', String(modelQtys.get(mSlug) ?? 1));
        }
      }

      await submitQuoteRequest(fd);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }

  const selectedProductsList = products.filter(p => selectedProductSlugs.has(p.slug));

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <h1 className={styles.heading}>{t('heading', lang)}</h1>

        {status === 'success' ? (
          <div className={styles.success}>{t('success', lang)}</div>
        ) : (
          <form className={styles.form} onSubmit={handleSubmit}>

            {/* ── Product Selection ── */}
            <div>
              <p className={css.sectionTitle}>{t('secProducts', lang)}</p>
              <p className={css.sectionHint}>{t('secHint', lang)}</p>

              {loadingProds ? (
                <p className={css.loadingText}>{t('loadingProds', lang)}</p>
              ) : (
                <div className={css.products}>
                  {products.map(prod => {
                    const name = productName(prod, lang);
                    const isSelected = selectedProductSlugs.has(prod.slug);
                    return (
                      <div
                        key={prod.slug}
                        className={`${css.prodCard}${isSelected ? ' ' + css.selected : ''}`}
                        onClick={() => toggleProduct(prod.slug)}
                        role="checkbox"
                        aria-checked={isSelected}
                        tabIndex={0}
                        onKeyDown={ev => ev.key === 'Enter' || ev.key === ' ' ? toggleProduct(prod.slug) : undefined}
                      >
                        <div className={css.prodImg}>
                          {prod.ProductThumbnail
                            ? <img src={prod.ProductThumbnail} alt={name} loading="lazy" />
                            : <div className={css.prodNoImg} />}
                        </div>
                        <p className={css.prodName}>{name}</p>
                        {(prod.Models?.length ?? 0) > 0 && (
                          <span className={css.prodCount}>{prod.Models.length} {t('models', lang)}</span>
                        )}
                        <span className={css.tick}>✓</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* ── Model Panels for selected products ── */}
              {selectedProductsList.length > 0 && (
                <div className={css.modelPanels}>
                  {selectedProductsList.map(prod => (
                    <div key={prod.slug} className={css.modelPanel}>
                      <div className={css.modelPanelHeader}>{productName(prod, lang)}</div>
                      <div className={css.modelList}>
                        {(prod.Models ?? []).map(m => {
                          const mName = modelName(m, lang);
                          const isChecked = selectedModelSlugs.get(prod.slug)?.has(m.slug) ?? false;
                          return (
                            <label key={m.slug} className={css.modelItem}>
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => toggleModel(prod.slug, m.slug)}
                              />
                              <span className={css.modelLabel}>
                                {mName}{m.modelcapacity ? ` — ${m.modelcapacity}` : ''}
                              </span>
                              {isChecked && (
                                <input
                                  type="number"
                                  min={1}
                                  className={css.modelQty}
                                  value={modelQtys.get(m.slug) ?? 1}
                                  onChange={ev => setQty(m.slug, ev.target.value)}
                                  onClick={ev => ev.stopPropagation()}
                                  aria-label={t('qty', lang)}
                                />
                              )}
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* ── Customer Info ── */}
            <div className={styles.row}>
              <div className={styles.field}><label>{t('company', lang)} *</label><input name="companyName" type="text" value={form.companyName} onChange={update} required /></div>
              <div className={styles.field}><label>{t('contact', lang)}</label><input name="contactName" type="text" value={form.contactName} onChange={update} /></div>
            </div>
            <div className={styles.row}>
              <div className={styles.field}><label>{t('email', lang)} *</label><input name="email" type="email" value={form.email} onChange={update} required /></div>
              <div className={styles.field}><label>{t('phone', lang)}</label><input name="phone" type="tel" value={form.phone} onChange={update} /></div>
            </div>
            <div className={styles.row}>
              <div className={styles.field}><label>{t('country', lang)} *</label><input name="country" type="text" value={form.country} onChange={update} required /></div>
              <div className={styles.field}><label>{t('industry', lang)}</label><input name="industry" type="text" value={form.industry} onChange={update} /></div>
            </div>
            <div className={styles.field}><label>{t('message', lang)}</label><textarea name="message" rows={4} value={form.message} onChange={update} /></div>

            {status === 'error' && <p className={styles.errorMsg}>{t('error', lang)}</p>}
            <button type="submit" className={styles.btn} disabled={status === 'loading'}>
              {status === 'loading' ? '…' : t('submit', lang)}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
