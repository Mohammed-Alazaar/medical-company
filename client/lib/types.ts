export type Lang = 'EN' | 'ES' | 'DE' | 'TR' | 'FR';

export const SUPPORTED_LANGS: Lang[] = ['EN', 'ES', 'DE', 'TR', 'FR'];

export interface ProductLangBlock {
  ProductName: string;
  ProductDesc: string;
  ProductNameDesc: string;
  ApplicationsIntro?: string;
  Applications?: string[];
  Features?: string;
  FeaturedIndustries?: string[];
  RelatedProducts?: string[];
  publish: boolean;
}

export interface ModelLangBlock {
  ModelName: string;
  Desc?: string;
  technicalSpecifications?: Array<{ key: string; value: string }>;
  downloads?: Array<{ label: string; url: string }>;
  publish?: boolean;
}

export interface ProductModel {
  _id: string;
  slug: string;
  ModelThumbnail?: string;
  ModelPhotos?: string[];
  modelcapacity?: string;
  industrySlugs?: string[];
  productCode?: string;
  availableSizes?: string;
  Language: Partial<Record<Lang, ModelLangBlock[]>>;
  tags?: Partial<Record<Lang, string[]>>;
}

export interface Product {
  _id: string;
  slug: string;
  ProductSketch?: string;
  ProductThumbnail?: string;
  ProductPhotos?: string[];
  categorySlug?: string;
  Language: Partial<Record<Lang, ProductLangBlock[]>>;
  Models: ProductModel[];
  displayName?: string;
  displayDesc?: string;
}

export interface ProductCategory {
  _id: string;
  slug: string;
  name: Partial<Record<Lang, string>>;
  description: Partial<Record<Lang, string>>;
  sortOrder: number;
}

export interface ArticleLangBlock {
  title: string;
  slug: string;
  body: string;
  summary: string;
  tags: string[];
  status: 'draft' | 'published';
  publishedAt?: string;
}

export interface Article {
  _id: string;
  thumbnail?: string;
  author?: string;
  category: string;
  translations: Partial<Record<string, ArticleLangBlock>>;
}

export interface Slide {
  _id: string;
  image?: string;
  title: string;
  desc: string;
  buttonLabel: string;
  buttonLink: string;
}

export interface IndustryCard {
  slug: string;
  image: string;
  title: string;
  description: string;
}

export interface Industry {
  _id: string;
  slug: string;
  sharedImages?: { slideImage?: string; introImage?: string };
  Language: Partial<Record<Lang, Array<{
    slideTitle: string;
    slideSubTitle?: string;
    slideDesc: string;
    introTitle?: string;
    introDesc?: string;
    features?: Array<{ FeatureName: string; FeatureDesc: string; FeatureImage?: string }>;
  }>>>;
  frequentlyUsedProducts?: Partial<Record<Lang, Array<{ productId: string; text: string }>>>;
  isDraft?: boolean;
}

export interface FAQ {
  _id: string;
  question: Partial<Record<Lang, string>>;
  answer: Partial<Record<Lang, string>>;
  category?: string;
}

export interface Testimonial {
  _id: string;
  name: string;
  company?: string;
  role?: string;
  content: Partial<Record<Lang, string>>;
  rating?: number;
  avatar?: string;
}

export interface CaseStudy {
  _id: string;
  slug: string;
  thumbnail?: string;
  translations: Partial<Record<string, { title: string; summary: string; body: string; status: string }>>;
}

export interface GlossaryTerm {
  _id: string;
  slug: string;
  term: Partial<Record<Lang, string>>;
  definition: Partial<Record<Lang, string>>;
  category?: string;
}

export interface NavProduct {
  _id: string;
  slug: string;
  ProductSketch?: string;
  displayName: string;
  displayDesc: string;
  Models: Array<{ slug: string; Language: Partial<Record<Lang, ModelLangBlock[]>> }>;
}

export interface HomePageData {
  products: Product[];
  slides: Slide[];
  articles: Article[];
  industryCards: IndustryCard[];
  navProducts: NavProduct[];
}
