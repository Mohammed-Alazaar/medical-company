import type { Lang, Product, Article, Slide, IndustryCard, Industry, FAQ, Testimonial, CaseStudy, GlossaryTerm, NavProduct } from './types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3010';

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, {
    ...options,
    next: { revalidate: 60 }, // ISR: revalidate every 60 seconds
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });
  if (!res.ok) {
    throw new Error(`API error ${res.status} for ${path}`);
  }
  return res.json();
}

// ─── Home Page ───────────────────────────────────────────────────────────────

export async function getHomePageData(lang: Lang) {
  return apiFetch<{
    products: Product[];
    slides: Slide[];
    articles: Article[];
    industryCards: IndustryCard[];
  }>(`/api/home?lang=${lang}`);
}

// ─── Products ────────────────────────────────────────────────────────────────

export async function getNavProducts(lang: Lang): Promise<NavProduct[]> {
  return apiFetch<NavProduct[]>(`/api/nav-products?lang=${lang}`);
}

export async function getProducts(lang: Lang) {
  return apiFetch<{ products: Product[] }>(`/api/products?lang=${lang}`);
}

export async function getProductDetails(lang: Lang, productSlug: string) {
  return apiFetch<{ product: Product }>(`/api/products/${productSlug}?lang=${lang}`);
}

export async function getModelDetails(lang: Lang, productSlug: string, modelSlug: string) {
  return apiFetch<{ product: Product; model: Product['Models'][number] }>(
    `/api/products/${productSlug}/${modelSlug}?lang=${lang}`
  );
}

// ─── Articles ────────────────────────────────────────────────────────────────

export async function getArticles(lang: Lang, page = 1, category?: string) {
  const params = new URLSearchParams({ lang, page: String(page) });
  if (category) params.set('category', category);
  return apiFetch<{ articles: Article[]; totalPages: number; currentPage: number }>(
    `/api/articles?${params}`
  );
}

export async function getArticleBySlug(lang: Lang, slug: string) {
  return apiFetch<{ article: Article }>(`/api/articles/${slug}?lang=${lang}`);
}

// ─── Industries ──────────────────────────────────────────────────────────────

export async function getIndustries(lang: Lang) {
  return apiFetch<{ industries: Industry[] }>(`/api/industries?lang=${lang}`);
}

export async function getIndustryBySlug(lang: Lang, slug: string) {
  return apiFetch<{ industry: Industry; relatedProducts: Product[] }>(
    `/api/industries/${slug}?lang=${lang}`
  );
}

// ─── Downloads ───────────────────────────────────────────────────────────────

export async function getDownloads(lang: Lang) {
  return apiFetch<{ categories: any[]; products: Product[] }>(
    `/api/downloads?lang=${lang}`
  );
}

// ─── Knowledge Base ──────────────────────────────────────────────────────────

export async function getKnowledgeBase(lang: Lang) {
  return apiFetch<{ faqs: FAQ[]; categories: string[] }>(`/api/knowledge-base?lang=${lang}`);
}

// ─── Case Studies ────────────────────────────────────────────────────────────

export async function getCaseStudies(lang: Lang) {
  return apiFetch<{ caseStudies: CaseStudy[] }>(`/api/case-studies?lang=${lang}`);
}

export async function getCaseStudyBySlug(lang: Lang, slug: string) {
  return apiFetch<{ caseStudy: CaseStudy }>(`/api/case-studies/${slug}?lang=${lang}`);
}

// ─── Glossary ────────────────────────────────────────────────────────────────

export async function getGlossary(lang: Lang) {
  return apiFetch<{ terms: GlossaryTerm[]; categories: string[] }>(
    `/api/laboratory-glossary?lang=${lang}`
  );
}

// ─── Testimonials ────────────────────────────────────────────────────────────

export async function getTestimonials(lang: Lang) {
  return apiFetch<{ testimonials: Testimonial[] }>(`/api/testimonials?lang=${lang}`);
}

// ─── Support / Static ────────────────────────────────────────────────────────

export async function getSupport(lang: Lang) {
  return apiFetch<{ faqs: FAQ[] }>(`/api/support?lang=${lang}`);
}

// ─── Forms (POST) ────────────────────────────────────────────────────────────

export async function submitContactForm(data: Record<string, string>) {
  const res = await fetch(`${API_BASE}/submit-contactus`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to submit contact form');
  return res.json();
}

export async function submitWarrantyForm(data: Record<string, string>) {
  const res = await fetch(`${API_BASE}/submit-warranty`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to submit warranty form');
  return res.json();
}

export async function submitTechnicalService(data: Record<string, string>) {
  const res = await fetch(`${API_BASE}/technical-service`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to submit technical service form');
  return res.json();
}

export async function submitQuoteRequest(data: FormData) {
  const res = await fetch(`${API_BASE}/submit-quote`, {
    method: 'POST',
    body: data,
  });
  if (!res.ok) throw new Error('Failed to submit quote request');
  return res.json();
}

export async function submitDistributorApplication(data: FormData) {
  const res = await fetch(`${API_BASE}/submit-distributor-application`, {
    method: 'POST',
    body: data,
  });
  if (!res.ok) throw new Error('Failed to submit distributor application');
  return res.json();
}

export async function subscribeNewsletter(email: string, language: string) {
  const res = await fetch(`${API_BASE}/subscribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, language }),
  });
  if (!res.ok) throw new Error('Failed to subscribe');
  return res.json();
}
