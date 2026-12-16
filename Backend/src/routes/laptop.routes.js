const express = require('express');
const { laptopController } = require('../controllers/product.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const {
  validateProductPayload,
  validateVariantPayload
} = require('../middlewares/validate.middleware');

const router = express.Router();

// ================= PUBLIC STOREFRONT ROUTES =================
router.get('/', laptopController.list);
router.get('/:idOrSlug', laptopController.getOne);

// ================= ADMIN LAPTOP CRUD =================
router.post('/', authenticate, authorize('admin'), validateProductPayload, laptopController.create);
router.put('/:id', authenticate, authorize('admin'), validateProductPayload, laptopController.update);
router.delete('/:id', authenticate, authorize('admin'), laptopController.remove);

// ================= ADMIN LAPTOP VARIANT (COLOR & CONFIG/RAM/SSD PRICING) =================
router.post('/:id/variants', authenticate, authorize('admin'), validateVariantPayload, laptopController.addVariant);
router.put('/:id/variants/:variantId', authenticate, authorize('admin'), laptopController.updateVariant);
router.delete('/:id/variants/:variantId', authenticate, authorize('admin'), laptopController.deleteVariant);

module.exports = router;
