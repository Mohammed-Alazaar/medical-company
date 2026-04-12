/**
 * seed-products.js
 * Run: node seed-products.js
 * Seeds all Rhazes Healthcare product categories and products from the 2020 catalogue.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/product');
const ProductCategory = require('./models/ProductCategory');

const MONGO_URI = process.env.MONGODB_URI
  || process.env.MONGO_URI
  || (process.env.MONGO_PASSWORD
    ? `mongodb+srv://${process.env.MONGO_USER || 'mhmdalazr'}:${process.env.MONGO_PASSWORD}@cluster0.r8u1rna.mongodb.net/?appName=Cluster0&retryWrites=true&w=majority&ssl=true`
    : 'mongodb://localhost:27017/medical-company');

// ─── helpers ──────────────────────────────────────────────────────────────────
function slug(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
function enLang(name, desc = '', nameDesc = '') {
  return { EN: [{ ModelName: name, ModelNameDesc: nameDesc, ModelDesc: desc, publish: true }] };
}
function productLang(name, nameDesc = '', desc = '') {
  return {
    EN: [{ ProductName: name, ProductNameDesc: nameDesc, ProductDesc: desc, WhyProductDesc: 'Manufactured to ISO 9001 and ISO 13485 standards in Sialkot, Pakistan. CE marked and SCCI certified.', publish: true }],
  };
}
function model(name, code, sizes, nameDesc = '') {
  return {
    slug: slug(code || name),
    productCode: code,
    availableSizes: sizes,
    Language: enLang(name, '', nameDesc),
  };
}

// ─── CATEGORIES ───────────────────────────────────────────────────────────────
const CATEGORIES = [
  { slug: 'anesthesia-instruments',        name: { EN: 'Anesthesia Instruments',                          DE: 'Anästhesieinstrumente',                           ES: 'Instrumentos de Anestesia',                          TR: 'Anestezi Aletleri',                               FR: "Instruments d'Anesthésie" },                sortOrder: 1  },
  { slug: 'bone-surgery-instruments',      name: { EN: 'Bone Surgery Instruments',                        DE: 'Knochenchirurgieinstrumente',                     ES: 'Instrumentos de Cirugía Ósea',                      TR: 'Kemik Cerrahisi Aletleri',                        FR: 'Instruments de Chirurgie Osseuse' },         sortOrder: 2  },
  { slug: 'cotton-swabs-dressing-forceps', name: { EN: 'Cotton Swabs & Dressing Forceps',                 DE: 'Wattestäbchen & Verbandspinzetten',                ES: 'Hisopos de Algodón y Pinzas de Apósito',            TR: 'Pamuk Çubuğu ve Pansuman Forsepsi',               FR: 'Cotons-Tiges et Pinces à Pansements' },      sortOrder: 3  },
  { slug: 'dermatology-instruments',       name: { EN: 'Dermatology Instruments',                         DE: 'Dermatologieinstrumente',                         ES: 'Instrumentos de Dermatología',                      TR: 'Dermatoloji Aletleri',                            FR: 'Instruments de Dermatologie' },              sortOrder: 4  },
  { slug: 'diagnostic-instruments',        name: { EN: 'Diagnostic Instruments',                          DE: 'Diagnoseinstrumente',                             ES: 'Instrumentos de Diagnóstico',                       TR: 'Tanı Aletleri',                                   FR: 'Instruments de Diagnostic' },               sortOrder: 5  },
  { slug: 'dressing-instruments',          name: { EN: 'Dressing Instruments',                            DE: 'Verbandsinstrumente',                             ES: 'Instrumentos de Vendaje',                           TR: 'Pansuman Aletleri',                               FR: 'Instruments de Pansements' },               sortOrder: 6  },
  { slug: 'gynecology-instruments',        name: { EN: 'Gynecology Instruments',                          DE: 'Gynäkologieinstrumente',                          ES: 'Instrumentos de Ginecología',                       TR: 'Jinekoloji Aletleri',                             FR: 'Instruments de Gynécologie' },              sortOrder: 7  },
  { slug: 'holloware',                     name: { EN: 'Holloware',                                       DE: 'Hohlware',                                        ES: 'Utensilios Huecos',                                 TR: 'İçi Boş Ekipmanlar',                              FR: 'Produits Creux' },                          sortOrder: 8  },
  { slug: 'forceps',                       name: { EN: 'Forceps',                                         DE: 'Pinzetten & Klemmen',                             ES: 'Pinzas',                                            TR: 'Forseps',                                         FR: 'Pinces' },                                  sortOrder: 9  },
  { slug: 'hemostatic-forceps',            name: { EN: 'Hemostatic Forceps',                              DE: 'Hämostatische Klemmen',                           ES: 'Pinzas Hemostáticas',                               TR: 'Hemostatik Forseps',                              FR: 'Pinces Hémostatiques' },                    sortOrder: 10 },
  { slug: 'instrument-packs',              name: { EN: 'Instrument Packs',                                DE: 'Instrumentensets',                                ES: 'Kits de Instrumentos',                              TR: 'Alet Setleri',                                    FR: "Kits d'Instruments" },                      sortOrder: 11 },
  { slug: 'liver-gallbladder-kidney-urology', name: { EN: 'Liver, Gall Bladder, Kidney & Urology Instruments', DE: 'Leber-, Gallenblasen-, Nieren- & Urologieinstrumente', ES: 'Instrumentos de Hígado, Vesícula y Urología',  TR: 'Karaciğer, Safra Kesesi ve Üroloji Aletleri',     FR: 'Instruments Hépatiques, Rénaux et Urologiques' }, sortOrder: 12 },
  { slug: 'neurosurgery-instruments',      name: { EN: 'Neurosurgery Instruments',                        DE: 'Neurochirurgieinstrumente',                       ES: 'Instrumentos de Neurocirugía',                      TR: 'Beyin Cerrahisi Aletleri',                        FR: 'Instruments de Neurochirurgie' },           sortOrder: 13 },
  { slug: 'ophthalmic-instruments',        name: { EN: 'Ophthalmic Instruments',                          DE: 'Ophthalmologieinstrumente',                       ES: 'Instrumentos Oftálmicos',                           TR: 'Oftalmoloji Aletleri',                            FR: 'Instruments Ophtalmiques' },                sortOrder: 14 },
  { slug: 'oral-maxillofacial-instruments',name: { EN: 'Oral & Maxillofacial Instruments',                DE: 'Oral- und Kieferchirurgieinstrumente',             ES: 'Instrumentos Orales y Maxilofaciales',              TR: 'Oral ve Maksillofasiyal Aletler',                 FR: 'Instruments Bucco-Maxillofaciaux' },        sortOrder: 15 },
  { slug: 'otology-instruments',           name: { EN: 'Otology Instruments',                             DE: 'Otologieinstrumente',                             ES: 'Instrumentos de Otología',                          TR: 'Otoloji Aletleri',                                FR: "Instruments d'Otologie" },                  sortOrder: 16 },
  { slug: 'podiatry',                      name: { EN: 'Podiatry',                                        DE: 'Podologie',                                       ES: 'Podología',                                         TR: 'Podiyatri',                                       FR: 'Podologie' },                               sortOrder: 17 },
  { slug: 'probes-cotton-applicators-spatulas', name: { EN: 'Probes, Cotton Applicators & Spatulas',      DE: 'Sonden, Wattestäbchen & Spatel',                  ES: 'Sondas, Aplicadores de Algodón y Espátulas',        TR: 'Sondalar, Pamuk Aplikatörleri ve Spatulalar',     FR: 'Sondes, Applicateurs et Spatules' },        sortOrder: 18 },
  { slug: 'retractors',                    name: { EN: 'Retractors',                                      DE: 'Wundspreizer',                                    ES: 'Retractores',                                       TR: 'Retraktörler',                                    FR: 'Écarteurs' },                               sortOrder: 19 },
  { slug: 'rhinology-instruments',         name: { EN: 'Rhinology Instruments',                           DE: 'Rhinologieinstrumente',                           ES: 'Instrumentos de Rinología',                         TR: 'Rinoloji Aletleri',                               FR: 'Instruments de Rhinologie' },               sortOrder: 20 },
  { slug: 'scalpels-knives',               name: { EN: 'Scalpels & Knives',                               DE: 'Skalpelle & Messer',                              ES: 'Bisturís y Cuchillos',                              TR: 'Bistüriler ve Bıçaklar',                           FR: 'Scalpels et Couteaux' },                    sortOrder: 21 },
  { slug: 'scissors',                      name: { EN: 'Scissors',                                        DE: 'Scheren',                                         ES: 'Tijeras',                                           TR: 'Makaslar',                                        FR: 'Ciseaux' },                                 sortOrder: 22 },
  { slug: 'sterilization-instruments',     name: { EN: 'Sterilization Instruments',                       DE: 'Sterilisationsinstrumente',                       ES: 'Instrumentos de Esterilización',                    TR: 'Sterilizasyon Aletleri',                          FR: 'Instruments de Stérilisation' },            sortOrder: 23 },
  { slug: 'stomach-intestine-rectum',      name: { EN: 'Stomach, Intestine & Rectum Instruments',         DE: 'Magen-, Darm- und Rektuminstrumente',              ES: 'Instrumentos para Estómago, Intestino y Recto',     TR: 'Mide, Bağırsak ve Rektum Aletleri',               FR: 'Instruments pour Estomac, Intestin et Rectum' }, sortOrder: 24 },
  { slug: 'suture-instruments',            name: { EN: 'Suture Instruments',                              DE: 'Nahtinstrumente',                                 ES: 'Instrumentos de Sutura',                            TR: 'Sütür Aletleri',                                  FR: 'Instruments de Suture' },                   sortOrder: 25 },
  { slug: 'thorax-cardiovascular',         name: { EN: 'Thorax & Cardiovascular Instruments',             DE: 'Thorax- und Herz-Kreislauf-Instrumente',           ES: 'Instrumentos Torácicos y Cardiovasculares',         TR: 'Toraks ve Kardiyovasküler Aletler',               FR: 'Instruments Thoraciques et Cardiovasculaires' }, sortOrder: 26 },
  { slug: 'tonsillectomy-laryngo-bronchoscopy', name: { EN: 'Tonsillectomy & Laryngo-bronchoscopy Instruments', DE: 'Tonsillektomie- und Laryngo-Bronchoskopieinstrumente', ES: 'Instrumentos de Amigdalectomía y Laringoscopia', TR: 'Tonsillektomi ve Laringoskopi Aletleri',        FR: 'Instruments de Tonsillectomie et Laryngoscopie' }, sortOrder: 27 },
  { slug: 'tracheotomy-instruments',       name: { EN: 'Tracheotomy Instruments',                         DE: 'Tracheotomieinstrumente',                         ES: 'Instrumentos de Traqueotomía',                      TR: 'Trakeotomi Aletleri',                             FR: 'Instruments de Trachéotomie' },             sortOrder: 28 },
  { slug: 'trocars-suction-tubes-cannulas',name: { EN: 'Trocars, Suction Tubes & Cannulas',               DE: 'Trokare, Absaugrohre & Kanülen',                  ES: 'Trocares, Tubos de Succión y Cánulas',              TR: 'Trokarlar, Aspirasyon Tüpleri ve Kanüller',        FR: "Trocarts, Tubes d'Aspiration et Canules" }, sortOrder: 29 },
  { slug: 'electrosurgical-instruments',   name: { EN: 'Electrosurgical Instruments (Coming Soon)',        DE: 'Elektrochirurgieinstrumente (Demnächst)',          ES: 'Instrumentos Electroquirúrgicos (Próximamente)',    TR: 'Elektrocerrahi Aletleri (Yakında)',                FR: 'Instruments Électrochirurgicaux (Bientôt)' }, sortOrder: 30 },
];

// ─── PRODUCTS ─────────────────────────────────────────────────────────────────
const PRODUCTS = [
  // ── SCISSORS ──────────────────────────────────────────────────────────────
  {
    slug: 'dressing-scissors',
    categorySlug: 'scissors',
    Language: productLang('Dressing Scissors', 'General-purpose surgical scissors', 'High-quality stainless steel dressing scissors available in straight configurations with sharp/sharp, sharp/blunt and blunt/blunt blade combinations.'),
    Models: [
      model('Straight, Sharp/Sharp', 'SCR-104-14', '14cm, 15cm, 18cm'),
      model('Straight, Sharp/Blunt', 'SCR-102-14', '14cm, 15cm, 18cm'),
      model('Straight, Blunt/Blunt', 'SCR-100-10', '14cm, 15cm, 18cm'),
    ],
  },
  {
    slug: 'umbilical-cord-scissors',
    categorySlug: 'scissors',
    Language: productLang('Umbilical Cord Scissors', 'Neonatal scissors', 'Specially designed scissors for cutting the umbilical cord in neonatal procedures.'),
    Models: [model('Standard', 'SCR-308-10', '10cm')],
  },
  {
    slug: 'iris-scissors',
    categorySlug: 'scissors',
    Language: productLang('Iris Scissors', 'Fine delicate scissors', 'Fine-bladed scissors used for delicate cutting in ophthalmic and microsurgery procedures.'),
    Models: [
      model('Straight', 'SCR-160-11', '9cm, 10cm, 11.5cm'),
      model('Curved', 'SCR-161-11', '9cm, 10cm, 11.5cm'),
    ],
  },
  {
    slug: 'stevens-scissors',
    categorySlug: 'scissors',
    Language: productLang('Stevens Scissors', 'Tenotomy scissors', 'Delicate scissors used for tenotomy and fine tissue dissection.'),
    Models: [model('Straight', 'SCR-315-14', '14cm')],
  },
  {
    slug: 'lister-bandage-scissors',
    categorySlug: 'scissors',
    Language: productLang('Lister Bandage Scissors', 'Angled bandage scissors', 'Angled scissors with a blunt lower blade designed to cut bandages without injuring the patient.'),
    Models: [model('Angled', 'SCR-303-18', '14cm, 18cm, 20cm')],
  },
  {
    slug: 'fox-scissors',
    categorySlug: 'scissors',
    Language: productLang('Fox Scissors', 'Ophthalmic scissors', 'Curved scissors designed for ophthalmic and delicate tissue procedures.'),
    Models: [model('Curved', 'SCR-184-11', '11cm')],
  },
  {
    slug: 'braun-stadler-episiotomy-scissors',
    categorySlug: 'scissors',
    Language: productLang('Braun Stadler Episiotomy Scissors', 'Obstetric scissors', 'Used in obstetric procedures for episiotomy.'),
    Models: [model('Standard', 'SCR-530-13', '11.5cm, 13cm')],
  },
  {
    slug: 'strabismus-scissors',
    categorySlug: 'scissors',
    Language: productLang('Strabismus Scissors', 'Eye muscle scissors', 'Used in ophthalmic surgery for cutting eye muscles in strabismus correction.'),
    Models: [model('Straight', 'SCR-144-11', '11.5cm')],
  },
  {
    slug: 'tough-cut-scissors',
    categorySlug: 'scissors',
    Language: productLang('Tough Cut Scissors', 'Heavy-duty scissors', 'Heavy-duty scissors with red handle rings and optional probe tip for cutting tough materials.'),
    Models: [
      model('With Probe', 'SCR-363-18', '15.5cm'),
      model('With Probe (Large)', 'SCR-365-18', '18.5cm'),
      model('Without Probe', 'SCR-366-18', '18.5cm'),
    ],
  },
  {
    slug: 'pocket-scissors',
    categorySlug: 'scissors',
    Language: productLang('Pocket Scissors', 'Compact scissors with varied ring sizes', 'Compact scissors available in sharp/sharp, sharp/blunt and blunt/blunt configurations with equal or small/large ring options.'),
    Models: [
      model('Blunt/Blunt, Small & Large Ring', 'SCR-370-13', '13cm'),
      model('Sharp/Blunt, Small & Large Ring', 'SCR-372-13', '13cm'),
      model('Sharp/Sharp, Small & Large Ring', 'SCR-374-13', '13cm'),
      model('Blunt/Blunt, Equal Ring', 'SCR-376-13', '13cm'),
      model('Sharp/Blunt, Equal Ring', 'SCR-378-13', '13cm'),
      model('Sharp/Sharp, Equal Ring', 'SCR-380-13', '13cm'),
    ],
  },
  {
    slug: 'yasargill-scissors',
    categorySlug: 'scissors',
    Language: productLang('Yasargill Scissors', 'Micro neurosurgical scissors', 'Fine neurosurgical scissors for use in microvascular and brain surgery.'),
    Models: [model('Straight', 'SCR-448-15', '15cm')],
  },
  {
    slug: 'westcott-scissors',
    categorySlug: 'scissors',
    Language: productLang('Westcott Scissors', 'Ophthalmic spring scissors', 'Spring-action scissors for ophthalmic and fine tissue procedures.'),
    Models: [model('Curved', 'SCR-398-11', '11cm')],
  },
  {
    slug: 'vannas-scissors',
    categorySlug: 'scissors',
    Language: productLang('Vannas Scissors', 'Micro ophthalmic scissors', 'Ultra-fine scissors for anterior segment ophthalmic surgery.'),
    Models: [model('Standard', 'SCR-486-08', '8cm')],
  },

  // ── HEMOSTATIC FORCEPS ────────────────────────────────────────────────────
  {
    slug: 'halstead-mosquito-forceps',
    categorySlug: 'hemostatic-forceps',
    Language: productLang('Halstead Mosquito Forceps', 'Fine haemostatic clamps', 'Small haemostatic forceps used to clamp small blood vessels and tissue during surgery.'),
    Models: [
      model('Straight, Serrated', 'HFC-135-13S', '13cm, 14cm, 16cm'),
      model('Curved, Serrated', 'HFC-135-13C', '13cm, 14cm, 16cm'),
      model('Straight, Serrated, 1×2 Teeth', 'HFC-136-13', '13cm, 14cm, 16cm'),
      model('Curved, Serrated, 1×2 Teeth', 'HFC-137-13', '13cm, 14cm, 16cm'),
    ],
  },
  {
    slug: 'spencer-wells-artery-forceps',
    categorySlug: 'hemostatic-forceps',
    Language: productLang('Spencer Wells Artery Forceps', 'Haemostatic artery forceps', 'General-purpose haemostatic forceps for clamping blood vessels.'),
    Models: [
      model('Straight, Serrated', 'HFC-160-14', '14cm, 15cm, 18cm'),
      model('Curved, Serrated', 'HFC-168-14', '13cm, 15cm, 18cm'),
    ],
  },
  {
    slug: 'rochester-pean-forceps',
    categorySlug: 'hemostatic-forceps',
    Language: productLang('Rochester-Pean Forceps', 'Heavy haemostatic forceps', 'Large haemostatic forceps for clamping vessels and pedicles.'),
    Models: [model('Straight, Serrated', 'HFC-169-14', '13cm, 15cm, 18cm')],
  },
  {
    slug: 'kocher-haemostatic-forceps',
    categorySlug: 'hemostatic-forceps',
    Language: productLang('Kocher Haemostatic Forceps', 'Toothed haemostatic forceps', 'Strong haemostatic forceps with rat-tooth tip to prevent slipping on tissue.'),
    Models: [model('Straight, Serrated, 1×2 Teeth', 'HFC-166-14', '13cm, 14cm, 15cm')],
  },
  {
    slug: 'crile-rankin-forceps',
    categorySlug: 'hemostatic-forceps',
    Language: productLang('Crile Rankin Forceps', 'Haemostatic forceps', 'Used for clamping blood vessels and tissue during surgery.'),
    Models: [model('Straight, Serrated', 'HFC-150-16', '16cm')],
  },
  {
    slug: 'dunhill-artery-forceps',
    categorySlug: 'hemostatic-forceps',
    Language: productLang('Dunhill Artery Forceps', 'Curved artery forceps', 'Curved haemostatic forceps designed for use in thyroid and neck surgery.'),
    Models: [model('Curved, Serrated', 'HFC-191-13', '13cm')],
  },
  {
    slug: 'leriche-forceps',
    categorySlug: 'hemostatic-forceps',
    Language: productLang('Leriche Forceps', 'Vascular forceps', 'Used in vascular surgery for clamping blood vessels.'),
    Models: [model('Curved, Serrated', 'HFC-155-15', '15cm')],
  },

  // ── FORCEPS (TISSUE / DRESSING / SPONGE) ─────────────────────────────────
  {
    slug: 'allis-tissue-forceps',
    categorySlug: 'forceps',
    Language: productLang('Allis Tissue Forceps', 'Grasping forceps', 'Used to grasp and hold tissue without crushing during surgery.'),
    Models: [model('3×4 Teeth', 'SIR-102-15', '14cm, 15.5cm, 18cm')],
  },
  {
    slug: 'rampley-sponge-holding-forceps',
    categorySlug: 'forceps',
    Language: productLang('Rampley Sponge Holding Forceps', 'Swab and sponge holder', 'Used to hold swabs or sponges for applying antiseptics and cleaning wounds.'),
    Models: [model('Serrated Jaws', 'CFD-138-18', '18cm, 20cm, 24cm')],
  },
  {
    slug: 'forster-sponge-holding-forceps',
    categorySlug: 'forceps',
    Language: productLang('Forster Sponge Holding Forceps', 'Ring-end sponge holder', 'Ring-handled forceps for holding swabs and sponges.'),
    Models: [model('Serrated Jaws', 'CFD-134-24', '18cm, 20cm, 24cm')],
  },
  {
    slug: 'collin-dressing-forceps',
    categorySlug: 'forceps',
    Language: productLang('Collin Dressing Forceps', 'Screw-joint dressing forceps', 'Used for holding and applying dressings with a locking screw joint.'),
    Models: [model('Straight, Serrated, Screw Joint', 'CFD-118-20', '20cm, 25cm')],
  },
  {
    slug: 'littlewoods-tissue-forceps',
    categorySlug: 'forceps',
    Language: productLang('Littlewoods Tissue Forceps', 'Toothed tissue holding forceps', 'Used to grasp and retract tissue during surgical procedures.'),
    Models: [model('Straight, 2×3 Teeth', 'SIR-118-18', '23cm')],
  },
  {
    slug: 'vasectomy-forceps',
    categorySlug: 'forceps',
    Language: productLang('Vasectomy Forceps', 'No-scalpel vasectomy forceps', 'Specialized forceps used in no-scalpel vasectomy procedures.'),
    Models: [
      model('Blunt', 'URG-103-15', '14cm, 16cm'),
      model('Sharp', 'URG-104-15', '14cm, 16cm'),
    ],
  },
  {
    slug: 'laborde-dilating-forceps',
    categorySlug: 'forceps',
    Language: productLang('La-Borde Dilating Forceps', 'Tracheal dilating forceps', 'Used for dilating the trachea in tracheostomy procedures.'),
    Models: [model('Curved', 'TRY-102-14', '14cm')],
  },
  {
    slug: 'magill-forceps',
    categorySlug: 'forceps',
    Language: productLang('Magill Forceps', 'Endotracheal tube forceps', 'Used to guide endotracheal tubes and nasogastric tubes during intubation.'),
    Models: [
      model('Curved, Serrated — Adult', 'ANS-100-15', '21cm'),
      model('Curved, Serrated — Paediatric', 'ANS-100-15', '17cm'),
      model('Curved, Serrated — Large Adult', 'ANS-100-15', '25cm'),
    ],
  },

  // ── DISSECTING FORCEPS ────────────────────────────────────────────────────
  {
    slug: 'adson-forceps',
    categorySlug: 'forceps',
    Language: productLang('Adson Forceps', 'Tissue dissecting forceps', 'Fine thumb forceps widely used in general and plastic surgery for skin and tissue handling.'),
    Models: [
      model('Serrated', 'FCP-112-12', '12cm, 15cm'),
      model('Toothed, 1×2 Teeth', 'FCP-148-12', '12cm, 15cm'),
    ],
  },
  {
    slug: 'thumb-tissue-forceps',
    categorySlug: 'forceps',
    Language: productLang('Thumb Tissue Forceps', 'General dissecting forceps', 'Standard thumb forceps for tissue handling in surgical procedures.'),
    Models: [
      model('Non-Tooth', 'FCP-100-14', '10cm, 11cm, 13cm'),
      model('1×2 Teeth', 'FCP-268-14', '10cm, 11cm, 13cm'),
    ],
  },
  {
    slug: 'iris-forceps',
    categorySlug: 'forceps',
    Language: productLang('Iris Forceps', 'Fine tissue forceps', 'Delicate forceps for ophthalmic and microsurgical tissue handling.'),
    Models: [
      model('Non-Tooth, Straight', 'FCP-526-10', '10cm'),
      model('Toothed, 1×2 Teeth', 'FCP-530-10', '10cm'),
    ],
  },
  {
    slug: 'mcindoe-forceps',
    categorySlug: 'forceps',
    Language: productLang('McIndoe Forceps', 'Tissue handling forceps', 'Serrated thumb forceps used in plastic and reconstructive surgery.'),
    Models: [model('Straight, Serrated', 'FCP-207-13', '13cm, 15cm')],
  },
  {
    slug: 'gillies-forceps',
    categorySlug: 'forceps',
    Language: productLang('Gillies Forceps', 'Rat-tooth tissue forceps', 'Toothed forceps with cross-serrated jaws for secure tissue grasping.'),
    Models: [model('Cross Serrated, 1×2 Teeth', 'FCP-158-15', '15cm')],
  },
  {
    slug: 'treves-forceps',
    categorySlug: 'forceps',
    Language: productLang('Treves Forceps', 'Toothed tissue forceps', 'Used for grasping and holding tissue securely.'),
    Models: [model('Toothed, 1×2 Teeth', 'FCP-206-13', '12.7cm, 15cm')],
  },

  // ── NEEDLE HOLDERS ─────────────────────────────────────────────────────────
  {
    slug: 'mayo-hegar-needle-holder',
    categorySlug: 'suture-instruments',
    Language: productLang('Mayo Hegar Needle Holder', 'General-purpose needle holder', 'Standard needle holder for most suturing applications.'),
    Models: [model('Standard', 'SRE-100-14', '12cm, 13cm, 14cm')],
  },
  {
    slug: 'crile-wood-needle-holder',
    categorySlug: 'suture-instruments',
    Language: productLang('Crile Wood Needle Holder', 'Heavy needle holder', 'Heavy-duty needle holder for deep tissue suturing.'),
    Models: [model('Standard', 'SRE-102-15', '15cm, 18cm, 20cm')],
  },
  {
    slug: 'kilner-needle-holder',
    categorySlug: 'suture-instruments',
    Language: productLang('Kilner Needle Holder', 'Plastic surgery needle holder', 'Used in plastic and reconstructive surgery for fine suturing.'),
    Models: [model('Standard', 'SRE-116-14', '14cm')],
  },
  {
    slug: 'baumgartner-needle-holder',
    categorySlug: 'suture-instruments',
    Language: productLang('Baumgartner Needle Holder', 'Needle holder with scissors', 'Combined needle holder and scissors for suturing in confined spaces.'),
    Models: [model('Standard', 'SRE-122-14', '14cm')],
  },
  {
    slug: 'halsey-needle-holder',
    categorySlug: 'suture-instruments',
    Language: productLang('Halsey Needle Holder', 'Fine needle holder', 'Lightweight needle holder for delicate suturing procedures.'),
    Models: [model('Standard', 'SRE-112-12', '13cm, 15cm')],
  },
  {
    slug: 'neivert-needle-holder',
    categorySlug: 'suture-instruments',
    Language: productLang('Neivert Needle Holder', 'Ophthalmic needle holder', 'Used for fine suturing in ophthalmic surgery.'),
    Models: [model('Standard', 'SRE-118-13', '13cm')],
  },

  // ── T.C. NEEDLE HOLDERS ────────────────────────────────────────────────────
  {
    slug: 'tc-mayo-hegar-needle-holder',
    categorySlug: 'suture-instruments',
    Language: productLang('Mayo Hegar Needle Holder (T.C.)', 'Tungsten Carbide needle holder', 'Premium tungsten carbide insert jaws for superior grip and longevity.'),
    Models: [model('Cross Serrated Jaws', 'SRE-100-15 TC', '15cm')],
  },
  {
    slug: 'tc-crile-wood-needle-holder',
    categorySlug: 'suture-instruments',
    Language: productLang('Crile Wood Needle Holder (T.C.)', 'Tungsten Carbide needle holder', 'Premium tungsten carbide insert jaws for superior grip and longevity.'),
    Models: [model('Cross Serrated Jaws', 'SRE-102-15 TC', '15cm')],
  },
  {
    slug: 'tc-derf-needle-holder',
    categorySlug: 'suture-instruments',
    Language: productLang('Derf Needle Holder (T.C.)', 'Fine Tungsten Carbide needle holder', 'Fine T.C. needle holder for microsurgical and ophthalmic suturing.'),
    Models: [model('Serrated Jaws', 'SRE-106-12 TC', '12cm')],
  },
  {
    slug: 'tc-kilner-needle-holder',
    categorySlug: 'suture-instruments',
    Language: productLang('Kilner Needle Holder (T.C.)', 'Tungsten Carbide plastic surgery needle holder', 'T.C. version for plastic surgery with superior needle grip.'),
    Models: [model('Bended', 'SRE-116-14 TC', '14cm')],
  },
  {
    slug: 'tc-olsen-hegar-needle-holder',
    categorySlug: 'suture-instruments',
    Language: productLang('Olsen Hegar Needle Holder (T.C.)', 'Combination T.C. needle holder/scissors', 'T.C. needle holder with built-in scissors for cut-and-tie procedures.'),
    Models: [model('Standard', 'SRE-148-14 TC', '14cm')],
  },
  {
    slug: 'tc-gillies-needle-holder',
    categorySlug: 'suture-instruments',
    Language: productLang('Gillies Needle Holder (T.C.)', 'T.C. plastic surgery needle holder', 'Premium tungsten carbide version for plastic and reconstructive surgery.'),
    Models: [model('Standard', 'SRE-150-16 TC', '16cm')],
  },

  // ── RETRACTORS ─────────────────────────────────────────────────────────────
  {
    slug: 'farabeuf-retractor',
    categorySlug: 'retractors',
    Language: productLang('Farabeuf Retractor', 'Double-ended general retractor', 'Double-ended hand retractor for general soft tissue retraction.'),
    Models: [model('Double Ended', 'RET-378-00', '12cm, 15cm')],
  },
  {
    slug: 'senn-mueller-retractor',
    categorySlug: 'retractors',
    Language: productLang('Senn Mueller Retractor', 'Sharp pronged retractor', 'Double-ended retractor with sharp 3-prong end and flat end for superficial retraction.'),
    Models: [model('Sharp, 3 Prongs, Double Ended', 'RET-372-15', '15cm')],
  },
  {
    slug: 'collin-hartmann-retractor',
    categorySlug: 'retractors',
    Language: productLang('Collin-Hartmann Retractor', 'Abdominal retractor', 'Used for abdominal retraction in general surgery.'),
    Models: [model('Standard', 'RET-268-16', '20cm')],
  },
  {
    slug: 'mathieu-retractor',
    categorySlug: 'retractors',
    Language: productLang('Mathieu Retractor', 'Self-retaining retractor', 'Self-retaining retractor for perineal and vaginal surgery.'),
    Models: [model('Standard', 'RET-273-17', '17.5cm')],
  },
  {
    slug: 'czerny-retractor',
    categorySlug: 'retractors',
    Language: productLang('Czerny Retractor', 'Paired retractor set', 'Paired retractors used in abdominal and thoracic surgery.'),
    Models: [model('Set of 2 (Fig.01 & Fig.02)', 'RET-272-01', '23cm')],
  },
  {
    slug: 'lsane-retaining-retractor',
    categorySlug: 'retractors',
    Language: productLang('Lsane Retaining Retractor', 'General retaining retractor', 'Used to hold tissue back and maintain exposure during surgery.'),
    Models: [model('Standard', 'RET-266-17', '12cm, 15cm')],
  },
  {
    slug: 'balfour-abdominal-retractor',
    categorySlug: 'retractors',
    Language: productLang('Balfour Abdominal Retractor', 'Self-retaining abdominal retractor', 'Self-retaining three-blade retractor for maintaining abdominal exposure.'),
    Models: [
      model('Solid Side Blades, 7" Spread', 'RET-191-18', '—'),
      model('Solid Side Blades, 10" Spread', 'RET-191-18', '—'),
    ],
  },
  {
    slug: 'baby-balfour-retractor',
    categorySlug: 'retractors',
    Language: productLang('Baby Balfour Retractor', 'Paediatric abdominal retractor', 'Smaller version of the Balfour retractor for paediatric and small-frame patients.'),
    Models: [model('Blade 27cm, Opening 90mm', 'RET-188-13', '—')],
  },
  {
    slug: 'gosset-retractor',
    categorySlug: 'retractors',
    Language: productLang('Gosset Retractor', 'Abdominal self-retaining retractor', 'Self-retaining retractor used in lower abdominal surgery.'),
    Models: [model('Standard', 'RET-187-18', '14cm, 15cm, 18cm')],
  },

  // ── SCALPEL HANDLES & BLADES ──────────────────────────────────────────────
  {
    slug: 'scalpel-handles',
    categorySlug: 'scalpels-knives',
    Language: productLang('Scalpel Handles', 'Stainless steel scalpel handles', 'High-quality stainless steel scalpel handles compatible with standard disposable blades.'),
    Models: [
      model('No. 3', 'SCP-100-03', '12.7cm'),
      model('No. 3 Graduated', 'SCP-100-03G', '12cm'),
      model('No. 4', 'SCP-101-04', '13.5cm'),
      model('No. 7', 'SCP-103-07', '16cm'),
      model('No. 8', 'SCP-105-08', '13.5cm'),
      model('Barron Scalpel Handle', 'SCP-138-13', '13.5cm'),
    ],
  },
  {
    slug: 'scalpel-blades',
    categorySlug: 'scalpels-knives',
    Language: productLang('Scalpel Blades', 'Sterile disposable blades', 'Sterile, individually packed disposable scalpel blades in various sizes.'),
    Models: [
      model('No. 10', 'SCP-111-10', '—'),
      model('No. 11', 'SCP-111-11', '—'),
      model('No. 12', 'SCP-111-12', '—'),
      model('No. 13', 'SCP-111-13', '—'),
      model('No. 15', 'SCP-111-15', '—'),
      model('No. 16', 'SCP-111-16', '—'),
      model('No. 17', 'SCP-111-17', '—'),
      model('No. 18', 'SCP-111-18', '—'),
      model('No. 19', 'SCP-111-19', '—'),
    ],
  },

  // ── DENTAL / ORAL INSTRUMENTS ─────────────────────────────────────────────
  {
    slug: 'dental-extraction-forceps',
    categorySlug: 'oral-maxillofacial-instruments',
    Language: productLang('Dental Extraction Forceps', 'Tooth extraction forceps', 'Forceps designed for the extraction of specific teeth.'),
    Models: [
      model('Pre-Molar — No. 74', 'DNL-150-74', '—'),
      model('Upper Right Molar — No. 94', 'DNL-156-94', '—'),
    ],
  },
  {
    slug: 'dental-syringe',
    categorySlug: 'oral-maxillofacial-instruments',
    Language: productLang('Dental Syringe', 'Local anaesthetic syringe', 'Aspirating dental syringe compatible with 2.2ml and 1.7ml cartridges.'),
    Models: [model('2.2ml & 1.7ml Removable Cartridge', 'DNL-900-01', '—')],
  },
  {
    slug: 'college-tweezer-forceps',
    categorySlug: 'oral-maxillofacial-instruments',
    Language: productLang('College Tweezer Forceps', 'Dental tweezers', 'Used to transfer small items and apply dressings in dental procedures.'),
    Models: [model('Curved', 'DNL-435-15', '—')],
  },
  {
    slug: 'dental-mirror',
    categorySlug: 'oral-maxillofacial-instruments',
    Language: productLang('Dental Mirror', 'Intraoral examination mirror', 'Used for intraoral examination and reflecting light onto tooth surfaces.'),
    Models: [model('No. 4 (Ø22.00mm)', 'DNL-441-04', '—')],
  },
  {
    slug: 'dental-restorative-instruments',
    categorySlug: 'oral-maxillofacial-instruments',
    Language: productLang('Dental Restorative Instruments', 'Filling and restoration instruments', 'Double-ended instruments for placing and shaping dental restorations.'),
    Models: [
      model('Dental Probe, Angled', 'DNL-905-16', '—'),
      model('Flat Plastic Filling, Double Ended', 'DNL-689-08', '17cm'),
      model('Amalgam Condenser, Double Ended', 'DNL-906-17', '16.5cm'),
      model('Burnisher Ball Ended, Double Ended', 'DNL-847-18', '17.5cm'),
      model('Spoon Excavator, Double Ended', 'DNL-753-25', '17cm'),
      model('Ward Carver, Double Ended', 'DNL-811-02', '16.5cm'),
      model('Spatula, Double Ended', 'DNL-907-16', '16.5cm'),
    ],
  },

  // ── OPHTHALMIC INSTRUMENTS ────────────────────────────────────────────────
  {
    slug: 'paufique-forceps',
    categorySlug: 'ophthalmic-instruments',
    Language: productLang('Paufique Forceps', 'Corneal forceps', 'Used for grasping the cornea during ophthalmic surgery.'),
    Models: [model('Straight, Serrated', 'FRC-440-10', '10cm')],
  },
  {
    slug: 'moorfield-eye-forceps',
    categorySlug: 'ophthalmic-instruments',
    Language: productLang('Moorfield Eye Forceps', 'Plain jaw ophthalmic forceps', 'Used for grasping fine tissue in eye surgery.'),
    Models: [model('Straight, Plain Jaws', 'FCP-439-11', '11cm')],
  },
  {
    slug: 'bonaccolto-forceps',
    categorySlug: 'ophthalmic-instruments',
    Language: productLang('Bonaccolto Forceps', 'Fixation forceps', 'Used for fixing and stabilising the eye during surgery.'),
    Models: [model('Straight, Serrated', 'FCP-520-08', '8.5cm')],
  },
  {
    slug: 'foester-forceps',
    categorySlug: 'ophthalmic-instruments',
    Language: productLang('Foester Forceps', 'Iris tissue forceps', 'Used for holding iris tissue during ophthalmic procedures.'),
    Models: [model('Straight, 1×2 Teeth', 'FCP-522-08', '10.5cm')],
  },
  {
    slug: 'st-martin-forceps',
    categorySlug: 'ophthalmic-instruments',
    Language: productLang('St. Martin Forceps', 'Toothed ophthalmic forceps', 'Used for tissue grasping in anterior segment surgery.'),
    Models: [model('Toothed', 'FCP-524-10', '10cm')],
  },
  {
    slug: 'eye-curettes',
    categorySlug: 'ophthalmic-instruments',
    Language: productLang('Eye Curettes', 'Chalazion and lid curettes', 'Used for curettage of chalazion and eyelid lesions.'),
    Models: [
      model('Lamberts Chalazion Curette — Round 1.5mm', 'OTH-304-01', '12.5cm'),
      model('Meyhoefer Eye Curette — Ø0.5mm', 'OTH-303-01', '12.5cm'),
      model('Herbra Curette — Oval 1mm', 'OTH-304-01', '12.5cm'),
    ],
  },
  {
    slug: 'eye-speculum',
    categorySlug: 'ophthalmic-instruments',
    Language: productLang('Eye Speculum', 'Lid speculum (Barraquer style)', 'Used to hold the eyelids open during ophthalmic examination and surgery.'),
    Models: [
      model('Barraquer — Close Loop, Adult', 'OTH-102-04', '4.5cm'),
      model('Kratz Barraquer — Open Loop', 'OTH-104-15', '4cm'),
      model('Lieberman — Adjustable', 'OTH-117-15', '8cm'),
    ],
  },

  // ── ENT INSTRUMENTS ───────────────────────────────────────────────────────
  {
    slug: 'hartmann-crocodile-forceps',
    categorySlug: 'otology-instruments',
    Language: productLang('Hartmann Crocodile Forceps', 'Ear alligator forceps', 'Used for removing foreign bodies and taking biopsies from the ear canal.'),
    Models: [
      model('Serrated', 'OTG-176-08', '8.5cm'),
      model('Extra Fine', 'OTG-176-08F', '8cm'),
      model('Cup', 'OTG-180-20', '8cm'),
      model('1×2 Teeth', 'OTG-178-08', '8cm'),
    ],
  },
  {
    slug: 'belluci-micro-ear-scissors',
    categorySlug: 'otology-instruments',
    Language: productLang('Belluci Micro Ear Scissors', 'Micro ear scissors', 'Delicate scissors for use in middle ear microsurgery.'),
    Models: [model('Standard', 'OTG-216-08', '5cm')],
  },
  {
    slug: 'hartmann-ear-speculum',
    categorySlug: 'otology-instruments',
    Language: productLang('Hartmann Ear Speculum', 'Aural speculum set', 'Used for examination of the external auditory canal and eardrum.'),
    Models: [model('3mm–7mm Set', 'OTG-100-00', '—')],
  },
  {
    slug: 'tumarkin-speculum',
    categorySlug: 'otology-instruments',
    Language: productLang('Tumarkin Speculum', 'Ear examination speculum', 'Used for examination of the ear canal.'),
    Models: [model('Ø5mm', 'OTG-119-06', '5cm')],
  },
  {
    slug: 'tuning-forks',
    categorySlug: 'otology-instruments',
    Language: productLang('Tuning Forks', 'Diagnostic tuning forks', 'Used in audiological assessment tests such as Rinne and Weber tests.'),
    Models: [
      model('Gardiner Brown Set', 'OTG-123-01', '—'),
      model('Dimeda Aluminium Set of 5', 'OTG-124-00', '—'),
      model('C128', 'OTG-126-01', '—'),
      model('C256', 'OTG-126-02', '—'),
      model('C512', 'OTG-126-03', '—'),
      model('C1024', 'OTG-126-04', '—'),
      model('C2048', 'OTG-126-05', '—'),
    ],
  },
  {
    slug: 'mcintosh-laryngoscope',
    categorySlug: 'otology-instruments',
    Language: productLang('Fibre Optic McIntosh Laryngoscope', 'Fibre optic laryngoscope set', 'Fibre optic laryngoscope with blades 2, 3, 4 and 5 for endotracheal intubation.'),
    Models: [model('Blades 2,3,4,5 — Medium Handle', 'ANS-102-00', '—')],
  },
  {
    slug: 'miller-laryngoscope',
    categorySlug: 'otology-instruments',
    Language: productLang('Fibre Optic Miller Laryngoscope', 'Straight blade laryngoscope set', 'Straight-blade laryngoscope for infant and paediatric intubation.'),
    Models: [model('Blades 2,3,4 — Medium Handle', 'ANS-106-00', '—')],
  },
  {
    slug: 'mini-otoscope',
    categorySlug: 'otology-instruments',
    Language: productLang('Mini-Otoscope', 'Pocket otoscope', 'Compact otoscope for examination of the external ear canal.'),
    Models: [
      model('Yellow', 'ANS-140-01Y', '—'),
      model('Black', 'ANS-140-01B', '—'),
    ],
  },

  // ── GYNECOLOGY ─────────────────────────────────────────────────────────────
  {
    slug: 'sims-speculum',
    categorySlug: 'gynecology-instruments',
    Language: productLang('Sims Speculum', 'Bivalve vaginal speculum', 'Single-ended retractor used to hold back the vaginal walls.'),
    Models: [model('Small / Medium / Large', 'GNY-129-00', '—')],
  },
  {
    slug: 'kristeller-vaginal-speculum',
    categorySlug: 'gynecology-instruments',
    Language: productLang('Kristeller Vaginal Speculum', 'Bivalve vaginal speculum', 'Used for examining the vagina and cervix.'),
    Models: [model('80×30mm Blade', 'GNY-113-02', '—')],
  },
  {
    slug: 'cusco-speculum',
    categorySlug: 'gynecology-instruments',
    Language: productLang('Cusco Speculum', 'Self-retaining bivalve speculum', 'Self-retaining speculum for gynaecological examination.'),
    Models: [model('Small / Medium / Large', 'GNY-100-03', '—')],
  },
  {
    slug: 'grave-speculum',
    categorySlug: 'gynecology-instruments',
    Language: productLang('Grave Speculum', 'Open-sided vaginal speculum', 'Open-sided speculum for improved access during procedures.'),
    Models: [model('Small / Medium / Large', 'GNY-104-02', '—')],
  },
  {
    slug: 'collin-speculum',
    categorySlug: 'gynecology-instruments',
    Language: productLang('Collin Speculum', 'Duckbill vaginal speculum', 'Duckbill-type speculum for gynaecological examination.'),
    Models: [model('Small / Medium / Large', 'GNY-107-03', '—')],
  },
  {
    slug: 'pederson-speculum',
    categorySlug: 'gynecology-instruments',
    Language: productLang('Pederson Speculum', 'Narrow blade vaginal speculum', 'Narrow blade speculum used for smaller patients and nulliparous women.'),
    Models: [model('Small / Medium / Large', 'GNY-112-02', '—')],
  },
  {
    slug: 'winterton-speculum',
    categorySlug: 'gynecology-instruments',
    Language: productLang('Winterton Speculum', 'Standard vaginal speculum', 'Standard speculum for routine gynaecological examination.'),
    Models: [model('Standard', 'GNY-080-01', '—')],
  },
  {
    slug: 'hegar-uterine-dilator',
    categorySlug: 'gynecology-instruments',
    Language: productLang('Hegar Uterine Dilator', 'Cervical dilator', 'Used to progressively dilate the cervix for intrauterine procedures.'),
    Models: [
      model('Single Ended, Ø1–26mm', 'GNY-156-01', '18.5cm'),
      model('Double Ended, Ø1–26mm', 'GNY-163-01', '20cm'),
    ],
  },
  {
    slug: 'teale-vulsellum-forceps',
    categorySlug: 'gynecology-instruments',
    Language: productLang('Teale Vulsellum Forceps', 'Cervical grasping forceps', 'Used to grasp and manipulate the cervix during gynaecological procedures.'),
    Models: [model('Curved, 3×4 Teeth', 'GNY-187-23', '18cm, 22cm')],
  },
  {
    slug: 'luer-tenaculum-forceps',
    categorySlug: 'gynecology-instruments',
    Language: productLang('Luer Tenaculum Forceps', 'Single-tooth tenaculum', 'Single-tooth forceps used to grasp the cervix during IUD insertion or biopsy.'),
    Models: [model('Straight, 1×1 Tooth', 'GNY-174-25', '21cm, 25cm')],
  },
  {
    slug: 'bonney-polypus-forceps',
    categorySlug: 'gynecology-instruments',
    Language: productLang('Bonney Polypus Forceps', 'Polyp removal forceps', 'Used for grasping and removing uterine polyps.'),
    Models: [model('Standard', 'GNY-310-24', '24cm')],
  },
  {
    slug: 'sims-uterine-curette',
    categorySlug: 'gynecology-instruments',
    Language: productLang('Sims Uterine Curette', 'Intrauterine curette', 'Used for curettage of the uterine lining.'),
    Models: [model('Double Ended', 'GNY-312-M', '—')],
  },
  {
    slug: 'iucd-removal-hook',
    categorySlug: 'gynecology-instruments',
    Language: productLang('IUCD Removal Hook', 'IUD retrieval hook', 'Used to retrieve intrauterine contraceptive devices.'),
    Models: [model('Standard', 'GNY-316-32', '32cm')],
  },
  {
    slug: 'galabin-uterine-sound',
    categorySlug: 'gynecology-instruments',
    Language: productLang('Galabin Uterine Sound', 'Graduated uterine sound', 'Used to measure the depth and direction of the uterine cavity.'),
    Models: [model('Graduated & Malleable', 'GNY-154-32', '32cm')],
  },
  {
    slug: 'spackmann-cannula',
    categorySlug: 'gynecology-instruments',
    Language: productLang('Spackmann Cannula', 'Uterine manipulation cannula', 'Used for uterine manipulation and dye injection during laparoscopy.'),
    Models: [model('Standard', 'GNY-318-38', '38cm')],
  },

  // ── BONE SURGERY ──────────────────────────────────────────────────────────
  {
    slug: 'neivert-osteotome',
    categorySlug: 'bone-surgery-instruments',
    Language: productLang('Neivert Osteotome', 'Bone chisel', 'Used in rhinoplasty and nasal bone surgery.'),
    Models: [model('Right', 'BOS-850-20', '—')],
  },
  {
    slug: 'howarths-periosteal-elevator',
    categorySlug: 'bone-surgery-instruments',
    Language: productLang('Howarths Periosteal Elevator', 'Periosteal elevator', 'Used to strip periosteum from bone surfaces.'),
    Models: [model('Standard', 'BOS-868-22', '22cm')],
  },
  {
    slug: 'simon-bone-curette',
    categorySlug: 'bone-surgery-instruments',
    Language: productLang('Simon Bone Curette', 'Oval bone curette', 'Used for curettage of bone cavities and lesions.'),
    Models: [model('Oval, Fig.0000–Fig.6', 'BO-400-01', '25cm')],
  },
  {
    slug: 'volkmann-bone-curette',
    categorySlug: 'bone-surgery-instruments',
    Language: productLang('Volkmann Bone Curette', 'Double-ended bone curette', 'Used for bone and soft tissue curettage.'),
    Models: [model('Oval, Fig.00–Fig.6', 'BO-380-01', '17.5cm')],
  },
  {
    slug: 'pennybacker-elevator',
    categorySlug: 'bone-surgery-instruments',
    Language: productLang('Pennybacker Elevator', 'Neurosurgical elevator', 'Used in neurosurgery for bone and dura elevation.'),
    Models: [model('Standard', 'BOS-854-16', '16cm')],
  },
  {
    slug: 'adson-dural-elevator',
    categorySlug: 'bone-surgery-instruments',
    Language: productLang('Adson Dural Elevator', 'Dural stripper', 'Used in neurosurgery for separating the dura from bone.'),
    Models: [model('Straight', 'BOS-856-16', '16cm')],
  },
  {
    slug: 'spike-bone-trethowan',
    categorySlug: 'bone-surgery-instruments',
    Language: productLang('Spike Bone Trethowan', 'Bone spike and lever', 'Used for bone lever and spike procedures in orthopaedic surgery.'),
    Models: [model('Standard', 'BO-858-16', '22cm')],
  },
  {
    slug: 'watson-cheyne-elevator',
    categorySlug: 'bone-surgery-instruments',
    Language: productLang('Watson Cheyne Elevator', 'Double-ended periosteal elevator', 'Double-ended elevator for separating periosteum from bone.'),
    Models: [model('Double Ended', 'BO-548-13', '19cm')],
  },

  // ── DIAGNOSTIC INSTRUMENTS ─────────────────────────────────────────────────
  {
    slug: 'buck-hammer',
    categorySlug: 'diagnostic-instruments',
    Language: productLang('Buck Hammer', 'Reflex hammer', 'Used for testing deep tendon reflexes.'),
    Models: [model('Standard', 'DIN-100-18', '18cm')],
  },
  {
    slug: 'dejerine-hammer',
    categorySlug: 'diagnostic-instruments',
    Language: productLang('Dejerine Hammer', 'Neurological reflex hammer', 'Used for neurological assessment of reflexes.'),
    Models: [
      model('Without Pin', 'DIN-101-20', '20cm'),
      model('With Pin', 'DIN-103-21', '21cm'),
    ],
  },
  {
    slug: 'taylor-hammer',
    categorySlug: 'diagnostic-instruments',
    Language: productLang('Taylor Hammer', 'Tomahawk reflex hammer', 'Tomahawk-shaped reflex hammer for testing deep tendon reflexes.'),
    Models: [model('Standard', 'DIN-105-20', '19cm')],
  },
  {
    slug: 'babinski-hammer',
    categorySlug: 'diagnostic-instruments',
    Language: productLang('Babinski Hammer', 'Neurological hammer', 'Used for testing the Babinski reflex and other neurological tests.'),
    Models: [model('Standard', 'DIN-104-22', '21cm')],
  },
  {
    slug: 'reflex-taylor-hammer',
    categorySlug: 'diagnostic-instruments',
    Language: productLang('Reflex Taylor Hammer', 'Lightweight reflex hammer', 'Lightweight version of the Taylor hammer.'),
    Models: [model('Standard', 'DIN-110-19', '19cm')],
  },
  {
    slug: 'telescopic-queen-hammer',
    categorySlug: 'diagnostic-instruments',
    Language: productLang('Telescopic Queen Hammer', 'Collapsible reflex hammer', 'Telescopic reflex hammer that collapses for easy portability.'),
    Models: [model('Standard', 'DIN-112-20', '20cm')],
  },
  {
    slug: 'queen-hammer',
    categorySlug: 'diagnostic-instruments',
    Language: productLang('Queen Hammer', 'Flexible handle reflex hammer', 'Reflex hammer with flexible plastic handle for comfortable grip.'),
    Models: [model('Flexible Plastic Handle', 'DIN-113-32', '34cm')],
  },
  {
    slug: 'wartenberg-pin-wheel',
    categorySlug: 'diagnostic-instruments',
    Language: productLang('Wartenberg Pin Wheel', 'Neurological pin wheel', 'Used for testing superficial pain, temperature, and touch sensation.'),
    Models: [model('Standard', 'DIN-114-19', '18cm')],
  },

  // ── PROBES & COTTON APPLICATORS ───────────────────────────────────────────
  {
    slug: 'probe-double-ended',
    categorySlug: 'probes-cotton-applicators-spatulas',
    Language: productLang('Probe Double Ended', 'Surgical probe', 'Double-ended probe for exploring wounds, sinuses and fistulas.'),
    Models: [model('1mm, 1.5mm, 2mm', 'PB-104-14', '14cm, 16cm')],
  },
  {
    slug: 'probe-with-eye',
    categorySlug: 'probes-cotton-applicators-spatulas',
    Language: productLang('Probe With Eye', 'Eyed surgical probe', 'Probe with eye for threading suture material through sinuses and tracts.'),
    Models: [model('Standard', 'PB-106-14', '13cm, 15cm, 16cm')],
  },
  {
    slug: 'butterfly-probe-grooved-director',
    categorySlug: 'probes-cotton-applicators-spatulas',
    Language: productLang('Butterfly Probe Grooved Director', 'Grooved director probe', 'Grooved director for guiding instruments along tissue planes.'),
    Models: [model('Standard', 'PB-116-14', '13cm, 14cm, 16cm')],
  },
  {
    slug: 'bowman-probe',
    categorySlug: 'probes-cotton-applicators-spatulas',
    Language: productLang('Bowman Probe', 'Lacrimal probe', 'Used for probing and dilating the lacrimal duct.'),
    Models: [model('Standard', 'PB-120-02', '12.7cm')],
  },
  {
    slug: 'pratt-fistula-probe',
    categorySlug: 'probes-cotton-applicators-spatulas',
    Language: productLang('Pratt Fistula Probe', 'Fistula probe set', 'Set of probes for exploring anal and surgical fistulas.'),
    Models: [model('Fig.1, Fig.2, Fig.3', 'PBS-123-01', '21cm')],
  },
  {
    slug: 'farrell-cotton-applicator',
    categorySlug: 'probes-cotton-applicators-spatulas',
    Language: productLang('Farrell Cotton Applicator', 'Round spiral applicator', 'Used for applying medicaments and swabbing in ENT and surgical procedures.'),
    Models: [model('Round Spiral End Ø1.2mm', 'PBS-128-18', '14cm, 16cm, 18cm')],
  },

  // ── SUCTION TUBES ─────────────────────────────────────────────────────────
  {
    slug: 'frazier-suction-tube',
    categorySlug: 'trocars-suction-tubes-cannulas',
    Language: productLang('Frazier Suction Tube', 'Neurosurgical suction tube', 'Fine suction tube used in neurosurgical and ENT procedures.'),
    Models: [model('Standard', 'TSC-117-06', '—')],
  },
  {
    slug: 'zoellner-suction-tube',
    categorySlug: 'trocars-suction-tubes-cannulas',
    Language: productLang('Zoellner Suction Tube', 'ENT suction tube', 'Used for suction in ENT and microsurgical procedures.'),
    Models: [model('Standard', 'TSC-121-00', '—')],
  },
  {
    slug: 'lempert-suction-tube',
    categorySlug: 'trocars-suction-tubes-cannulas',
    Language: productLang('Lempert Suction Tube', 'Ear suction tube', 'Used for suction in otological surgery.'),
    Models: [model('Standard', 'TSC-211-01', '—')],
  },
  {
    slug: 'magill-suction-tube',
    categorySlug: 'trocars-suction-tubes-cannulas',
    Language: productLang('Magill Suction Tube', 'Pharyngeal suction tube', 'Used for clearing the pharynx and airways of secretions.'),
    Models: [model('Standard', 'TSC-215-01', '—')],
  },
  {
    slug: 'yankauer-suction-tube',
    categorySlug: 'trocars-suction-tubes-cannulas',
    Language: productLang('Yankauer Suction Tube', 'Oral suction tube', 'Rigid suction tube for clearing the oral cavity and pharynx.'),
    Models: [model('Curved', 'TSC-147-28', '28cm')],
  },
  {
    slug: 'pool-suction-tube',
    categorySlug: 'trocars-suction-tubes-cannulas',
    Language: productLang('Pool Suction Tube', 'Abdominal suction tube', 'Used for suctioning fluid from the abdominal cavity.'),
    Models: [
      model('Straight', 'TSC-148-24', '24cm'),
      model('Curved', 'TSC-149-24', '24cm'),
    ],
  },

  // ── PODIATRY ──────────────────────────────────────────────────────────────
  {
    slug: 'nail-elevator',
    categorySlug: 'podiatry',
    Language: productLang('Nail Elevator', 'Double-ended nail elevator', 'Used for lifting and separating the nail from the nail bed.'),
    Models: [model('Double Ended', 'PDT-013-15', '15cm')],
  },
  {
    slug: 'tubeguaze-applicator',
    categorySlug: 'podiatry',
    Language: productLang('Tubeguaze Applicator', 'Tubular bandage applicator', 'Used for applying tubular gauze bandaging to toes and fingers.'),
    Models: [model('Small / Medium / Large', 'PDT-016-S', '—')],
  },
  {
    slug: 'corn-rasp',
    categorySlug: 'podiatry',
    Language: productLang('Corn Rasp', 'Double-sided callus rasp', 'Used for removing callus and corns from the foot.'),
    Models: [model('Double Sided', 'PDT-017-15', '15.5cm')],
  },
  {
    slug: 'flat-nail-file',
    categorySlug: 'podiatry',
    Language: productLang('Flat Nail File', 'Extra-fine nail file with excavator', 'Double-ended instrument combining a nail file with a nail excavator.'),
    Models: [model('Extra Fine, Double Ended with Excavator', 'PDT-014-16', '16cm')],
  },
  {
    slug: 'diamond-deb-foot-dresser',
    categorySlug: 'podiatry',
    Language: productLang('Diamond Deb Foot Dresser', 'Diamond-coated foot dresser', 'Diamond-coated instrument for smoothing hyperkeratotic tissue.'),
    Models: [model('Standard', 'PDT-015-20', '20cm')],
  },
  {
    slug: 'toe-nail-scissors',
    categorySlug: 'podiatry',
    Language: productLang('Toe Nail Scissors', 'Podiatry nail scissors', 'Curved scissors specifically designed for cutting toe nails.'),
    Models: [model('Standard', 'PDT-144-11', '11.5cm')],
  },

  // ── T.C. SCISSORS ────────────────────────────────────────────────────────
  {
    slug: 'tc-dressing-scissors',
    categorySlug: 'scissors',
    Language: productLang('Dressing Scissors (T.C.)', 'Tungsten Carbide dressing scissors', 'Premium tungsten carbide scissors with gold-ring identification for superior edge retention.'),
    Models: [
      model('Straight, Sharp/Sharp', 'SCR-104-14 TC', '14cm'),
      model('Straight, Sharp/Blunt', 'SCR-102-14 TC', '14cm'),
      model('Straight, Blunt/Blunt', 'SCR-104-14 TC', '14cm'),
    ],
  },
  {
    slug: 'tc-metzenbaum-scissors',
    categorySlug: 'scissors',
    Language: productLang('Metzenbaum Scissors (T.C.)', 'Tungsten Carbide Metzenbaum scissors', 'Long-shanked scissors for cutting delicate tissue with T.C. blades.'),
    Models: [model('Straight', 'SCR-124-18 TC', '18cm')],
  },
  {
    slug: 'tc-mayo-scissors',
    categorySlug: 'scissors',
    Language: productLang('Mayo Scissors (T.C.)', 'Tungsten Carbide Mayo scissors', 'Heavy-duty scissors for cutting thick tissue and sutures with T.C. blades.'),
    Models: [
      model('Straight', 'SCR-106-17 TC', '17cm'),
      model('Curved', 'SCR-107-14 TC', '17cm'),
    ],
  },
  {
    slug: 'tc-iris-scissors',
    categorySlug: 'scissors',
    Language: productLang('Iris Scissors (T.C.)', 'Tungsten Carbide Iris scissors', 'Fine T.C. iris scissors for ophthalmic and microsurgical applications.'),
    Models: [
      model('Straight', 'SCR-160-11 TC', '11.5cm'),
      model('Curved', 'SCR-161-11 TC', '11.5cm'),
    ],
  },

  // ── T.C. DISSECTING FORCEPS ──────────────────────────────────────────────
  {
    slug: 'tc-adson-forceps',
    categorySlug: 'forceps',
    Language: productLang('Adson Tissue Forceps (T.C.)', 'Tungsten Carbide Adson forceps', 'Premium T.C. Adson forceps for superior tissue grip.'),
    Models: [
      model('Serrated', 'FCP-112-12 TC', '12cm'),
      model('1×2 Teeth', 'FCP-148-12 TC', '12cm'),
    ],
  },
  {
    slug: 'tc-thumb-tissue-forceps',
    categorySlug: 'forceps',
    Language: productLang('Thumb Tissue Forceps (T.C.)', 'Tungsten Carbide thumb forceps', 'Premium T.C. thumb forceps for delicate tissue handling.'),
    Models: [model('Straight, Serrated', 'FCP-100-14 TC', '11.5cm')],
  },
  {
    slug: 'tc-gillies-forceps',
    categorySlug: 'forceps',
    Language: productLang('Gillies Forceps (T.C.)', 'Tungsten Carbide Gillies forceps', 'Premium T.C. forceps for plastic surgery tissue handling.'),
    Models: [model('Straight, Serrated', 'FCP-158-15 TC', '15cm')],
  },
  {
    slug: 'tc-mcindoe-forceps',
    categorySlug: 'forceps',
    Language: productLang('McIndoe Forceps (T.C.)', 'Tungsten Carbide McIndoe forceps', 'Premium T.C. McIndoe forceps for plastic and reconstructive surgery.'),
    Models: [model('Cross Serrated, 1×2 Teeth', 'FCP-168-15 TC', '18cm')],
  },
  {
    slug: 'tc-de-bakey-forceps',
    categorySlug: 'forceps',
    Language: productLang('De Bakey Forceps (T.C.)', 'Tungsten Carbide vascular forceps', 'Premium T.C. forceps for atraumatic vascular tissue handling.'),
    Models: [model('Straight', 'FRC-119-15 TC', '15cm')],
  },
];

// ─── SEED ─────────────────────────────────────────────────────────────────────
async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  // Categories
  let catCreated = 0, catSkipped = 0;
  for (const cat of CATEGORIES) {
    const exists = await ProductCategory.findOne({ slug: cat.slug });
    if (exists) { catSkipped++; continue; }
    await ProductCategory.create(cat);
    catCreated++;
  }
  console.log(`Categories: ${catCreated} created, ${catSkipped} already existed`);

  // Products
  let prodCreated = 0, prodSkipped = 0;
  for (const p of PRODUCTS) {
    const exists = await Product.findOne({ slug: p.slug });
    if (exists) { prodSkipped++; continue; }
    await Product.create(p);
    prodCreated++;
  }
  console.log(`Products:   ${prodCreated} created, ${prodSkipped} already existed`);
  console.log('Seed complete.');
  await mongoose.disconnect();
}

seed().catch(err => { console.error(err); process.exit(1); });
