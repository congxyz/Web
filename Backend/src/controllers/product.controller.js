const productModel = require('../models/product.model');
const { AppError, asyncHandler } = require('../middlewares/error.middleware');

function createCatalogController(fixedCategory = null) {
  const list = asyncHandler(async (req, res) => {
    const q = req.query || {};
    const category =
      fixedCategory ||
      (q.category === 'Smartphone'
        ? 'phone'
        : q.category === 'Laptop'
          ? 'laptop'
          : q.category || null);

    const includeDraft = q.includeDraft === 'true' || q.status === 'All';
    const { items, facets } = await productModel.findAll({
      category,
      brand: q.brand,
      os: q.os,
      storage: q.storage,
      ram: q.ram,
      size: q.size,
      minPrice: q.minPrice !== undefined && q.minPrice !== '' ? Number(q.minPrice) : null,
      maxPrice: q.maxPrice !== undefined && q.maxPrice !== '' ? Number(q.maxPrice) : null,
      availability: q.availability,
      status: q.status || (includeDraft ? 'All' : 'Published'),
      includeDraft,
      search: q.search || q.q || '',
      sort: q.sort || 'featured'
    });

    const page = Math.max(1, parseInt(q.page, 10) || 1);
    const limit = q.limit ? Math.max(1, parseInt(q.limit, 10)) : null;
    const total = items.length;
    const paginatedItems = limit ? items.slice((page - 1) * limit, page * limit) : items;

    res.json({
      success: true,
      data: {
        items: paginatedItems,
        total,
        page,
        limit: limit || total,
        totalPages: limit ? Math.max(1, Math.ceil(total / limit)) : 1,
        facets
      }
    });
  });

  const getOne = asyncHandler(async (req, res) => {
    const product = await productModel.findByIdOrSlug(req.params.idOrSlug, fixedCategory);
    if (!product) {
      throw new AppError('Không tìm thấy sản phẩm.', 404, 'PRODUCT_NOT_FOUND');
    }
    const related = await productModel.findRelated(product, 4);
    res.json({
      success: true,
      data: {
        ...product,
        related
      }
    });
  });

  const create = asyncHandler(async (req, res) => {
    const payload = {
      ...req.body,
      category: fixedCategory || req.body.category
    };
    if (!payload.category) {
      throw new AppError('Vui lòng chọn danh mục sản phẩm (phone hoặc laptop).', 400, 'VALIDATION_ERROR');
    }
    const created = await productModel.createProduct(payload);
    res.status(201).json({
      success: true,
      message: `Đã thêm sản phẩm "${created.name}".`,
      data: created
    });
  });

  const update = asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      throw new AppError('ID sản phẩm không hợp lệ.', 400, 'INVALID_ID');
    }
    const existing = await productModel.findByIdOrSlug(id, fixedCategory);
    if (!existing) {
      throw new AppError('Không tìm thấy sản phẩm.', 404, 'PRODUCT_NOT_FOUND');
    }
    const updated = await productModel.updateProduct(id, {
      ...req.body,
      category: fixedCategory || req.body.category
    });
    res.json({
      success: true,
      message: `Đã cập nhật sản phẩm "${updated.name}".`,
      data: updated
    });
  });

  const remove = asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const existing = await productModel.findByIdOrSlug(id, fixedCategory);
    if (!existing) {
      throw new AppError('Không tìm thấy sản phẩm.', 404, 'PRODUCT_NOT_FOUND');
    }
    await productModel.deleteProduct(id);
    res.json({
      success: true,
      message: `Đã xóa sản phẩm "${existing.name}".`
    });
  });

  const addVariant = asyncHandler(async (req, res) => {
    const productId = Number(req.params.id);
    const existing = await productModel.findByIdOrSlug(productId, fixedCategory);
    if (!existing) {
      throw new AppError('Không tìm thấy sản phẩm.', 404, 'PRODUCT_NOT_FOUND');
    }
    const variant = await productModel.addVariant(productId, req.body);
    res.status(201).json({
      success: true,
      message: 'Đã thêm phiên bản màu sắc / cấu hình mới.',
      data: variant
    });
  });

  const updateVariant = asyncHandler(async (req, res) => {
    const productId = Number(req.params.id);
    const variantId = Number(req.params.variantId);
    const updated = await productModel.updateVariant(productId, variantId, req.body);
    if (!updated) {
      throw new AppError('Không tìm thấy phiên bản sản phẩm.', 404, 'VARIANT_NOT_FOUND');
    }
    res.json({
      success: true,
      message: 'Đã cập nhật giá và tồn kho cho phiên bản.',
      data: updated
    });
  });

  const deleteVariant = asyncHandler(async (req, res) => {
    const productId = Number(req.params.id);
    const variantId = Number(req.params.variantId);
    const deleted = await productModel.deleteVariant(productId, variantId);
    if (!deleted) {
      throw new AppError('Không tìm thấy phiên bản sản phẩm.', 404, 'VARIANT_NOT_FOUND');
    }
    res.json({
      success: true,
      message: 'Đã xóa phiên bản sản phẩm.'
    });
  });

  return {
    list,
    getOne,
    create,
    update,
    remove,
    addVariant,
    updateVariant,
    deleteVariant
  };
}

module.exports = {
  createCatalogController,
  smartphoneController: createCatalogController('phone'),
  laptopController: createCatalogController('laptop'),
  productController: createCatalogController(null)
};
