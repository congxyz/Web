const userModel = require('../models/user.model');
const productModel = require('../models/product.model');
const { hashPassword, comparePassword } = require('../utils/password.util');
const { signAccessToken } = require('../utils/jwt.util');
const { AppError, asyncHandler } = require('../middlewares/error.middleware');

const register = asyncHandler(async (req, res) => {
  const { firstName = '', lastName = '', fullName, email, phone = '', password, marketingOptIn = false } = req.body;

  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = await userModel.findByEmail(normalizedEmail);
  if (existing) {
    throw new AppError('Email này đã được đăng ký. Vui lòng sử dụng email khác hoặc đăng nhập.', 409, 'EMAIL_EXISTS');
  }

  // Hash password with bcrypt before storing in PostgreSQL
  const passwordHash = await hashPassword(password);

  const user = await userModel.createUser({
    firstName,
    lastName,
    fullName: fullName || `${firstName} ${lastName}`.trim(),
    email: normalizedEmail,
    phone,
    passwordHash,
    role: 'customer',
    marketingOptIn
  });

  const token = signAccessToken({
    id: user.id,
    email: user.email,
    role: user.role
  });

  res.status(201).json({
    success: true,
    message: 'Đăng ký tài khoản thành công.',
    data: { token, user }
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = String(email).trim().toLowerCase();

  const authRow = await userModel.findByEmail(normalizedEmail);
  if (!authRow) {
    throw new AppError('Email hoặc mật khẩu không chính xác.', 401, 'INVALID_CREDENTIALS');
  }

  const matched = await comparePassword(password, authRow.password_hash);
  if (!matched) {
    throw new AppError('Email hoặc mật khẩu không chính xác.', 401, 'INVALID_CREDENTIALS');
  }

  const user = userModel.formatUser(authRow);
  const token = signAccessToken({
    id: user.id,
    email: user.email,
    role: user.role
  });

  res.json({
    success: true,
    message: 'Đăng nhập thành công.',
    data: { token, user }
  });
});

const getMe = asyncHandler(async (req, res) => {
  const [user, addresses, wishlist] = await Promise.all([
    userModel.findById(req.user.id),
    userModel.listAddresses(req.user.id),
    userModel.listWishlist(req.user.id)
  ]);

  res.json({
    success: true,
    data: { user, addresses, wishlist }
  });
});

const updateMe = asyncHandler(async (req, res) => {
  const { fullName, email, phone, birthday, gender, location } = req.body;

  if (email && String(email).trim().toLowerCase() !== req.user.email.toLowerCase()) {
    const existing = await userModel.findByEmail(email);
    if (existing && existing.id !== req.user.id) {
      throw new AppError('Email này đã được sử dụng bởi tài khoản khác.', 409, 'EMAIL_EXISTS');
    }
  }

  const user = await userModel.updateProfile(req.user.id, {
    fullName,
    email,
    phone,
    birthday,
    gender,
    location
  });

  res.json({
    success: true,
    message: 'Đã cập nhật thông tin cá nhân.',
    data: { user }
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const authRow = await userModel.findAuthById(req.user.id);
  if (!authRow) {
    throw new AppError('Không tìm thấy tài khoản.', 404, 'USER_NOT_FOUND');
  }

  const valid = await comparePassword(currentPassword, authRow.password_hash);
  if (!valid) {
    throw new AppError('Mật khẩu hiện tại không chính xác.', 400, 'WRONG_PASSWORD');
  }

  const newHash = await hashPassword(newPassword);
  await userModel.updatePassword(req.user.id, newHash);

  res.json({
    success: true,
    message: 'Đã cập nhật mật khẩu thành công.'
  });
});

const updateSecurityPrefs = asyncHandler(async (req, res) => {
  const allowed = {};
  if (req.body.twoFactor !== undefined) allowed.twoFactor = Boolean(req.body.twoFactor);
  if (req.body.orderAlerts !== undefined) allowed.orderAlerts = Boolean(req.body.orderAlerts);
  if (req.body.promoEmails !== undefined) allowed.promoEmails = Boolean(req.body.promoEmails);

  const user = await userModel.updateSecurityPrefs(req.user.id, allowed);
  res.json({
    success: true,
    message: 'Đã cập nhật tùy chọn bảo mật.',
    data: { securityPrefs: user.securityPrefs }
  });
});

// ---------- Addresses ----------
const listAddresses = asyncHandler(async (req, res) => {
  const addresses = await userModel.listAddresses(req.user.id);
  res.json({ success: true, data: addresses });
});

const createAddress = asyncHandler(async (req, res) => {
  const { label, recipient, phone, address, isDefault } = req.body;
  if (!label || !recipient || !phone || !address) {
    throw new AppError('Vui lòng điền đầy đủ nhãn, người nhận, số điện thoại và địa chỉ.', 400, 'VALIDATION_ERROR');
  }
  const created = await userModel.createAddress(req.user.id, { label, recipient, phone, address, isDefault });
  res.status(201).json({
    success: true,
    message: 'Đã thêm địa chỉ giao hàng mới.',
    data: created
  });
});

const setDefaultAddress = asyncHandler(async (req, res) => {
  const updated = await userModel.setDefaultAddress(req.user.id, Number(req.params.addressId));
  if (!updated) {
    throw new AppError('Không tìm thấy địa chỉ.', 404, 'ADDRESS_NOT_FOUND');
  }
  const addresses = await userModel.listAddresses(req.user.id);
  res.json({
    success: true,
    message: 'Đã đặt địa chỉ giao hàng mặc định.',
    data: addresses
  });
});

const deleteAddress = asyncHandler(async (req, res) => {
  const deleted = await userModel.deleteAddress(req.user.id, Number(req.params.addressId));
  if (!deleted) {
    throw new AppError('Không tìm thấy địa chỉ.', 404, 'ADDRESS_NOT_FOUND');
  }
  const addresses = await userModel.listAddresses(req.user.id);
  res.json({
    success: true,
    message: 'Đã xóa địa chỉ.',
    data: addresses
  });
});

// ---------- Wishlist ----------
const listWishlist = asyncHandler(async (req, res) => {
  const wishlist = await userModel.listWishlist(req.user.id);
  res.json({ success: true, data: wishlist });
});

const addWishlist = asyncHandler(async (req, res) => {
  let { productId, productSlug, variantId } = req.body;
  if (!productId && productSlug) {
    const prod = await productModel.findByIdOrSlug(productSlug);
    if (!prod) throw new AppError('Không tìm thấy sản phẩm.', 404, 'PRODUCT_NOT_FOUND');
    productId = prod.id;
  }
  if (!productId) {
    throw new AppError('Thiếu mã sản phẩm cần thêm vào yêu thích.', 400, 'VALIDATION_ERROR');
  }
  const wishlist = await userModel.addWishlist(req.user.id, Number(productId), variantId ? Number(variantId) : null);
  res.status(201).json({
    success: true,
    message: 'Đã thêm vào danh sách yêu thích.',
    data: wishlist
  });
});

const removeWishlist = asyncHandler(async (req, res) => {
  const wishlist = await userModel.removeWishlist(req.user.id, Number(req.params.productId));
  res.json({
    success: true,
    message: 'Đã bỏ khỏi danh sách yêu thích.',
    data: wishlist
  });
});

// ---------- Admin Users / Customers Management ----------
const listCustomers = asyncHandler(async (req, res) => {
  const { segment = 'All', search = '', sort = 'recent', includeAdmins } = req.query;
  const allCustomers = await userModel.listCustomersForAdmin({
    segment: 'All',
    search: '',
    sort,
    includeAdmins: includeAdmins === 'true'
  });

  const filtered = await userModel.listCustomersForAdmin({
    segment,
    search,
    sort,
    includeAdmins: includeAdmins === 'true'
  });

  const totalCustomers = allCustomers.length;
  const vipCount = allCustomers.filter((c) => c.segment === 'VIP').length;
  const returningCount = allCustomers.filter((c) => c.segment === 'Returning').length;
  const newCount = allCustomers.filter((c) => c.segment === 'New').length;
  const totalRevenue = allCustomers.reduce((sum, c) => sum + c.totalSpent, 0);
  const avgLtv = totalCustomers > 0 ? Math.round(totalRevenue / totalCustomers) : 0;
  const returningRate =
    totalCustomers > 0 ? Number((((vipCount + returningCount) / totalCustomers) * 100).toFixed(1)) : 0;

  res.json({
    success: true,
    data: {
      items: filtered,
      metrics: {
        totalCustomers,
        vipCount,
        returningCount,
        newCount,
        returningRate,
        avgLtv
      }
    }
  });
});

const getUserById = asyncHandler(async (req, res) => {
  const user = await userModel.findById(Number(req.params.id));
  if (!user) throw new AppError('Không tìm thấy người dùng.', 404, 'USER_NOT_FOUND');
  res.json({ success: true, data: user });
});

const updateCustomerByAdmin = asyncHandler(async (req, res) => {
  const userId = Number(req.params.id);
  const existing = await userModel.findById(userId);
  if (!existing) throw new AppError('Không tìm thấy người dùng.', 404, 'USER_NOT_FOUND');

  const updated = await userModel.updateCustomerByAdmin(userId, req.body);
  res.json({
    success: true,
    message: `Đã cập nhật thông tin của ${updated.fullName}.`,
    data: updated
  });
});

const deleteUser = asyncHandler(async (req, res) => {
  const userId = Number(req.params.id);
  if (userId === req.user.id) {
    throw new AppError('Không thể tự xóa tài khoản quản trị đang đăng nhập.', 400, 'CANNOT_DELETE_SELF');
  }
  const ok = await userModel.deleteUser(userId);
  if (!ok) throw new AppError('Không tìm thấy người dùng.', 404, 'USER_NOT_FOUND');
  res.json({ success: true, message: 'Đã xóa người dùng.' });
});

module.exports = {
  register,
  login,
  getMe,
  updateMe,
  changePassword,
  updateSecurityPrefs,
  listAddresses,
  createAddress,
  setDefaultAddress,
  deleteAddress,
  listWishlist,
  addWishlist,
  removeWishlist,
  listCustomers,
  getUserById,
  updateCustomerByAdmin,
  deleteUser
};
