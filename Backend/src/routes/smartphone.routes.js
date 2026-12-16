const express = require('express');
const { smartphoneController } = require('../controllers/product.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const {
  validateProductPayload,
  validateVariantPayload
} = require('../middlewares/validate.middleware');

const router = express.Router();

// ================= PUBLIC STOREFRONT ROUTES =================
router.get('/', smartphoneController.list);
router.get('/:idOrSlug', smartphoneController.getOne);

// ================= ADMIN SMARTPHONE CRUD =================
router.post('/', authenticate, authorize('admin'), validateProductPayload, smartphoneController.create);
router.put('/:id', authenticate, authorize('admin'), validateProductPayload, smartphoneController.update);
router.delete('/:id', authenticate, authorize('admin'), smartphoneController.remove);

// ================= ADMIN SMARTPHONE VARIANT (COLOR & STORAGE PRICING) =================
router.post('/:id/variants', authenticate, authorize('admin'), validateVariantPayload, smartphoneController.addVariant);
router.put('/:id/variants/:variantId', authenticate, authorize('admin'), smartphoneController.updateVariant);
router.delete('/:id/variants/:variantId', authenticate, authorize('admin'), smartphoneController.deleteVariant);

module.exports = router;
