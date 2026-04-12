/**
 * Admin REST API — returns JSON for the React admin dashboard.
 * Mounted at /api/admin/* in app.js
 */
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');

const Product           = require('../models/product');
const Article           = require('../models/articles');
const Slideshow         = require('../models/slideshow');
const Industry          = require('../models/IndustryPage');
const FAQ               = require('../models/faq');
const Testimonial       = require('../models/testimonial');
const CaseStudy         = require('../models/caseStudy');
const Glossary          = require('../models/glossary');
const GlossaryCategory  = require('../models/GlossaryCategory');
const CatalogCategory   = require('../models/CatalogCategory');
const ProductCategory   = require('../models/ProductCategory');
const TechnicalService  = require('../models/technicalService');
const WarrantyReg       = require('../models/warrantyRegistration');
const ContactUs         = require('../models/contactUs');
const Quote             = require('../models/quote');
const Distributor       = require('../models/distributorApplication');
const Newsletter        = require('../models/newsletter');
const User              = require('../models/user');

const { uploadProductImages } = require('../middleware/multer-config');

// ─── Utility ──────────────────────────────────────────────────────────────────

// ─── Auth Middleware ──────────────────────────────────────────────────────────

/**
 * Ensures the session is authenticated AND populates req.user from the DB.
 * This is self-contained so the route file doesn't depend on app.js middleware order.
 */
async function loadUser(req, res, next) {
    if (!req.session.isLoggedIn || !req.session.user) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    // req.user may already be set by the app.js userCache middleware — reuse it
    if (req.user) return next();
    try {
        const user = await User.findById(req.session.user._id).lean();
        if (!user) return res.status(401).json({ error: 'Unauthorized' });
        req.user = user;
        next();
    } catch (err) {
        next(err);
    }
}

function isAdminOrSeller(req, res, next) {
    if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'subAdmin')) {
        return res.status(403).json({ error: 'Forbidden' });
    }
    next();
}

function isAdmin(req, res, next) {
    if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Forbidden' });
    }
    next();
}

// Convenience: both checks in one array
const isAuth = [loadUser];
const isStaff = [loadUser, isAdminOrSeller];
const isAdminOnly = [loadUser, isAdmin];

// ─── Rate Limiting ────────────────────────────────────────────────────────────

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10,                   // 10 attempts per window per IP
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many login attempts. Please try again in 15 minutes.' },
});

// ─── Auth Endpoints ───────────────────────────────────────────────────────────

router.post('/login', loginLimiter, async (req, res, next) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) return res.status(422).json({ error: 'Email and password required.' });
        const user = await User.findOne({ email: email.toLowerCase().trim() });
        if (!user) return res.status(422).json({ error: 'Invalid email or password.' });
        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(422).json({ error: 'Invalid email or password.' });
        req.session.isLoggedIn = true;
        req.session.user = user;
        await new Promise((resolve, reject) => req.session.save(err => err ? reject(err) : resolve()));
        res.json({ user: { _id: user._id, name: user.name, email: user.email, role: user.role } });
    } catch (err) { next(err); }
});

router.post('/logout', (req, res) => {
    req.session.destroy(() => res.json({ ok: true }));
});

router.get('/me', isAuth, (req, res) => {
    res.json({ user: { _id: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role } });
});

// ─── Dashboard ────────────────────────────────────────────────────────────────

router.get('/dashboard', ...isStaff, async (req, res, next) => {
    try {
        const [products, articles, technicalRequests, warrantyRegs, contactMsgs, quotes,
               distributors, subscribers, testimonials, industries] = await Promise.all([
            Product.countDocuments(),
            Article.countDocuments(),
            TechnicalService.countDocuments({ status: 'pending' }),
            WarrantyReg.countDocuments({ status: 'pending' }),
            ContactUs.countDocuments({ isDone: false, isSpam: false }),
            Quote.countDocuments({ status: 'new' }),
            Distributor.countDocuments({ status: 'new' }),
            Newsletter.countDocuments(),
            Testimonial.countDocuments(),
            Industry.countDocuments({ isDraft: false }),
        ]);
        res.json({ products, articles, technicalRequests, warrantyRegs, contactMsgs, quotes,
                   distributors, subscribers, testimonials, industries });
    } catch (err) {
        next(err);
    }
});

// ─── Product Categories ────────────────────────────────────────────────────────

router.get('/product-categories', ...isStaff, async (req, res, next) => {
    try {
        const categories = await ProductCategory.find().sort({ sortOrder: 1, createdAt: 1 }).lean();
        res.json({ categories });
    } catch (err) { next(err); }
});

router.get('/product-categories/:slug', ...isStaff, async (req, res, next) => {
    try {
        const category = await ProductCategory.findOne({ slug: req.params.slug }).lean();
        if (!category) return res.status(404).json({ error: 'Not found' });
        res.json({ category });
    } catch (err) { next(err); }
});

router.post('/product-categories', ...isStaff, async (req, res, next) => {
    try {
        const { slug, sortOrder, ...rest } = req.body;
        const name = { EN: rest.name_EN || '', ES: rest.name_ES || '', DE: rest.name_DE || '', TR: rest.name_TR || '', FR: rest.name_FR || '' };
        const description = { EN: rest.desc_EN || '', ES: rest.desc_ES || '', DE: rest.desc_DE || '', TR: rest.desc_TR || '', FR: rest.desc_FR || '' };
        const category = new ProductCategory({ slug, name, description, sortOrder: parseInt(sortOrder) || 0 });
        await category.save();
        res.status(201).json({ category });
    } catch (err) { next(err); }
});

router.put('/product-categories/:slug', ...isStaff, async (req, res, next) => {
    try {
        const { sortOrder, ...rest } = req.body;
        const category = await ProductCategory.findOne({ slug: req.params.slug });
        if (!category) return res.status(404).json({ error: 'Not found' });
        const langs = ['EN', 'ES', 'DE', 'TR', 'FR'];
        langs.forEach(l => {
            if (rest[`name_${l}`] !== undefined) category.name[l] = rest[`name_${l}`];
            if (rest[`desc_${l}`] !== undefined) category.description[l] = rest[`desc_${l}`];
        });
        if (sortOrder !== undefined) category.sortOrder = parseInt(sortOrder) || 0;
        category.markModified('name');
        category.markModified('description');
        await category.save();
        res.json({ category });
    } catch (err) { next(err); }
});

router.delete('/product-categories/:slug', ...isAdminOnly, async (req, res, next) => {
    try {
        await ProductCategory.findOneAndDelete({ slug: req.params.slug });
        res.json({ ok: true });
    } catch (err) { next(err); }
});

// ─── Products ─────────────────────────────────────────────────────────────────

router.get('/products', ...isStaff, async (req, res, next) => {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = 20;
    const skip = (page - 1) * limit;
    try {
        const [prods, total] = await Promise.all([
            Product.find().select(['slug', 'ProductThumbnail', 'isDraft', 'categorySlug', 'Language.EN', 'createdAt']).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
            Product.countDocuments(),
        ]);
        res.json({ products: prods, total, page, totalPages: Math.ceil(total / limit) });
    } catch (err) {
        next(err);
    }
});

router.get('/products/:id', ...isStaff, async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id).lean();
        if (!product) return res.status(404).json({ error: 'Not found' });
        res.json({ product });
    } catch (err) {
        next(err);
    }
});

router.post('/products', ...isStaff, uploadProductImages, async (req, res, next) => {
    try {
        const { slug, isDraft, ...fields } = req.body;
        const cloudinary = require('../util/cloudinaryConfig');
        let ProductThumbnail, ProductSketch;
        if (req.files?.productThumbnail?.[0]) {
            const r = await cloudinary.uploader.upload_stream_promise(req.files.productThumbnail[0].buffer, { folder: 'products' });
            ProductThumbnail = r.secure_url;
        }
        if (req.files?.productSketch?.[0]) {
            const r = await cloudinary.uploader.upload_stream_promise(req.files.productSketch[0].buffer, { folder: 'products' });
            ProductSketch = r.secure_url;
        }
        // Build Language structure from flat form fields
        const langs = ['EN', 'ES', 'DE', 'TR', 'FR'];
        const Language = {};
        langs.forEach(lang => {
            Language[lang] = [{
                ProductName: fields[`ProductName_${lang}`] || '',
                ProductNameDesc: fields[`ProductNameDesc_${lang}`] || '',
                ProductDesc: fields[`ProductDesc_${lang}`] || '',
                publish: fields[`publish_${lang}`] === 'true',
            }];
        });
        const categorySlug = fields.categorySlug || '';
        const product = new Product({ slug, isDraft: isDraft === 'true', Language, ProductThumbnail, ProductSketch, categorySlug });
        await product.save();
        res.status(201).json({ product });
    } catch (err) { next(err); }
});

router.put('/products/:id', ...isStaff, uploadProductImages, async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ error: 'Not found' });
        const cloudinary = require('../util/cloudinaryConfig');
        const { slug, isDraft, ...fields } = req.body;
        if (req.files?.productThumbnail?.[0]) {
            const r = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream({ folder: 'products' }, (err, result) => err ? reject(err) : resolve(result));
                stream.end(req.files.productThumbnail[0].buffer);
            });
            product.ProductThumbnail = r.secure_url;
        }
        if (req.files?.productSketch?.[0]) {
            const r = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream({ folder: 'products' }, (err, result) => err ? reject(err) : resolve(result));
                stream.end(req.files.productSketch[0].buffer);
            });
            product.ProductSketch = r.secure_url;
        }
        if (slug) product.slug = slug;
        if (isDraft !== undefined) product.isDraft = isDraft === 'true';
        if (fields.categorySlug !== undefined) product.categorySlug = fields.categorySlug;
        const langs = ['EN', 'ES', 'DE', 'TR', 'FR'];
        langs.forEach(lang => {
            if (!product.Language) product.Language = {};
            product.Language[lang] = [{
                ...(product.Language[lang]?.[0] || {}),
                ProductName: fields[`ProductName_${lang}`] ?? product.Language[lang]?.[0]?.ProductName ?? '',
                ProductNameDesc: fields[`ProductNameDesc_${lang}`] ?? product.Language[lang]?.[0]?.ProductNameDesc ?? '',
                ProductDesc: fields[`ProductDesc_${lang}`] ?? product.Language[lang]?.[0]?.ProductDesc ?? '',
                publish: fields[`publish_${lang}`] !== undefined ? fields[`publish_${lang}`] === 'true' : (product.Language[lang]?.[0]?.publish ?? false),
            }];
        });
        product.markModified('Language');
        await product.save();
        res.json({ product });
    } catch (err) { next(err); }
});

router.delete('/products/:id', ...isAdminOnly, async (req, res, next) => {
    try {
        await Product.findByIdAndDelete(req.params.id);
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});

// ─── Models (nested under products) ──────────────────────────────────────────

router.get('/products/:productId/models/:modelId', ...isStaff, async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.productId).lean();
        if (!product) return res.status(404).json({ error: 'Product not found' });
        const model = product.Models?.find(m => m._id?.toString() === req.params.modelId);
        if (!model) return res.status(404).json({ error: 'Model not found' });
        res.json({ product, model });
    } catch (err) {
        next(err);
    }
});

router.post('/products/:productId/models', ...isStaff, uploadProductImages, async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.productId);
        if (!product) return res.status(404).json({ error: 'Product not found' });
        const cloudinary = require('../util/cloudinaryConfig');
        const { slug, industrySlugs, ...fields } = req.body;
        let ModelThumbnail;
        if (req.files?.modelThumbnail?.[0]) {
            const r = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream({ folder: 'models' }, (err, result) => err ? reject(err) : resolve(result));
                stream.end(req.files.modelThumbnail[0].buffer);
            });
            ModelThumbnail = r.secure_url;
        }
        const langs = ['EN', 'ES', 'DE', 'TR', 'FR'];
        const Language = {};
        langs.forEach(lang => {
            Language[lang] = [{
                ModelName: fields[`ModelName_${lang}`] || '',
                ModelNameDesc: fields[`ModelNameDesc_${lang}`] || '',
                ModelDesc: fields[`ModelDesc_${lang}`] || '',
                publish: fields[`publish_${lang}`] === 'true',
            }];
        });
        const productCode = fields.productCode || '';
        const availableSizes = fields.availableSizes || '';
        const model = { slug, ModelThumbnail, Language, industrySlugs: industrySlugs ? (Array.isArray(industrySlugs) ? industrySlugs : [industrySlugs]) : [], productCode, availableSizes };
        product.Models.push(model);
        await product.save();
        res.status(201).json({ product });
    } catch (err) { next(err); }
});

router.put('/products/:productId/models/:modelId', ...isStaff, uploadProductImages, async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.productId);
        if (!product) return res.status(404).json({ error: 'Product not found' });
        const modelIndex = product.Models?.findIndex(m => m._id?.toString() === req.params.modelId);
        if (modelIndex === -1) return res.status(404).json({ error: 'Model not found' });
        const cloudinary = require('../util/cloudinaryConfig');
        const { slug, industrySlugs, ...fields } = req.body;
        const model = product.Models[modelIndex];
        if (req.files?.modelThumbnail?.[0]) {
            const r = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream({ folder: 'models' }, (err, result) => err ? reject(err) : resolve(result));
                stream.end(req.files.modelThumbnail[0].buffer);
            });
            model.ModelThumbnail = r.secure_url;
        }
        if (slug) model.slug = slug;
        if (industrySlugs) model.industrySlugs = Array.isArray(industrySlugs) ? industrySlugs : [industrySlugs];
        if (fields.productCode !== undefined) model.productCode = fields.productCode;
        if (fields.availableSizes !== undefined) model.availableSizes = fields.availableSizes;
        const langs = ['EN', 'ES', 'DE', 'TR', 'FR'];
        langs.forEach(lang => {
            if (!model.Language) model.Language = {};
            model.Language[lang] = [{
                ...(model.Language[lang]?.[0] || {}),
                ModelName: fields[`ModelName_${lang}`] ?? model.Language[lang]?.[0]?.ModelName ?? '',
                ModelNameDesc: fields[`ModelNameDesc_${lang}`] ?? model.Language[lang]?.[0]?.ModelNameDesc ?? '',
                ModelDesc: fields[`ModelDesc_${lang}`] ?? model.Language[lang]?.[0]?.ModelDesc ?? '',
                publish: fields[`publish_${lang}`] !== undefined ? fields[`publish_${lang}`] === 'true' : (model.Language[lang]?.[0]?.publish ?? false),
            }];
        });
        product.markModified('Models');
        await product.save();
        res.json({ product });
    } catch (err) {
        next(err);
    }
});

router.delete('/products/:productId/models/:modelId', ...isStaff, async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.productId);
        if (!product) return res.status(404).json({ error: 'Product not found' });
        product.Models = product.Models.filter(m => m._id?.toString() !== req.params.modelId);
        product.markModified('Models');
        await product.save();
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});

// ─── Slideshow ────────────────────────────────────────────────────────────────

router.get('/slideshow', ...isStaff, async (req, res, next) => {
    try {
        const slides = await Slideshow.find().sort({ createdAt: -1 }).lean();
        res.json({ slides });
    } catch (err) {
        next(err);
    }
});

router.get('/slideshow/:id', ...isStaff, async (req, res, next) => {
    try {
        const slide = await Slideshow.findById(req.params.id).lean();
        if (!slide) return res.status(404).json({ error: 'Not found' });
        res.json({ slide });
    } catch (err) {
        next(err);
    }
});

router.post('/slideshow', ...isStaff, uploadProductImages, async (req, res, next) => {
    try {
        const cloudinary = require('../util/cloudinaryConfig');
        let image = '';
        if (req.files?.slideImage?.[0]) {
            const r = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream({ folder: 'slides' }, (err, result) => err ? reject(err) : resolve(result));
                stream.end(req.files.slideImage[0].buffer);
            });
            image = r.secure_url;
        }
        const langs = ['en', 'es', 'de', 'tr', 'fr'];
        const translations = {};
        langs.forEach(lang => {
            translations[lang] = {
                title: req.body[`title_${lang}`] || '',
                desc: req.body[`desc_${lang}`] || '',
                buttonLabel: req.body[`buttonLabel_${lang}`] || '',
                buttonLink: req.body[`buttonLink_${lang}`] || '',
                status: req.body[`status_${lang}`] || 'draft',
            };
        });
        const slide = new Slideshow({ image, translations });
        await slide.save();
        res.status(201).json({ slide });
    } catch (err) {
        next(err);
    }
});

router.put('/slideshow/:id', ...isStaff, uploadProductImages, async (req, res, next) => {
    try {
        const slide = await Slideshow.findById(req.params.id);
        if (!slide) return res.status(404).json({ error: 'Not found' });
        const cloudinary = require('../util/cloudinaryConfig');
        if (req.files?.slideImage?.[0]) {
            const r = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream({ folder: 'slides' }, (err, result) => err ? reject(err) : resolve(result));
                stream.end(req.files.slideImage[0].buffer);
            });
            slide.image = r.secure_url;
        }
        const langs = ['en', 'es', 'de', 'tr', 'fr'];
        langs.forEach(lang => {
            slide.translations[lang] = {
                title: req.body[`title_${lang}`] ?? slide.translations[lang]?.title ?? '',
                desc: req.body[`desc_${lang}`] ?? slide.translations[lang]?.desc ?? '',
                buttonLabel: req.body[`buttonLabel_${lang}`] ?? slide.translations[lang]?.buttonLabel ?? '',
                buttonLink: req.body[`buttonLink_${lang}`] ?? slide.translations[lang]?.buttonLink ?? '',
                status: req.body[`status_${lang}`] ?? slide.translations[lang]?.status ?? 'draft',
            };
        });
        slide.markModified('translations');
        await slide.save();
        res.json({ slide });
    } catch (err) {
        next(err);
    }
});

router.delete('/slideshow/:id', ...isAdminOnly, async (req, res, next) => {
    try {
        await Slideshow.findByIdAndDelete(req.params.id);
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});

// ─── Articles ─────────────────────────────────────────────────────────────────

router.get('/articles', ...isStaff, async (req, res, next) => {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = 20;
    try {
        const [articles, total] = await Promise.all([
            Article.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
            Article.countDocuments(),
        ]);
        res.json({ articles, total, page, totalPages: Math.ceil(total / limit) });
    } catch (err) {
        next(err);
    }
});

router.get('/articles/:id', ...isStaff, async (req, res, next) => {
    try {
        const article = await Article.findById(req.params.id).lean();
        if (!article) return res.status(404).json({ error: 'Not found' });
        res.json({ article });
    } catch (err) {
        next(err);
    }
});

router.post('/articles', ...isStaff, uploadProductImages, async (req, res, next) => {
    try {
        const cloudinary = require('../util/cloudinaryConfig');
        let thumbnail = '';
        if (req.files?.thumbnail?.[0]) {
            const r = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream({ folder: 'articles' }, (err, result) => err ? reject(err) : resolve(result));
                stream.end(req.files.thumbnail[0].buffer);
            });
            thumbnail = r.secure_url;
        }
        const { author, category } = req.body;
        const langs = ['en', 'es', 'de', 'tr', 'fr'];
        const translations = {};
        langs.forEach(lang => {
            translations[lang] = {
                title: req.body[`title_${lang}`] || '',
                slug: req.body[`slug_${lang}`] || '',
                body: req.body[`body_${lang}`] || '',
                summary: req.body[`summary_${lang}`] || '',
                status: req.body[`status_${lang}`] || 'draft',
            };
        });
        const article = new Article({ thumbnail, author, category, translations });
        await article.save();
        res.status(201).json({ article });
    } catch (err) {
        next(err);
    }
});

router.put('/articles/:id', ...isStaff, uploadProductImages, async (req, res, next) => {
    try {
        const article = await Article.findById(req.params.id);
        if (!article) return res.status(404).json({ error: 'Not found' });
        const cloudinary = require('../util/cloudinaryConfig');
        if (req.files?.thumbnail?.[0]) {
            const r = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream({ folder: 'articles' }, (err, result) => err ? reject(err) : resolve(result));
                stream.end(req.files.thumbnail[0].buffer);
            });
            article.thumbnail = r.secure_url;
        }
        if (req.body.author) article.author = req.body.author;
        if (req.body.category) article.category = req.body.category;
        const langs = ['en', 'es', 'de', 'tr', 'fr'];
        langs.forEach(lang => {
            article.translations[lang] = {
                title: req.body[`title_${lang}`] ?? article.translations[lang]?.title ?? '',
                slug: req.body[`slug_${lang}`] ?? article.translations[lang]?.slug ?? '',
                body: req.body[`body_${lang}`] ?? article.translations[lang]?.body ?? '',
                summary: req.body[`summary_${lang}`] ?? article.translations[lang]?.summary ?? '',
                status: req.body[`status_${lang}`] ?? article.translations[lang]?.status ?? 'draft',
            };
        });
        article.markModified('translations');
        await article.save();
        res.json({ article });
    } catch (err) {
        next(err);
    }
});

router.delete('/articles/:id', ...isAdminOnly, async (req, res, next) => {
    try {
        await Article.findByIdAndDelete(req.params.id);
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});

// ─── Technical Requests ───────────────────────────────────────────────────────

router.get('/technical-requests', ...isStaff, async (req, res, next) => {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = 20;
    const filter = req.query.spam === 'true' ? { isSpam: true } : { isSpam: { $ne: true } };
    try {
        const [requests, total] = await Promise.all([
            TechnicalService.find(filter).sort({ dateSubmitted: -1 }).skip((page - 1) * limit).limit(limit).populate('deviceCategory', 'slug Language.EN').lean(),
            TechnicalService.countDocuments(filter),
        ]);
        res.json({ requests, total, page, totalPages: Math.ceil(total / limit) });
    } catch (err) {
        next(err);
    }
});

router.get('/technical-requests/:id', ...isStaff, async (req, res, next) => {
    try {
        const request = await TechnicalService.findById(req.params.id).populate('deviceCategory', 'slug Language Models').lean();
        if (!request) return res.status(404).json({ error: 'Not found' });
        res.json({ request });
    } catch (err) {
        next(err);
    }
});

router.post('/technical-requests/:id/done', ...isStaff, async (req, res, next) => {
    try {
        await TechnicalService.findByIdAndUpdate(req.params.id, { status: 'done' });
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});

router.post('/technical-requests/:id/spam', ...isAdminOnly, async (req, res, next) => {
    try {
        await TechnicalService.findByIdAndUpdate(req.params.id, { isSpam: true });
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});

router.delete('/technical-requests/:id', ...isAdminOnly, async (req, res, next) => {
    try {
        await TechnicalService.findByIdAndDelete(req.params.id);
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});

// ─── Warranty Registrations ───────────────────────────────────────────────────

router.get('/warranty', ...isStaff, async (req, res, next) => {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = 20;
    const filter = req.query.spam === 'true' ? { isSpam: true } : { isSpam: { $ne: true } };
    try {
        const [registrations, total] = await Promise.all([
            WarrantyReg.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate('deviceCategory', 'slug Language.EN').lean(),
            WarrantyReg.countDocuments(filter),
        ]);
        res.json({ registrations, total, page, totalPages: Math.ceil(total / limit) });
    } catch (err) {
        next(err);
    }
});

router.get('/warranty/:id', ...isStaff, async (req, res, next) => {
    try {
        const registration = await WarrantyReg.findById(req.params.id).populate('deviceCategory', 'slug Language Models').lean();
        if (!registration) return res.status(404).json({ error: 'Not found' });
        res.json({ registration });
    } catch (err) {
        next(err);
    }
});

router.post('/warranty/:id/done', ...isStaff, async (req, res, next) => {
    try {
        await WarrantyReg.findByIdAndUpdate(req.params.id, { status: 'done' });
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});

router.post('/warranty/:id/spam', ...isAdminOnly, async (req, res, next) => {
    try {
        await WarrantyReg.findByIdAndUpdate(req.params.id, { isSpam: true });
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});

router.delete('/warranty/:id', ...isAdminOnly, async (req, res, next) => {
    try {
        await WarrantyReg.findByIdAndDelete(req.params.id);
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});

// ─── Contact Messages ─────────────────────────────────────────────────────────

router.get('/contact-messages', ...isStaff, async (req, res, next) => {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = 20;
    const filter = req.query.spam === 'true' ? { isSpam: true } : { isSpam: { $ne: true } };
    try {
        const [messages, total] = await Promise.all([
            ContactUs.find(filter).sort({ dateSubmitted: -1 }).skip((page - 1) * limit).limit(limit).lean(),
            ContactUs.countDocuments(filter),
        ]);
        res.json({ messages, total, page, totalPages: Math.ceil(total / limit) });
    } catch (err) {
        next(err);
    }
});

router.get('/contact-messages/:id', ...isStaff, async (req, res, next) => {
    try {
        const message = await ContactUs.findById(req.params.id).lean();
        if (!message) return res.status(404).json({ error: 'Not found' });
        res.json({ message });
    } catch (err) {
        next(err);
    }
});

router.post('/contact-messages/:id/done', ...isStaff, async (req, res, next) => {
    try {
        await ContactUs.findByIdAndUpdate(req.params.id, { isDone: true });
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});

router.post('/contact-messages/:id/spam', ...isAdminOnly, async (req, res, next) => {
    try {
        await ContactUs.findByIdAndUpdate(req.params.id, { isSpam: true });
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});

router.delete('/contact-messages/:id', ...isAdminOnly, async (req, res, next) => {
    try {
        await ContactUs.findByIdAndDelete(req.params.id);
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});

// ─── Quotes ───────────────────────────────────────────────────────────────────

router.get('/quotes', ...isStaff, async (req, res, next) => {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = 20;
    const filter = req.query.spam === 'true' ? { isSpam: true } : { isSpam: { $ne: true } };
    try {
        const [quotes, total] = await Promise.all([
            Quote.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
            Quote.countDocuments(filter),
        ]);
        res.json({ quotes, total, page, totalPages: Math.ceil(total / limit) });
    } catch (err) {
        next(err);
    }
});

router.get('/quotes/:id', ...isStaff, async (req, res, next) => {
    try {
        const quote = await Quote.findById(req.params.id).lean();
        if (!quote) return res.status(404).json({ error: 'Not found' });
        res.json({ quote });
    } catch (err) {
        next(err);
    }
});

router.post('/quotes/:id/status', ...isStaff, async (req, res, next) => {
    try {
        await Quote.findByIdAndUpdate(req.params.id, { status: req.body.status });
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});

router.post('/quotes/:id/spam', ...isAdminOnly, async (req, res, next) => {
    try {
        await Quote.findByIdAndUpdate(req.params.id, { isSpam: true });
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});

router.delete('/quotes/:id', ...isAdminOnly, async (req, res, next) => {
    try {
        await Quote.findByIdAndDelete(req.params.id);
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});

// ─── Distributor Applications ─────────────────────────────────────────────────

router.get('/distributor-applications', ...isStaff, async (req, res, next) => {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = 20;
    const filter = req.query.spam === 'true' ? { isSpam: true } : { isSpam: { $ne: true } };
    try {
        const [applications, total] = await Promise.all([
            Distributor.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
            Distributor.countDocuments(filter),
        ]);
        res.json({ applications, total, page, totalPages: Math.ceil(total / limit) });
    } catch (err) {
        next(err);
    }
});

router.get('/distributor-applications/:id', ...isStaff, async (req, res, next) => {
    try {
        const application = await Distributor.findById(req.params.id).lean();
        if (!application) return res.status(404).json({ error: 'Not found' });
        res.json({ application });
    } catch (err) {
        next(err);
    }
});

router.post('/distributor-applications/:id/status', ...isStaff, async (req, res, next) => {
    try {
        await Distributor.findByIdAndUpdate(req.params.id, { status: req.body.status });
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});

router.post('/distributor-applications/:id/spam', ...isAdminOnly, async (req, res, next) => {
    try {
        await Distributor.findByIdAndUpdate(req.params.id, { isSpam: true });
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});

router.delete('/distributor-applications/:id', ...isAdminOnly, async (req, res, next) => {
    try {
        await Distributor.findByIdAndDelete(req.params.id);
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});

// ─── Industries ───────────────────────────────────────────────────────────────

router.get('/industries', ...isStaff, async (req, res, next) => {
    try {
        const industries = await Industry.find().sort({ createdAt: -1 }).lean();
        res.json({ industries });
    } catch (err) {
        next(err);
    }
});

router.get('/industries/:slug', ...isStaff, async (req, res, next) => {
    try {
        const industry = await Industry.findOne({ slug: req.params.slug }).lean();
        if (!industry) return res.status(404).json({ error: 'Not found' });
        res.json({ industry });
    } catch (err) {
        next(err);
    }
});

router.post('/industries', ...isStaff, uploadProductImages, async (req, res, next) => {
    try {
        const cloudinary = require('../util/cloudinaryConfig');
        const { slug, isDraft } = req.body;
        const sharedImages = {};
        if (req.files?.slideImage?.[0]) {
            const r = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream({ folder: 'industries' }, (err, result) => err ? reject(err) : resolve(result));
                stream.end(req.files.slideImage[0].buffer);
            });
            sharedImages.slideImage = r.secure_url;
        }
        if (req.files?.introImage?.[0]) {
            const r = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream({ folder: 'industries' }, (err, result) => err ? reject(err) : resolve(result));
                stream.end(req.files.introImage[0].buffer);
            });
            sharedImages.introImage = r.secure_url;
        }
        const langs = ['EN', 'ES', 'DE', 'TR', 'FR'];
        const Language = {};
        langs.forEach(lang => {
            Language[lang] = [{
                slideTitle: req.body[`slideTitle_${lang}`] || '',
                slideDesc: req.body[`slideDesc_${lang}`] || '',
                introTitle: req.body[`introTitle_${lang}`] || '',
                introDesc: req.body[`introDesc_${lang}`] || '',
            }];
        });
        const industry = new Industry({ slug, isDraft: isDraft === 'true', sharedImages, Language });
        await industry.save();
        res.status(201).json({ industry });
    } catch (err) {
        next(err);
    }
});

router.put('/industries/:slug', ...isStaff, uploadProductImages, async (req, res, next) => {
    try {
        const industry = await Industry.findOne({ slug: req.params.slug });
        if (!industry) return res.status(404).json({ error: 'Not found' });
        const cloudinary = require('../util/cloudinaryConfig');
        if (req.files?.slideImage?.[0]) {
            const r = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream({ folder: 'industries' }, (err, result) => err ? reject(err) : resolve(result));
                stream.end(req.files.slideImage[0].buffer);
            });
            industry.sharedImages = { ...industry.sharedImages, slideImage: r.secure_url };
        }
        if (req.files?.introImage?.[0]) {
            const r = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream({ folder: 'industries' }, (err, result) => err ? reject(err) : resolve(result));
                stream.end(req.files.introImage[0].buffer);
            });
            industry.sharedImages = { ...industry.sharedImages, introImage: r.secure_url };
        }
        if (req.body.isDraft !== undefined) industry.isDraft = req.body.isDraft === 'true';
        const langs = ['EN', 'ES', 'DE', 'TR', 'FR'];
        langs.forEach(lang => {
            if (req.body[`slideTitle_${lang}`] !== undefined) {
                industry.Language[lang] = [{
                    ...(industry.Language[lang]?.[0] || {}),
                    slideTitle: req.body[`slideTitle_${lang}`] || '',
                    slideDesc: req.body[`slideDesc_${lang}`] || '',
                    introTitle: req.body[`introTitle_${lang}`] || '',
                    introDesc: req.body[`introDesc_${lang}`] || '',
                }];
            }
        });
        industry.markModified('Language');
        industry.markModified('sharedImages');
        await industry.save();
        res.json({ industry });
    } catch (err) {
        next(err);
    }
});

router.delete('/industries/:slug', ...isAdminOnly, async (req, res, next) => {
    try {
        await Industry.findOneAndDelete({ slug: req.params.slug });
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});

// ─── FAQs ─────────────────────────────────────────────────────────────────────

router.get('/faqs', ...isStaff, async (req, res, next) => {
    try {
        const faqs = await FAQ.find().sort({ category: 1, order: 1 }).lean();
        res.json({ faqs });
    } catch (err) {
        next(err);
    }
});

router.get('/faqs/:id', ...isStaff, async (req, res, next) => {
    try {
        const faq = await FAQ.findById(req.params.id).lean();
        if (!faq) return res.status(404).json({ error: 'Not found' });
        res.json({ faq });
    } catch (err) {
        next(err);
    }
});

router.post('/faqs', ...isStaff, async (req, res, next) => {
    try {
        const { category, order } = req.body;
        const langs = ['en', 'es', 'de', 'tr', 'fr'];
        const translations = {};
        langs.forEach(lang => {
            translations[lang] = {
                question: req.body[`question_${lang}`] || '',
                answer: req.body[`answer_${lang}`] || '',
                status: req.body[`status_${lang}`] || 'draft',
            };
        });
        const faq = new FAQ({ category, order: parseInt(order) || 0, translations });
        await faq.save();
        res.status(201).json({ faq });
    } catch (err) {
        next(err);
    }
});

router.put('/faqs/:id', ...isStaff, async (req, res, next) => {
    try {
        const faq = await FAQ.findById(req.params.id);
        if (!faq) return res.status(404).json({ error: 'Not found' });
        if (req.body.category) faq.category = req.body.category;
        if (req.body.order !== undefined) faq.order = parseInt(req.body.order) || 0;
        const langs = ['en', 'es', 'de', 'tr', 'fr'];
        langs.forEach(lang => {
            faq.translations[lang] = {
                question: req.body[`question_${lang}`] ?? faq.translations[lang]?.question ?? '',
                answer: req.body[`answer_${lang}`] ?? faq.translations[lang]?.answer ?? '',
                status: req.body[`status_${lang}`] ?? faq.translations[lang]?.status ?? 'draft',
            };
        });
        faq.markModified('translations');
        await faq.save();
        res.json({ faq });
    } catch (err) {
        next(err);
    }
});

router.delete('/faqs/:id', ...isAdminOnly, async (req, res, next) => {
    try {
        await FAQ.findByIdAndDelete(req.params.id);
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});

// ─── Case Studies ─────────────────────────────────────────────────────────────

router.get('/case-studies', ...isStaff, async (req, res, next) => {
    try {
        const caseStudies = await CaseStudy.find().sort({ createdAt: -1 }).lean();
        res.json({ caseStudies });
    } catch (err) {
        next(err);
    }
});

router.get('/case-studies/:id', ...isStaff, async (req, res, next) => {
    try {
        const caseStudy = await CaseStudy.findById(req.params.id).lean();
        if (!caseStudy) return res.status(404).json({ error: 'Not found' });
        res.json({ caseStudy });
    } catch (err) {
        next(err);
    }
});

router.post('/case-studies', ...isStaff, uploadProductImages, async (req, res, next) => {
    try {
        const cloudinary = require('../util/cloudinaryConfig');
        let thumbnail = '';
        if (req.files?.thumbnail?.[0]) {
            const r = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream({ folder: 'case-studies' }, (err, result) => err ? reject(err) : resolve(result));
                stream.end(req.files.thumbnail[0].buffer);
            });
            thumbnail = r.secure_url;
        }
        const langs = ['en', 'es', 'de', 'tr', 'fr'];
        const translations = {};
        langs.forEach(lang => {
            translations[lang] = {
                title: req.body[`title_${lang}`] || '',
                slug: req.body[`slug_${lang}`] || '',
                summary: req.body[`summary_${lang}`] || '',
                clientProfile: req.body[`clientProfile_${lang}`] || '',
                problem: req.body[`problem_${lang}`] || '',
                solution: req.body[`solution_${lang}`] || '',
                results: req.body[`results_${lang}`] || '',
                status: req.body[`status_${lang}`] || 'draft',
            };
        });
        const caseStudy = new CaseStudy({ thumbnail, translations });
        await caseStudy.save();
        res.status(201).json({ caseStudy });
    } catch (err) {
        next(err);
    }
});

router.put('/case-studies/:id', ...isStaff, uploadProductImages, async (req, res, next) => {
    try {
        const caseStudy = await CaseStudy.findById(req.params.id);
        if (!caseStudy) return res.status(404).json({ error: 'Not found' });
        const cloudinary = require('../util/cloudinaryConfig');
        if (req.files?.thumbnail?.[0]) {
            const r = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream({ folder: 'case-studies' }, (err, result) => err ? reject(err) : resolve(result));
                stream.end(req.files.thumbnail[0].buffer);
            });
            caseStudy.thumbnail = r.secure_url;
        }
        const langs = ['en', 'es', 'de', 'tr', 'fr'];
        langs.forEach(lang => {
            caseStudy.translations[lang] = {
                title: req.body[`title_${lang}`] ?? caseStudy.translations[lang]?.title ?? '',
                slug: req.body[`slug_${lang}`] ?? caseStudy.translations[lang]?.slug ?? '',
                summary: req.body[`summary_${lang}`] ?? caseStudy.translations[lang]?.summary ?? '',
                clientProfile: req.body[`clientProfile_${lang}`] ?? caseStudy.translations[lang]?.clientProfile ?? '',
                problem: req.body[`problem_${lang}`] ?? caseStudy.translations[lang]?.problem ?? '',
                solution: req.body[`solution_${lang}`] ?? caseStudy.translations[lang]?.solution ?? '',
                results: req.body[`results_${lang}`] ?? caseStudy.translations[lang]?.results ?? '',
                status: req.body[`status_${lang}`] ?? caseStudy.translations[lang]?.status ?? 'draft',
            };
        });
        caseStudy.markModified('translations');
        await caseStudy.save();
        res.json({ caseStudy });
    } catch (err) {
        next(err);
    }
});

router.delete('/case-studies/:id', ...isAdminOnly, async (req, res, next) => {
    try {
        await CaseStudy.findByIdAndDelete(req.params.id);
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});

// ─── Glossary ─────────────────────────────────────────────────────────────────

router.get('/glossary', ...isStaff, async (req, res, next) => {
    try {
        const [terms, categories] = await Promise.all([
            Glossary.find().sort({ term: 1 }).lean(),
            GlossaryCategory.find().lean(),
        ]);
        res.json({ terms, categories });
    } catch (err) {
        next(err);
    }
});

router.get('/glossary/:id', ...isStaff, async (req, res, next) => {
    try {
        const term = await Glossary.findById(req.params.id).lean();
        if (!term) return res.status(404).json({ error: 'Not found' });
        res.json({ term });
    } catch (err) {
        next(err);
    }
});

router.post('/glossary', ...isStaff, async (req, res, next) => {
    try {
        const { slug, category, status } = req.body;
        const langs = ['en', 'es', 'de', 'tr', 'fr'];
        const translations = {};
        langs.forEach(lang => {
            translations[lang] = {
                term: req.body[`term_${lang}`] || '',
                definition: req.body[`definition_${lang}`] || '',
                status: req.body[`status_${lang}`] || 'draft',
            };
        });
        const glossaryTerm = new Glossary({
            term: req.body.term_en || req.body[`term_en`] || '',
            slug, category, status: status || 'draft', translations
        });
        await glossaryTerm.save();
        res.status(201).json({ term: glossaryTerm });
    } catch (err) {
        next(err);
    }
});

router.put('/glossary/:id', ...isStaff, async (req, res, next) => {
    try {
        const glossaryTerm = await Glossary.findById(req.params.id);
        if (!glossaryTerm) return res.status(404).json({ error: 'Not found' });
        if (req.body.category) glossaryTerm.category = req.body.category;
        if (req.body.status) glossaryTerm.status = req.body.status;
        const langs = ['en', 'es', 'de', 'tr', 'fr'];
        langs.forEach(lang => {
            glossaryTerm.translations[lang] = {
                term: req.body[`term_${lang}`] ?? glossaryTerm.translations[lang]?.term ?? '',
                definition: req.body[`definition_${lang}`] ?? glossaryTerm.translations[lang]?.definition ?? '',
                status: req.body[`status_${lang}`] ?? glossaryTerm.translations[lang]?.status ?? 'draft',
            };
        });
        if (req.body.term_en) glossaryTerm.term = req.body.term_en;
        glossaryTerm.markModified('translations');
        await glossaryTerm.save();
        res.json({ term: glossaryTerm });
    } catch (err) {
        next(err);
    }
});

router.delete('/glossary/:id', ...isAdminOnly, async (req, res, next) => {
    try {
        await Glossary.findByIdAndDelete(req.params.id);
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});

router.post('/glossary-categories', ...isStaff, async (req, res, next) => {
    try {
        const { name, slug } = req.body;
        const cat = new GlossaryCategory({ name, slug });
        await cat.save();
        res.status(201).json({ category: cat });
    } catch (err) {
        next(err);
    }
});

router.delete('/glossary-categories/:id', ...isAdminOnly, async (req, res, next) => {
    try {
        await GlossaryCategory.findByIdAndDelete(req.params.id);
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});

// ─── Testimonials ─────────────────────────────────────────────────────────────

router.get('/testimonials', ...isStaff, async (req, res, next) => {
    try {
        const testimonials = await Testimonial.find().sort({ createdAt: -1 }).lean();
        res.json({ testimonials });
    } catch (err) {
        next(err);
    }
});

router.get('/testimonials/:id', ...isStaff, async (req, res, next) => {
    try {
        const testimonial = await Testimonial.findById(req.params.id).lean();
        if (!testimonial) return res.status(404).json({ error: 'Not found' });
        res.json({ testimonial });
    } catch (err) {
        next(err);
    }
});

router.post('/testimonials', ...isStaff, uploadProductImages, async (req, res, next) => {
    try {
        const cloudinary = require('../util/cloudinaryConfig');
        let image = '', logo = '';
        if (req.files?.testimonialImage?.[0]) {
            const r = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream({ folder: 'testimonials' }, (err, result) => err ? reject(err) : resolve(result));
                stream.end(req.files.testimonialImage[0].buffer);
            });
            image = r.secure_url;
        }
        if (req.files?.testimonialLogo?.[0]) {
            const r = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream({ folder: 'testimonials' }, (err, result) => err ? reject(err) : resolve(result));
                stream.end(req.files.testimonialLogo[0].buffer);
            });
            logo = r.secure_url;
        }
        const { name, company, country, industry, rating, featured } = req.body;
        const langs = ['en', 'es', 'de', 'tr', 'fr'];
        const translations = {};
        langs.forEach(lang => {
            translations[lang] = {
                quote: req.body[`quote_${lang}`] || '',
                status: req.body[`status_${lang}`] || 'draft',
            };
        });
        const testimonial = new Testimonial({ name, company, country, industry, rating: parseInt(rating) || 5, featured: featured === 'true', image, logo, translations });
        await testimonial.save();
        res.status(201).json({ testimonial });
    } catch (err) {
        next(err);
    }
});

router.put('/testimonials/:id', ...isStaff, uploadProductImages, async (req, res, next) => {
    try {
        const testimonial = await Testimonial.findById(req.params.id);
        if (!testimonial) return res.status(404).json({ error: 'Not found' });
        const cloudinary = require('../util/cloudinaryConfig');
        if (req.files?.testimonialImage?.[0]) {
            const r = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream({ folder: 'testimonials' }, (err, result) => err ? reject(err) : resolve(result));
                stream.end(req.files.testimonialImage[0].buffer);
            });
            testimonial.image = r.secure_url;
        }
        if (req.files?.testimonialLogo?.[0]) {
            const r = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream({ folder: 'testimonials' }, (err, result) => err ? reject(err) : resolve(result));
                stream.end(req.files.testimonialLogo[0].buffer);
            });
            testimonial.logo = r.secure_url;
        }
        ['name', 'company', 'country', 'industry'].forEach(f => { if (req.body[f] !== undefined) testimonial[f] = req.body[f]; });
        if (req.body.rating) testimonial.rating = parseInt(req.body.rating) || 5;
        if (req.body.featured !== undefined) testimonial.featured = req.body.featured === 'true';
        const langs = ['en', 'es', 'de', 'tr', 'fr'];
        langs.forEach(lang => {
            testimonial.translations[lang] = {
                quote: req.body[`quote_${lang}`] ?? testimonial.translations[lang]?.quote ?? '',
                status: req.body[`status_${lang}`] ?? testimonial.translations[lang]?.status ?? 'draft',
            };
        });
        testimonial.markModified('translations');
        await testimonial.save();
        res.json({ testimonial });
    } catch (err) {
        next(err);
    }
});

router.delete('/testimonials/:id', ...isAdminOnly, async (req, res, next) => {
    try {
        await Testimonial.findByIdAndDelete(req.params.id);
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});

// ─── Downloads / Catalogs ─────────────────────────────────────────────────────

router.get('/downloads', ...isStaff, async (req, res, next) => {
    try {
        const categories = await CatalogCategory.find().lean();
        res.json({ categories });
    } catch (err) {
        next(err);
    }
});

router.post('/downloads/categories', ...isStaff, async (req, res, next) => {
    try {
        const { categoryName, categoryKey } = req.body;
        const cat = new CatalogCategory({ categoryName, categoryKey });
        await cat.save();
        res.status(201).json({ category: cat });
    } catch (err) {
        next(err);
    }
});

router.delete('/downloads/categories/:id', ...isAdminOnly, async (req, res, next) => {
    try {
        await CatalogCategory.findByIdAndDelete(req.params.id);
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});

router.post('/downloads/categories/:id/files', ...isStaff, uploadProductImages, async (req, res, next) => {
    try {
        const cloudinary = require('../util/cloudinaryConfig');
        const category = await CatalogCategory.findById(req.params.id);
        if (!category) return res.status(404).json({ error: 'Not found' });
        if (!req.files?.catalogFile?.[0]) return res.status(422).json({ error: 'No file uploaded' });
        const file = req.files.catalogFile[0];
        const r = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream({ folder: 'catalogs', resource_type: 'auto' }, (err, result) => err ? reject(err) : resolve(result));
            stream.end(file.buffer);
        });
        category.files.push({ fileName: req.body.fileName || file.originalname, filePath: r.secure_url, fileSize: String(Math.round(file.size / 1024)) + ' KB', language: req.body.language || 'EN' });
        await category.save();
        res.json({ category });
    } catch (err) {
        next(err);
    }
});

router.delete('/downloads/categories/:categoryId/files/:fileId', ...isAdminOnly, async (req, res, next) => {
    try {
        const category = await CatalogCategory.findById(req.params.categoryId);
        if (!category) return res.status(404).json({ error: 'Not found' });
        category.files = category.files.filter(f => f._id?.toString() !== req.params.fileId);
        await category.save();
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});

// ─── Newsletter ───────────────────────────────────────────────────────────────

router.get('/newsletter', ...isStaff, async (req, res, next) => {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = 50;
    try {
        const [subscribers, total] = await Promise.all([
            Newsletter.find().sort({ subscribedAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
            Newsletter.countDocuments(),
        ]);
        res.json({ subscribers, total, page, totalPages: Math.ceil(total / limit) });
    } catch (err) {
        next(err);
    }
});

router.delete('/newsletter/:id', ...isAdminOnly, async (req, res, next) => {
    try {
        await Newsletter.findByIdAndDelete(req.params.id);
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});

router.get('/newsletter/export', ...isStaff, async (req, res, next) => {
    try {
        const subscribers = await Newsletter.find().sort({ subscribedAt: -1 }).lean();
        const header = 'Email,Language,Country,City,Subscribed\n';
        const rows = subscribers.map(s =>
            `"${s.email}","${s.language || ''}","${s.geoLocation?.country || ''}","${s.geoLocation?.city || ''}","${s.subscribedAt ? new Date(s.subscribedAt).toISOString() : ''}"`
        ).join('\n');
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename="subscribers.csv"');
        res.send(header + rows);
    } catch (err) {
        next(err);
    }
});

// ─── Users (admin only) ───────────────────────────────────────────────────────

router.get('/users', ...isAdminOnly, async (req, res, next) => {
    try {
        const users = await User.find().select('-password').lean();
        res.json({ users });
    } catch (err) {
        next(err);
    }
});

router.get('/users/:id', ...isAdminOnly, async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id).select('-password').lean();
        if (!user) return res.status(404).json({ error: 'Not found' });
        res.json({ user });
    } catch (err) {
        next(err);
    }
});

router.post('/users', ...isAdminOnly, async (req, res, next) => {
    try {
        const { name, email, password, phoneNumber, role } = req.body;
        const existing = await User.findOne({ email });
        if (existing) return res.status(422).json({ error: 'Email already exists' });
        const hashed = await bcrypt.hash(password, 12);
        const user = new User({ name, email, password: hashed, phoneNumber, role: role || 'subAdmin' });
        await user.save();
        res.status(201).json({ user: { _id: user._id, name: user.name, email: user.email, role: user.role } });
    } catch (err) {
        next(err);
    }
});

router.put('/users/:id', ...isAdminOnly, async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ error: 'Not found' });
        ['name', 'email', 'phoneNumber', 'role'].forEach(f => { if (req.body[f] !== undefined) user[f] = req.body[f]; });
        await user.save();
        res.json({ user: { _id: user._id, name: user.name, email: user.email, role: user.role } });
    } catch (err) {
        next(err);
    }
});

router.post('/users/:id/change-password', ...isAdminOnly, async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ error: 'Not found' });
        const { password } = req.body;
        if (!password || password.length < 8) return res.status(422).json({ error: 'Password must be at least 8 characters' });
        user.password = await bcrypt.hash(password, 12);
        await user.save();
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});

router.delete('/users/:id', ...isAdminOnly, async (req, res, next) => {
    try {
        if (req.user._id.toString() === req.params.id) return res.status(400).json({ error: 'Cannot delete yourself' });
        await User.findByIdAndDelete(req.params.id);
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
