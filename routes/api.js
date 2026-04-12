/**
 * REST API routes — return JSON for the Next.js React frontend.
 * All routes are prefixed with /api/ (mounted in app.js as app.use('/api', apiRoutes))
 */
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

const Product = require('../models/product');
const Article = require('../models/articles');
const Slideshow = require('../models/slideshow');
const Industry = require('../models/IndustryPage');
const FAQ = require('../models/faq');
const Testimonial = require('../models/testimonial');
const CaseStudy = require('../models/caseStudy');
const Glossary = require('../models/glossary');
const GlossaryCategory = require('../models/GlossaryCategory');
const CatalogCategory = require('../models/CatalogCategory');
const ProductCategory = require('../models/ProductCategory');

const VALID_LANGS = new Set(['EN', 'ES', 'DE', 'TR', 'FR']);

function getLang(req) {
    const raw = (req.query.lang || 'EN').toUpperCase();
    return VALID_LANGS.has(raw) ? raw : 'EN';
}

// ─── Product Categories (public) ──────────────────────────────────────────────

router.get('/product-categories', async (req, res) => {
    try {
        const categories = await ProductCategory.find().sort({ sortOrder: 1, createdAt: 1 }).lean();
        res.json({ categories });
    } catch (err) {
        res.status(500).json({ categories: [] });
    }
});

// ─── Nav Products ─────────────────────────────────────────────────────────────

router.get('/nav-products', async (req, res) => {
    const lang = getLang(req);
    try {
        let navProducts = await Product.find({
            [`Language.${lang}`]: { $elemMatch: { publish: true } }
        })
            .select([
                'slug', 'ProductSketch',
                `Language.${lang}`, 'Language.EN',
                'Models.slug', `Models.Language.${lang}`, 'Models.Language.EN',
            ])
            .lean();

        navProducts = navProducts.map(p => {
            const cur = p?.Language?.[lang]?.[0] || {};
            const en = p?.Language?.EN?.[0] || {};
            return {
                ...p,
                displayName: cur.ProductName || en.ProductName || '',
                displayDesc: cur.ProductNameDesc || en.ProductNameDesc || '',
                Models: (p.Models || []).filter(
                    m => m?.Language?.[lang]?.[0]?.publish === true
                ),
            };
        });

        res.json(navProducts);
    } catch (err) {
        console.error('/api/nav-products error:', err);
        res.status(500).json([]);
    }
});

// ─── Home Page ────────────────────────────────────────────────────────────────

router.get('/home', async (req, res) => {
    const lang = getLang(req);
    const langKey = lang.toLowerCase();

    try {
        const [rawProducts, rawSlides, rawArticles, rawIndustries] = await Promise.all([
            Product.find({ isDraft: false })
                .select(['slug', 'ProductThumbnail', 'ProductSketch', `Language.${lang}`, 'Language.EN'])
                .limit(12)
                .lean(),
            Slideshow.find({ [`translations.${langKey}.status`]: 'published' })
                .sort({ createdAt: -1 })
                .limit(5)
                .lean(),
            Article.find({ [`translations.${langKey}.status`]: 'published' })
                .sort({ createdAt: -1 })
                .limit(6)
                .lean(),
            Industry.find({ isDraft: false })
                .sort({ createdAt: 1 })
                .limit(4)
                .lean(),
        ]);

        const products = rawProducts.filter(p => p?.Language?.[lang]?.[0]?.publish === true);

        const slides = rawSlides.map(s => ({
            _id: s._id,
            image: s.image,
            title: s.translations?.[langKey]?.title || '',
            desc: s.translations?.[langKey]?.desc || '',
            buttonLabel: s.translations?.[langKey]?.buttonLabel || '',
            buttonLink: s.translations?.[langKey]?.buttonLink || '',
        }));

        const articles = rawArticles.map(a => ({
            _id: a._id,
            thumbnail: a.thumbnail,
            category: a.category,
            translations: a.translations,
        }));

        const industryCards = rawIndustries.map(ind => {
            const langData = ind.Language?.[lang]?.[0] || {};
            return {
                slug: ind.slug,
                image: ind.sharedImages?.introImage || '/assets/Imgs/default.jpg',
                title: langData.slideTitle || ind.slug,
                description: langData.slideDesc || '',
            };
        });

        res.json({ products, slides, articles, industryCards });
    } catch (err) {
        console.error('/api/home error:', err);
        res.status(500).json({ products: [], slides: [], articles: [], industryCards: [] });
    }
});

// ─── Products Listing ─────────────────────────────────────────────────────────

router.get('/products', async (req, res) => {
    const lang = getLang(req);
    try {
        const products = await Product.find({
            [`Language.${lang}`]: { $elemMatch: { publish: true } },
        })
            .select(['slug', 'ProductThumbnail', 'ProductSketch', 'categorySlug', `Language.${lang}`, 'Language.EN'])
            .lean();

        res.json({ products });
    } catch (err) {
        console.error('/api/products error:', err);
        res.status(500).json({ products: [] });
    }
});

// ─── Product Details ──────────────────────────────────────────────────────────

router.get('/products/:productSlug', async (req, res) => {
    const lang = getLang(req);
    const { productSlug } = req.params;

    try {
        const product = await Product.findOne({ slug: productSlug }).lean();
        if (!product) return res.status(404).json({ error: 'Product not found' });
        res.json({ product });
    } catch (err) {
        console.error('/api/products/:slug error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// ─── Model Details ────────────────────────────────────────────────────────────

router.get('/products/:productSlug/:modelSlug', async (req, res) => {
    const lang = getLang(req);
    const { productSlug, modelSlug } = req.params;

    try {
        const product = await Product.findOne({ slug: productSlug }).lean();
        if (!product) return res.status(404).json({ error: 'Product not found' });

        const model = (product.Models || []).find(m => m.slug === modelSlug);
        if (!model) return res.status(404).json({ error: 'Model not found' });

        res.json({ product, model });
    } catch (err) {
        console.error('/api/products/:slug/:model error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// ─── Articles ─────────────────────────────────────────────────────────────────

router.get('/articles', async (req, res) => {
    const lang = getLang(req);
    const langKey = lang.toLowerCase();
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = 12;
    const skip = (page - 1) * limit;
    const category = req.query.category;

    try {
        const query = { [`translations.${langKey}.status`]: 'published' };
        if (category) query.category = category;

        const [articles, total] = await Promise.all([
            Article.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
            Article.countDocuments(query),
        ]);

        res.json({
            articles,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
        });
    } catch (err) {
        console.error('/api/articles error:', err);
        res.status(500).json({ articles: [], totalPages: 1, currentPage: 1 });
    }
});

router.get('/articles/:slug', async (req, res) => {
    const lang = getLang(req);
    const langKey = lang.toLowerCase();

    try {
        const article = await Article.findOne({
            [`translations.${langKey}.slug`]: req.params.slug,
        }).lean();

        if (!article) return res.status(404).json({ error: 'Article not found' });
        res.json({ article });
    } catch (err) {
        console.error('/api/articles/:slug error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// ─── Industries ───────────────────────────────────────────────────────────────

router.get('/industries', async (req, res) => {
    const lang = getLang(req);
    try {
        const industries = await Industry.find({ isDraft: false }).sort({ createdAt: 1 }).lean();
        res.json({ industries });
    } catch (err) {
        console.error('/api/industries error:', err);
        res.status(500).json({ industries: [] });
    }
});

router.get('/industries/:slug', async (req, res) => {
    const lang = getLang(req);
    try {
        const industry = await Industry.findOne({ slug: req.params.slug, isDraft: false }).lean();
        if (!industry) return res.status(404).json({ error: 'Industry not found' });

        const productRefs = industry.frequentlyUsedProducts?.[lang] || [];
        const productIds = productRefs.map(r => r.productId).filter(id => mongoose.isValidObjectId(id));
        const relatedProducts = productIds.length
            ? await Product.find({ _id: { $in: productIds } })
                .select(['slug', 'ProductThumbnail', `Language.${lang}`, 'Language.EN'])
                .lean()
            : [];

        res.json({ industry, relatedProducts });
    } catch (err) {
        console.error('/api/industries/:slug error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// ─── Downloads ────────────────────────────────────────────────────────────────

router.get('/downloads', async (req, res) => {
    const lang = getLang(req);
    try {
        const categories = await CatalogCategory.find().lean();
        const products = await Product.find({
            [`Language.${lang}`]: { $elemMatch: { publish: true } },
        })
            .select(['slug', `Language.${lang}`, 'Language.EN', 'Models.slug', `Models.Language.${lang}`, 'Models.Language.EN'])
            .lean();

        res.json({ categories, products });
    } catch (err) {
        console.error('/api/downloads error:', err);
        res.status(500).json({ categories: [], products: [] });
    }
});

// ─── Knowledge Base ───────────────────────────────────────────────────────────

router.get('/knowledge-base', async (req, res) => {
    const lang = getLang(req);
    try {
        const faqs = await FAQ.find().lean();
        const categories = [...new Set(faqs.map(f => f.category).filter(Boolean))];
        res.json({ faqs, categories });
    } catch (err) {
        console.error('/api/knowledge-base error:', err);
        res.status(500).json({ faqs: [], categories: [] });
    }
});

// ─── Testimonials ─────────────────────────────────────────────────────────────

router.get('/testimonials', async (req, res) => {
    try {
        const testimonials = await Testimonial.find().lean();
        res.json({ testimonials });
    } catch (err) {
        console.error('/api/testimonials error:', err);
        res.status(500).json({ testimonials: [] });
    }
});

// ─── Case Studies ─────────────────────────────────────────────────────────────

router.get('/case-studies', async (req, res) => {
    const lang = getLang(req);
    const langKey = lang.toLowerCase();
    try {
        const caseStudies = await CaseStudy.find({
            [`translations.${langKey}.status`]: 'published',
        }).lean();
        res.json({ caseStudies });
    } catch (err) {
        console.error('/api/case-studies error:', err);
        res.status(500).json({ caseStudies: [] });
    }
});

router.get('/case-studies/:slug', async (req, res) => {
    const lang = getLang(req);
    const langKey = lang.toLowerCase();
    try {
        const caseStudy = await CaseStudy.findOne({
            [`translations.${langKey}.slug`]: req.params.slug,
        }).lean();
        if (!caseStudy) return res.status(404).json({ error: 'Case study not found' });
        res.json({ caseStudy });
    } catch (err) {
        console.error('/api/case-studies/:slug error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// ─── Laboratory Glossary ──────────────────────────────────────────────────────

router.get('/laboratory-glossary', async (req, res) => {
    const lang = getLang(req);
    try {
        const terms = await Glossary.find().sort({ term: 1 }).lean();
        const categories = await GlossaryCategory.find().lean();
        res.json({ terms, categories });
    } catch (err) {
        console.error('/api/laboratory-glossary error:', err);
        res.status(500).json({ terms: [], categories: [] });
    }
});

// ─── Support ──────────────────────────────────────────────────────────────────

router.get('/support', async (req, res) => {
    const lang = getLang(req);
    try {
        const faqs = await FAQ.find().lean();
        res.json({ faqs });
    } catch (err) {
        console.error('/api/support error:', err);
        res.status(500).json({ faqs: [] });
    }
});

// ─── Static Pages (Terms, Privacy, etc.) ─────────────────────────────────────

const staticpagesController = require('../controllers/staticpages');

// Expose static page content as JSON by invoking the controller and intercepting render
function jsonifyStaticPage(controllerFn) {
    return (req, res, next) => {
        // Monkey-patch res.render to capture the template data and return JSON
        const origRender = res.render.bind(res);
        res.render = (view, locals) => {
            res.render = origRender; // restore
            res.json(locals || {});
        };
        controllerFn(req, res, next);
    };
}

// Expose each static page
const staticRoutes = [
    { path: '/page/TermCondition', fn: 'getTearmCondition' },
    { path: '/page/PrivacyPolicy', fn: 'getPrivacyPolicy' },
    { path: '/page/DataProtection', fn: 'getDataProtection' },
    { path: '/page/QualityPolicy', fn: 'getQualityPolicy' },
    { path: '/page/SustainabilityPolicy', fn: 'getSustainabilityPolicy' },
    { path: '/page/CodeofEthics', fn: 'getCodeofEthics' },
    { path: '/page/Qualifications', fn: 'getQualifications' },
    { path: '/page/licenses', fn: 'getLicenses' },
    { path: '/page/imprint', fn: 'getImprint' },
    { path: '/page/aboutus', fn: 'getAboutus' },
];

staticRoutes.forEach(({ path: routePath, fn }) => {
    if (typeof staticpagesController[fn] === 'function') {
        router.get(routePath, (req, res, next) => {
            const origRender = res.render.bind(res);
            res.render = (view, locals) => {
                res.render = origRender;
                res.json(locals || {});
            };
            staticpagesController[fn](req, res, next);
        });
    }
});

// ─── Search ───────────────────────────────────────────────────────────────────

router.get('/search', async (req, res) => {
    const lang = getLang(req);
    const q = (req.query.q || '').trim();
    if (!q) return res.json({ results: [] });

    try {
        const regex = new RegExp(q, 'i');
        const [products, articles] = await Promise.all([
            Product.find({
                [`Language.${lang}.ProductName`]: regex,
            }).select(['slug', `Language.${lang}`, 'Language.EN']).limit(10).lean(),
            Article.find({
                [`translations.${lang.toLowerCase()}.title`]: regex,
            }).limit(10).lean(),
        ]);

        res.json({ results: { products, articles } });
    } catch (err) {
        console.error('/api/search error:', err);
        res.status(500).json({ results: [] });
    }
});

module.exports = router;
