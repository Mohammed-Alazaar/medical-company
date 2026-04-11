'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import styles from './page.module.css';

interface ProductResult {
  _id: string;
  slug: string;
  Language?: any;
  ProductThumbnail?: string;
  ProductSketch?: string;
}

interface ArticleResult {
  _id: string;
  thumbnail?: string;
  category?: string;
  translations?: any;
}

interface SearchResults {
  products: ProductResult[];
  articles: ArticleResult[];
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3010';

function SearchContent() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get('q') || '';
  const initialLang = (searchParams.get('lang') || 'EN').toUpperCase();

  const [query, setQuery] = useState(initialQ);
  const [lang] = useState(initialLang);
  const [results, setResults] = useState<SearchResults | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    if (initialQ) {
      doSearch(initialQ);
    }
  }, []);

  async function doSearch(q: string) {
    if (!q.trim()) return;
    setLoading(true);
    setSearched(false);
    try {
      const res = await fetch(`${API_BASE}/api/search?q=${encodeURIComponent(q)}&lang=${lang}`);
      const data = await res.json();
      setResults(data.results || { products: [], articles: [] });
    } catch {
      setResults({ products: [], articles: [] });
    } finally {
      setLoading(false);
      setSearched(true);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    doSearch(query);
  }

  const ll = lang.toLowerCase();
  const total = (results?.products.length || 0) + (results?.articles.length || 0);

  const placeholder: Record<string, string> = {
    EN: 'Search products, articles…', DE: 'Produkte, Artikel suchen…',
    ES: 'Buscar productos, artículos…', TR: 'Ürün, makale ara…', FR: 'Rechercher produits, articles…',
  };
  const noResults: Record<string, string> = {
    EN: 'No results found for', DE: 'Keine Ergebnisse für', ES: 'No hay resultados para',
    TR: 'Sonuç bulunamadı:', FR: 'Aucun résultat pour',
  };

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <h1 className={styles.heading}>
          {lang === 'DE' ? 'Suche' : lang === 'ES' ? 'Búsqueda' : lang === 'TR' ? 'Arama' : lang === 'FR' ? 'Recherche' : 'Search'}
        </h1>

        {/* Search bar */}
        <form className={styles.searchBar} onSubmit={handleSubmit} role="search">
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder[lang] || placeholder.EN}
            className={styles.input}
            aria-label="Search"
          />
          <button type="submit" className={styles.searchBtn} disabled={loading}>
            {loading ? '…' : '🔍'}
          </button>
        </form>

        {/* Results count */}
        {searched && !loading && (
          <p className={styles.resultCount}>
            {total > 0
              ? `${total} ${lang === 'DE' ? 'Ergebnis(se)' : lang === 'ES' ? 'resultado(s)' : lang === 'TR' ? 'sonuç' : lang === 'FR' ? 'résultat(s)' : 'result(s)'} for "${query}"`
              : `${noResults[lang] || noResults.EN} "${query}"`}
          </p>
        )}

        {/* Product results */}
        {(results?.products.length || 0) > 0 && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>
              {lang === 'DE' ? 'Produkte' : lang === 'ES' ? 'Productos' : lang === 'TR' ? 'Ürünler' : lang === 'FR' ? 'Produits' : 'Products'}
            </h2>
            <div className={styles.productGrid}>
              {results!.products.map((p) => {
                const block = p.Language?.[lang]?.[0] || p.Language?.EN?.[0];
                return (
                  <Link key={p._id} href={`/${ll}/products/${p.slug}`} className={styles.productCard}>
                    <div className={styles.productImg}>
                      {(p.ProductThumbnail || p.ProductSketch) && (
                        <Image
                          src={p.ProductThumbnail || p.ProductSketch!}
                          alt={block?.ProductName || p.slug}
                          fill
                          sizes="120px"
                          className={styles.img}
                        />
                      )}
                    </div>
                    <div>
                      <strong>{block?.ProductName || p.slug}</strong>
                      {block?.ProductNameDesc && <p>{block.ProductNameDesc}</p>}
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Article results */}
        {(results?.articles.length || 0) > 0 && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>
              {lang === 'DE' ? 'Artikel' : lang === 'ES' ? 'Artículos' : lang === 'TR' ? 'Makaleler' : lang === 'FR' ? 'Articles' : 'Articles'}
            </h2>
            <div className={styles.articleList}>
              {results!.articles.map((a) => {
                const tr = a.translations?.[ll] || a.translations?.en;
                if (!tr) return null;
                return (
                  <Link key={a._id} href={`/${ll}/articles/${tr.slug}`} className={styles.articleCard}>
                    {a.thumbnail && (
                      <div className={styles.articleImg}>
                        <Image src={a.thumbnail} alt={tr.title} fill sizes="80px" className={styles.img} />
                      </div>
                    )}
                    <div>
                      {a.category && <span className={styles.category}>{a.category}</span>}
                      <strong>{tr.title}</strong>
                      {tr.summary && <p>{tr.summary}</p>}
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* No results */}
        {searched && !loading && total === 0 && (
          <div className={styles.noResults}>
            <p>🔍</p>
            <p>{noResults[lang] || noResults.EN} &ldquo;{query}&rdquo;</p>
            <p className={styles.hint}>
              {lang === 'DE' ? 'Versuchen Sie andere Suchbegriffe.' : lang === 'ES' ? 'Intente con otros términos.' : lang === 'TR' ? 'Farklı anahtar kelimeler deneyin.' : lang === 'FR' ? 'Essayez d\'autres termes.' : 'Try different search terms.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense>
      <SearchContent />
    </Suspense>
  );
}
