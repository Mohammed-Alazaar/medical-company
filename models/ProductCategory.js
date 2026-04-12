const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const productCategorySchema = new Schema({
  slug: { type: String, required: true, unique: true },
  name: {
    EN: { type: String, required: true },
    ES: { type: String, default: '' },
    DE: { type: String, default: '' },
    TR: { type: String, default: '' },
    FR: { type: String, default: '' },
  },
  description: {
    EN: { type: String, default: '' },
    ES: { type: String, default: '' },
    DE: { type: String, default: '' },
    TR: { type: String, default: '' },
    FR: { type: String, default: '' },
  },
  sortOrder: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.models.ProductCategory || mongoose.model('ProductCategory', productCategorySchema);
