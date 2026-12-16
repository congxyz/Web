const express = require('express');
const { productController } = require('../controllers/product.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const {
  validateProductPayload,
  validateVariantPayload
} = require('../middlewares/validate.middleware');

const router = express.Router();

// Unified product lookup (shared product detail page & admin catalog)
router.get('/', productController.list);
router.get('/:idOrSlug', productController.getOne);

router.post('/', authenticate, authorize('admin'), validateProductPayload, productController.create);
router.put('/:id', authenticate, authorize('admin'), validateProductPayload, productController.update);
router.delete('/:id', authenticate, authorize('admin'), productController.remove);

router.post('/:id/variants', authenticate, authorize('admin'), validateVariantPayload, productController.addVariant);
router.put('/:id/variants/:variantId', authenticate, authorize('admin'), productController.updateVariant);
router.delete('/:id/variants/:variantId', authenticate, authorize('admin'), productController.deleteVariant);

module.exports = router;
