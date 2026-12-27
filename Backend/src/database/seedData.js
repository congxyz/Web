// Seed data migrated from Frontend temporary arrays into PostgreSQL.
// Every smartphone and laptop includes explicit per-(color, capacity/config) variants with distinct pricing & stock.

function cps(path) {
  return 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/' + path;
}

const C = {
  black: ['Đen', '#1f1f22'],
  white: ['Trắng', '#f3f3f1'],
  silver: ['Bạc', '#e3e4e6'],
  spaceBlack: ['Đen không gian', '#2e2e30'],
  titanGrey: ['Xám titan', '#8a8d91'],
  cobalt: ['Tím cobalt', '#5b4e8c'],
  skyBlue: ['Xanh da trời', '#9dc3e6'],
  green: ['Xanh lá', '#4e6b53'],
  deepBlue: ['Xanh đậm', '#2f3b55'],
  orange: ['Cam vũ trụ', '#e36f2c'],
  iceBlue: ['Băng thanh', '#bfd6e3'],
  burgundy: ['Đỏ burgundy', '#6e1f2d']
};

const STORAGE_STEP = {
  Apple: { '256GB': 0, '512GB': 6000000, '1TB': 12000000, '2TB': 24000000 },
  other: { '256GB': 0, '512GB': 3000000, '1TB': 8000000, '2TB': 16000000 }
};

function buildPhoneVariants(phone) {
  const stepMap = STORAGE_STEP[phone.brand === 'Apple' ? 'Apple' : 'other'];
  const baseStorageOffset = stepMap[phone.storages[0]] || 0;
  const variants = [];

  phone.storages.forEach((storage, sIdx) => {
    const storageDelta = (stepMap[storage] || 0) - baseStorageOffset;

    phone.colors.forEach((colorItem, cIdx) => {
      const [colorName, colorHex, colorDelta = 0] = colorItem;
      const listPrice = Math.max(0, phone.listPrice + storageDelta + colorDelta);
      const salePrice =
        phone.salePrice != null ? Math.max(0, phone.salePrice + storageDelta + colorDelta) : null;
      const stock = Math.max(1, phone.stock - Math.floor((sIdx + cIdx) / 2));

      variants.push({
        colorName,
        colorHex,
        variantLabel: storage,
        ram: phone.ram || '12GB',
        storage,
        listPrice,
        salePrice,
        stock,
        imageUrl: phone.images[cIdx % phone.images.length] || phone.images[0] || '',
        isDefault: sIdx === 0 && cIdx === 0
      });
    });
  });

  return variants;
}

function buildLaptopVariants(laptop) {
  const variants = [];

  laptop.configs.forEach((cfg, cfgIdx) => {
    laptop.colors.forEach((colorItem, cIdx) => {
      const [colorName, colorHex, colorDelta = 0] = colorItem;
      const listPrice = Math.max(0, cfg.listPrice + colorDelta);
      const salePrice = cfg.salePrice != null ? Math.max(0, cfg.salePrice + colorDelta) : null;
      const stock = Math.max(1, (cfg.stock ?? laptop.stock) - (cIdx % 2));

      variants.push({
        colorName,
        colorHex,
        variantLabel: cfg.label,
        ram: cfg.ram,
        storage: cfg.storage,
        listPrice,
        salePrice,
        stock,
        imageUrl: laptop.images[cIdx % laptop.images.length] || laptop.images[0] || '',
        isDefault: cfg.isDefault ? cIdx === 0 : cfgIdx === 0 && cIdx === 0
      });
    });
  });

  if (!variants.some((v) => v.isDefault) && variants.length > 0) {
    variants[0].isDefault = true;
  }

  return variants;
}

const RAW_SMARTPHONES = [
  // ================= ĐIỆN THOẠI – Apple =================
  {
    sku: 'CTT-IP17',
    cat: 'phone',
    name: 'iPhone 17',
    brand: 'Apple',
    os: 'iOS',
    ram: '8GB',
    tag: 'Phổ biến',
    spec: '256GB · Tím oải hương · 6,3"',
    rating: 4.9,
    reviews: 67593,
    stock: 10,
    listPrice: 28999000,
    salePrice: 28490000,
    src: 'tgdd',
    sub: 'Chip A19 · Màn hình 6,3" ProMotion 120Hz',
    images: [
      'https://cdn2.cellphones.com.vn/insecure/rs:fill:300:300/q:100/plain/https://cellphones.com.vn/media/catalog/product/i/p/iphone_17_256gb-3_2.jpg',
      'https://cellphones.com.vn/media/catalog/product/i/p/iphone_17_sage_pdp_image_position_1_sage_color__vn-vi_1.jpg',
      'https://cellphones.com.vn/media/catalog/product/i/p/iphone_17_256gb-2.jpg',
      'https://cellphones.com.vn/media/catalog/product/2/5/256gb_3.jpg',
      'https://cellphones.com.vn/media/catalog/product/i/p/iphone_17_256gb_2_1.jpg'
    ],
    colors: [
      ['Tím oải hương', '#d8cce6', 0],
      ['Xanh lá xô thơm', '#b9c4a8', 300000],
      ['Xanh sương mù', '#a9c1d9', 300000],
      [...C.white, 0],
      [...C.black, -200000]
    ],
    storages: ['256GB', '512GB'],
    storyTitle: 'Mượt mà hơn với ProMotion 120Hz.',
    desc: 'iPhone 17 mang màn hình ProMotion 120Hz lên phiên bản tiêu chuẩn, kết hợp chip A19 hiệu năng cao và hệ thống camera kép 48MP. Camera trước Center Stage tự động căn khung hình, thời lượng pin dùng thoải mái cả ngày.',
    keys: [['A19', 'Chip xử lý thế hệ mới'], ['48MP', 'Camera kép Fusion'], ['120Hz', 'Màn hình ProMotion']],
    specs: [['Màn hình', '6,3" OLED Super Retina XDR, 120Hz'], ['Chip', 'Apple A19'], ['RAM', '8GB'], ['Bộ nhớ trong', '256GB / 512GB'], ['Camera sau', '48MP chính + 48MP góc siêu rộng'], ['Camera trước', '18MP Center Stage'], ['Pin', 'Xem video đến 30 giờ, sạc nhanh 40W'], ['Hệ điều hành', 'iOS 26']]
  },
  {
    sku: 'CTT-IP17-PRO',
    cat: 'phone',
    name: 'iPhone 17 Pro',
    brand: 'Apple',
    os: 'iOS',
    ram: '12GB',
    tag: 'Camera Pro',
    spec: '256GB · Cam vũ trụ · 6,3"',
    rating: 4.9,
    reviews: 38653,
    stock: 15,
    listPrice: 34999000,
    salePrice: 31990000,
    src: 'tgdd',
    sub: 'Chip A19 Pro · Khung nhôm nguyên khối · 6,3"',
    images: [
      'https://cellphones.com.vn/media/catalog/product/i/p/iphone-17-pro-cam.jpg',
      'https://cellphones.com.vn/media/catalog/product/i/p/iphone-17-pro-2.jpg',
      'https://cellphones.com.vn/media/catalog/product/i/p/iphone-17-pro-3.jpg'
    ],
    colors: [
      [...C.orange, 0],
      [...C.deepBlue, -300000],
      [...C.silver, -500000]
    ],
    storages: ['256GB', '512GB', '1TB'],
    storyTitle: 'Thiết kế mới. Sức mạnh Pro.',
    desc: 'iPhone 17 Pro sở hữu khung nhôm nguyên khối rèn nhiệt cùng buồng hơi tản nhiệt, giúp chip A19 Pro duy trì hiệu năng đỉnh cao lâu hơn. Bộ ba camera 48MP hỗ trợ zoom quang học 8x, quay video chuyên nghiệp ngay trên điện thoại.',
    keys: [['A19 Pro', 'Tản nhiệt buồng hơi'], ['3 x 48MP', 'Zoom quang học 8x'], ['12GB', 'RAM cho Apple Intelligence']],
    specs: [['Màn hình', '6,3" OLED ProMotion 120Hz, Always-On'], ['Chip', 'Apple A19 Pro'], ['RAM', '12GB'], ['Bộ nhớ trong', '256GB / 512GB / 1TB'], ['Camera sau', '48MP chính + 48MP siêu rộng + 48MP tele'], ['Camera trước', '18MP Center Stage'], ['Pin', 'Xem video đến 31 giờ'], ['Hệ điều hành', 'iOS 26']]
  },
  {
    sku: 'CTT-IP17-PM',
    cat: 'phone',
    name: 'iPhone 17 Pro Max',
    brand: 'Apple',
    os: 'iOS',
    ram: '12GB',
    tag: 'Màn hình lớn',
    spec: '256GB · Cam vũ trụ · 6,9"',
    rating: 4.9,
    reviews: 416959,
    stock: 10,
    listPrice: 37999000,
    salePrice: 34990000,
    src: 'tgdd',
    sub: 'Chip A19 Pro · Màn hình 6,9" · Pin lớn nhất',
    images: [
      'https://cellphones.com.vn/media/catalog/product/i/p/iphone-17-pro-max.jpg',
      'https://cellphones.com.vn/media/catalog/product/i/p/iphone-17-pro-max-1.jpg',
      'https://cellphones.com.vn/media/catalog/product/i/p/iphone-17-pro-max-2.jpg'
    ],
    colors: [
      [...C.orange, 0],
      [...C.deepBlue, -400000],
      [...C.silver, -500000]
    ],
    storages: ['256GB', '512GB', '1TB', '2TB'],
    storyTitle: 'Màn hình lớn nhất. Pin bền nhất.',
    desc: 'iPhone 17 Pro Max có màn hình 6,9" rộng rãi, viên pin lớn nhất từ trước đến nay trên iPhone và tùy chọn bộ nhớ lên đến 2TB. Chip A19 Pro cùng hệ thống camera Pro 48MP đáp ứng mọi nhu cầu sáng tạo.',
    keys: [['6,9"', 'Màn hình ProMotion'], ['2TB', 'Bộ nhớ tối đa'], ['37 giờ', 'Xem video liên tục']],
    specs: [['Màn hình', '6,9" OLED ProMotion 120Hz, Always-On'], ['Chip', 'Apple A19 Pro'], ['RAM', '12GB'], ['Bộ nhớ trong', '256GB / 512GB / 1TB / 2TB'], ['Camera sau', '48MP chính + 48MP siêu rộng + 48MP tele'], ['Camera trước', '18MP Center Stage'], ['Pin', 'Xem video đến 37 giờ'], ['Hệ điều hành', 'iOS 26']]
  },
  {
    sku: 'CTT-IP-AIR',
    cat: 'phone',
    name: 'iPhone Air',
    brand: 'Apple',
    os: 'iOS',
    ram: '12GB',
    tag: 'Siêu mỏng',
    spec: '256GB · Trắng mây · 6,5"',
    rating: 4.9,
    reviews: 13891,
    stock: 8,
    listPrice: 34999000,
    salePrice: 22990000,
    src: 'tgdd',
    sub: 'Mỏng 5,6mm · Chip A19 Pro · 6,5"',
    images: [
      'https://cellphones.com.vn/media/catalog/product/i/p/iphone_17_256gb-4.jpg',
      'https://cellphones.com.vn/media/catalog/product/i/p/iphone_17_256gb-5.jpg',
      'https://cellphones.com.vn/media/catalog/product/i/p/iphone_air.jpg',
      'https://cellphones.com.vn/media/catalog/product/i/p/iphone_air-2.jpg'
    ],
    colors: [
      ['Trắng mây', '#f1f1ee', 0],
      ['Vàng nhạt', '#eadfc8', 500000],
      ['Xanh da trời nhạt', '#c9d8e6', 300000],
      [...C.spaceBlack, -300000]
    ],
    storages: ['256GB', '512GB', '1TB'],
    storyTitle: 'iPhone mỏng nhất từ trước đến nay.',
    desc: 'iPhone Air chỉ dày 5,6mm với khung titan bền bỉ, mặt trước Ceramic Shield 2. Dù siêu mỏng, máy vẫn mạnh mẽ với chip A19 Pro và camera Fusion 48MP.',
    keys: [['5,6mm', 'Độ mỏng ấn tượng'], ['A19 Pro', 'Hiệu năng hàng đầu'], ['48MP', 'Camera Fusion']],
    specs: [['Màn hình', '6,5" OLED ProMotion 120Hz'], ['Chip', 'Apple A19 Pro'], ['RAM', '12GB'], ['Bộ nhớ trong', '256GB / 512GB / 1TB'], ['Camera sau', '48MP Fusion'], ['Camera trước', '18MP Center Stage'], ['Pin', 'Xem video đến 27 giờ'], ['Hệ điều hành', 'iOS 26']]
  },
  {
    sku: 'CTT-IP18-PRO',
    cat: 'phone',
    name: 'iPhone 18 Pro',
    brand: 'Apple',
    os: 'iOS',
    ram: '12GB',
    tag: 'Mới',
    spec: '256GB · Băng thanh · 6,3"',
    rating: 4.9,
    reviews: 7341,
    stock: 7,
    listPrice: 38999000,
    salePrice: 38990000,
    src: 'tgdd',
    sub: 'Chip A20 Pro 2nm · 6,3" · Dynamic Island thu gọn',
    images: [
      'https://cellphones.com.vn/media/catalog/product/i/p/iphone-18-pro-02_3.jpg',
      'https://cellphones.com.vn/media/catalog/product/i/p/iphone-18-pro-01_5.jpg',
      'https://cellphones.com.vn/media/catalog/product/i/p/iphone-18-pro-02-1.jpg'
    ],
    colors: [
      [...C.iceBlue, 0],
      [...C.burgundy, 600000],
      [...C.silver, -400000]
    ],
    storages: ['256GB', '512GB', '1TB', '2TB'],
    storyTitle: 'Chip 2nm đầu tiên trên iPhone.',
    desc: 'iPhone 18 Pro trang bị chip A20 Pro tiến trình 2nm tiết kiệm điện, Dynamic Island thu gọn và hệ thống tản nhiệt cải tiến. Phiên bản màu Băng thanh mới mang đến vẻ ngoài thanh lịch.',
    keys: [['A20 Pro', 'Tiến trình 2nm'], ['3 x 48MP', 'Camera Pro'], ['120Hz', 'ProMotion']],
    specs: [['Màn hình', '6,3" OLED ProMotion 120Hz'], ['Chip', 'Apple A20 Pro (2nm)'], ['RAM', '12GB'], ['Bộ nhớ trong', '256GB / 512GB / 1TB / 2TB'], ['Camera sau', '48MP chính + 48MP siêu rộng + 48MP tele'], ['Camera trước', '18MP Center Stage'], ['Pin', 'Dùng cả ngày, sạc nhanh MagSafe'], ['Hệ điều hành', 'iOS 27']]
  },
  {
    sku: 'CTT-IP18-PM',
    cat: 'phone',
    name: 'iPhone 18 Pro Max',
    brand: 'Apple',
    os: 'iOS',
    ram: '12GB',
    tag: 'Mới',
    spec: '256GB · Băng thanh · 6,9"',
    rating: 5,
    reviews: 90635,
    stock: 4,
    listPrice: 41999000,
    salePrice: 41990000,
    src: 'tgdd',
    sub: 'Chip A20 Pro 2nm · Màn hình 6,9"',
    images: [
      'https://cellphones.com.vn/media/catalog/product/i/p/iphone-18-pro-max-03_1.jpg',
      'https://cellphones.com.vn/media/catalog/product/i/p/iphone-18-pro-max-01_1_1.jpg',
      'https://cellphones.com.vn/media/catalog/product/i/p/iphone-18-pro-max-04.jpg'
    ],
    colors: [
      [...C.iceBlue, 0],
      [...C.burgundy, 800000],
      [...C.silver, -500000]
    ],
    storages: ['256GB', '512GB', '1TB', '2TB'],
    storyTitle: 'Lớn hơn. Mạnh hơn. Bền hơn.',
    desc: 'iPhone 18 Pro Max kết hợp màn hình 6,9" ProMotion, chip A20 Pro 2nm và viên pin dung lượng lớn. Hệ thống camera 48MP được tinh chỉnh cho khả năng tùy biến chuyên sâu.',
    keys: [['6,9"', 'Màn hình ProMotion'], ['A20 Pro', 'Tiến trình 2nm'], ['2TB', 'Bộ nhớ tối đa']],
    specs: [['Màn hình', '6,9" OLED ProMotion 120Hz'], ['Chip', 'Apple A20 Pro (2nm)'], ['RAM', '12GB'], ['Bộ nhớ trong', '256GB / 512GB / 1TB / 2TB'], ['Camera sau', '48MP chính + 48MP siêu rộng + 48MP tele'], ['Camera trước', '18MP Center Stage'], ['Pin', 'Thời lượng pin dài nhất dòng iPhone'], ['Hệ điều hành', 'iOS 27']]
  },
  {
    sku: 'CTT-IP-DUO',
    cat: 'phone',
    name: 'iPhone Duo',
    brand: 'Apple',
    os: 'iOS',
    ram: '12GB',
    tag: 'Màn hình gập',
    spec: '256GB · Trắng sao · Gập',
    rating: null,
    reviews: 0,
    stock: 3,
    listPrice: 64999000,
    salePrice: 64999000,
    src: 'tgdd',
    sub: 'iPhone màn hình gập đầu tiên · Khung titan',
    images: [
      'https://cellphones.com.vn/media/catalog/product/i/p/iphone-duo-01.jpg',
      'https://cellphones.com.vn/media/catalog/product/i/p/iphone-duo-01_1.jpg'
    ],
    colors: [
      ['Trắng sao', '#f4f3ef', 0],
      [...C.spaceBlack, 1000000]
    ],
    storages: ['256GB', '512GB', '1TB', '2TB'],
    storyTitle: 'Mở ra một màn hình lớn hơn.',
    desc: 'iPhone Duo là chiếc iPhone gập dạng sách đầu tiên với màn hình trong 7,6" và màn hình ngoài 5,4". Khung titan cấp 5 bền bỉ, chip A20 Pro mạnh mẽ cho trải nghiệm đa nhiệm như máy tính bảng.',
    keys: [['7,6"', 'Màn hình trong'], ['5,4"', 'Màn hình ngoài'], ['A20 Pro', 'Chip 2nm']],
    specs: [['Màn hình', 'Trong 7,6" OLED gập · Ngoài 5,4" OLED'], ['Chip', 'Apple A20 Pro'], ['RAM', '12GB'], ['Bộ nhớ trong', '256GB / 512GB / 1TB / 2TB'], ['Camera sau', '2 camera 48MP'], ['Camera trước', '18MP'], ['Chất liệu', 'Khung titan cấp 5'], ['Hệ điều hành', 'iOS 27']]
  },

  // ================= ĐIỆN THOẠI – Samsung =================
  {
    sku: 'CTT-SGS-26',
    cat: 'phone',
    name: 'Samsung Galaxy S26',
    brand: 'Samsung',
    os: 'Android',
    ram: '12GB',
    tag: 'Galaxy AI',
    spec: '12GB/256GB · Tím cobalt',
    rating: 4.9,
    reviews: 4556,
    stock: 15,
    listPrice: 29990000,
    salePrice: 20500000,
    src: 'tgdd',
    sub: '12GB RAM · Exynos 2600 · Galaxy AI',
    images: [
      'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/s/a/samsung-galaxy-s26-1.jpg',
      'https://cellphones.com.vn/media/catalog/product/s/a/samsung-galaxy-s26-plus_3.jpg',
      'https://cellphones.com.vn/media/catalog/product/s/a/samsung-galaxy-s26-plus-30_3.jpg',
      'https://cellphones.com.vn/media/catalog/product/s/a/samsung-galaxy-s26-plus-10_3.jpg'
    ],
    colors: [
      [...C.cobalt, 0],
      [...C.black, -200000],
      [...C.white, 0],
      [...C.skyBlue, 400000]
    ],
    storages: ['256GB', '512GB'],
    storyTitle: 'Nhỏ gọn, thông minh với Galaxy AI.',
    desc: 'Galaxy S26 thiết kế mỏng nhẹ, chip Exynos 2600 tiến trình 2nm cùng bộ tính năng Galaxy AI thế hệ mới như Circle to Search, Photo Assist và Gemini Live.',
    keys: [['2nm', 'Exynos 2600'], ['50MP', 'Camera chính'], ['Galaxy AI', 'Trợ lý thông minh']],
    specs: [['Màn hình', '6,3" Dynamic AMOLED 2X, 120Hz'], ['Chip', 'Exynos 2600 (2nm)'], ['RAM', '12GB'], ['Bộ nhớ trong', '256GB / 512GB'], ['Camera sau', '50MP chính + 12MP siêu rộng + 10MP tele 3x'], ['Camera trước', '12MP'], ['Pin', '4.300 mAh, sạc nhanh 25W'], ['Hệ điều hành', 'Android 16, One UI 8.5']]
  },
  {
    sku: 'CTT-SGS-26P',
    cat: 'phone',
    name: 'Samsung Galaxy S26+',
    brand: 'Samsung',
    os: 'Android',
    ram: '12GB',
    tag: 'Galaxy AI',
    spec: '12GB/256GB · Tím cobalt',
    rating: 5,
    reviews: 5140,
    stock: 10,
    listPrice: 33990000,
    salePrice: 24200000,
    src: 'tgdd',
    sub: '12GB RAM · Màn hình 6,7" · Galaxy AI',
    images: [
      'https://cellphones.com.vn/media/catalog/product/s/a/samsung-galaxy-s26-plus-20_3.jpg',
      'https://cellphones.com.vn/media/catalog/product/s/a/samsung-galaxy-s26-plus_3.jpg',
      'https://cellphones.com.vn/media/catalog/product/s/a/samsung-galaxy-s26-plus-30_3.jpg',
      'https://cellphones.com.vn/media/catalog/product/s/a/samsung-galaxy-s26-plus-10_3.jpg'
    ],
    colors: [
      [...C.cobalt, 0],
      [...C.black, -300000],
      [...C.white, 0],
      [...C.skyBlue, 400000]
    ],
    storages: ['256GB', '512GB'],
    storyTitle: 'Màn hình lớn, pin bền bỉ.',
    desc: 'Galaxy S26+ có màn hình 6,7" sắc nét, pin lớn hơn và sạc nhanh 45W. Chip Exynos 2600 kết hợp Galaxy AI giúp mọi tác vụ hằng ngày mượt mà và thông minh hơn.',
    keys: [['6,7"', 'Dynamic AMOLED 2X'], ['45W', 'Sạc siêu nhanh'], ['12GB', 'RAM']],
    specs: [['Màn hình', '6,7" Dynamic AMOLED 2X, 120Hz'], ['Chip', 'Exynos 2600 (2nm)'], ['RAM', '12GB'], ['Bộ nhớ trong', '256GB / 512GB'], ['Camera sau', '50MP chính + 12MP siêu rộng + 10MP tele 3x'], ['Camera trước', '12MP'], ['Pin', '4.900 mAh, sạc nhanh 45W'], ['Hệ điều hành', 'Android 16, One UI 8.5']]
  },
  {
    sku: 'CTT-SGS-26U',
    cat: 'phone',
    name: 'Samsung Galaxy S26 Ultra',
    brand: 'Samsung',
    os: 'Android',
    ram: '12GB',
    tag: 'Camera Pro',
    spec: '12GB/256GB · Tím cobalt',
    rating: 4.9,
    reviews: 27397,
    stock: 8,
    listPrice: 40990000,
    salePrice: 30600000,
    src: 'tgdd',
    sub: 'Snapdragon 8 Elite Gen 5 for Galaxy · Bút S Pen',
    images: [
      'https://cellphones.com.vn/media/catalog/product/s/a/samsung-galaxy-s26-ultra_3.jpg',
      'https://cellphones.com.vn/media/catalog/product/s/a/samsung-galaxy-s26-ultra-11_3.jpg',
      'https://cellphones.com.vn/media/catalog/product/s/a/samsung-galaxy-s26-ultra-33_3.jpg',
      'https://cellphones.com.vn/media/catalog/product/s/a/samsung-galaxy-s26-ultra-22_3.jpg'
    ],
    colors: [
      [...C.cobalt, 0],
      [...C.black, -400000],
      [...C.white, 200000],
      [...C.skyBlue, 500000]
    ],
    storages: ['256GB', '512GB', '1TB'],
    storyTitle: 'Đỉnh cao nhiếp ảnh và năng suất.',
    desc: 'Galaxy S26 Ultra sở hữu camera 200MP, zoom quang học 5x, màn hình 6,9" với tính năng Privacy Display chống nhìn trộm và bút S Pen tích hợp. Snapdragon 8 Elite Gen 5 for Galaxy mang lại hiệu năng hàng đầu.',
    keys: [['200MP', 'Camera chính'], ['5x', 'Zoom quang học'], ['S Pen', 'Bút tích hợp']],
    specs: [['Màn hình', '6,9" Dynamic AMOLED 2X, 120Hz, Privacy Display'], ['Chip', 'Snapdragon 8 Elite Gen 5 for Galaxy'], ['RAM', '12GB'], ['Bộ nhớ trong', '256GB / 512GB / 1TB'], ['Camera sau', '200MP + 50MP siêu rộng + 50MP tele 5x + 10MP tele 3x'], ['Camera trước', '12MP'], ['Pin', '5.000 mAh, sạc nhanh 60W'], ['Hệ điều hành', 'Android 16, One UI 8.5']]
  },

  // ================= ĐIỆN THOẠI – Xiaomi =================
  {
    sku: 'CTT-XM17',
    cat: 'phone',
    name: 'Xiaomi 17',
    brand: 'Xiaomi',
    os: 'Android',
    ram: '12GB',
    tag: 'Leica',
    spec: '12GB/256GB · Xanh lá',
    rating: 4.9,
    reviews: 5320,
    stock: 12,
    listPrice: 26990000,
    salePrice: 18950000,
    src: 'tgdd',
    sub: '12GB RAM · Snapdragon 8 Elite Gen 5 · Leica',
    images: [
      'https://cdn2.cellphones.com.vn/insecure/rs:fill:0:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/d/i/dien-thoai-xiaomi-17-5g.jpg',
      'https://cellphones.com.vn/media/catalog/product/d/i/dien-thoai-xiaomi-17-12gb-512gb-1.jpg',
      'https://cellphones.com.vn/media/catalog/product/d/i/dien-thoai-xiaomi-17-12gb-512gb-3.jpg'
    ],
    colors: [
      [...C.green, 0],
      [...C.black, -300000],
      [...C.white, 200000]
    ],
    storages: ['256GB', '512GB'],
    storyTitle: 'Flagship nhỏ gọn, pin khổng lồ.',
    desc: 'Xiaomi 17 gói gọn màn hình 6,3" viền siêu mỏng, chip Snapdragon 8 Elite Gen 5 và viên pin 6.330 mAh trong thân máy nhỏ gọn. Hệ thống camera Leica Summilux cho ảnh chân dung và chụp đêm ấn tượng.',
    keys: [['6.330 mAh', 'Pin silicon-carbon'], ['100W', 'Sạc nhanh có dây'], ['Leica', 'Camera 50MP']],
    specs: [['Màn hình', '6,3" LTPO AMOLED, 120Hz'], ['Chip', 'Snapdragon 8 Elite Gen 5'], ['RAM', '12GB'], ['Bộ nhớ trong', '256GB / 512GB'], ['Camera sau', '50MP Leica chính + 50MP siêu rộng + 50MP tele'], ['Camera trước', '50MP'], ['Pin', '6.330 mAh, sạc 100W, sạc không dây 50W'], ['Hệ điều hành', 'Android 16, HyperOS 3']]
  },
  {
    sku: 'CTT-XM17-U',
    cat: 'phone',
    name: 'Xiaomi 17 Ultra',
    brand: 'Xiaomi',
    os: 'Android',
    ram: '16GB',
    tag: 'Camera Leica',
    spec: '16GB/512GB · Xanh lá',
    rating: 4.9,
    reviews: 1567,
    stock: 10,
    listPrice: 39990000,
    salePrice: 29890000,
    src: 'tgdd',
    sub: '16GB RAM · Cảm biến 1 inch · Leica',
    images: [
      'https://cellphones.com.vn/media/catalog/product/d/i/dien-thoai-xiaomi-17-ultra-den-xanhla_2.jpg',
      'https://cellphones.com.vn/media/catalog/product/d/i/dien-thoai-xiaomi-17-ultra-den_2.jpg',
      'https://cellphones.com.vn/media/catalog/product/d/i/dien-thoai-xiaomi-17-ultra-trang_1_2.jpg'
    ],
    colors: [
      [...C.green, 0],
      [...C.black, -400000],
      [...C.white, 300000]
    ],
    storages: ['512GB', '1TB'],
    storyTitle: 'Máy ảnh chuyên nghiệp trong túi bạn.',
    desc: 'Xiaomi 17 Ultra tập trung tối đa vào nhiếp ảnh với cảm biến chính 1 inch, camera tele 200MP và ống kính Leica. Thiết kế khung phẳng, cụm camera tròn đặc trưng mang đậm dấu ấn máy ảnh cổ điển.',
    keys: [['1 inch', 'Cảm biến chính'], ['200MP', 'Camera tele'], ['16GB', 'RAM']],
    specs: [['Màn hình', '6,9" LTPO AMOLED, 120Hz'], ['Chip', 'Snapdragon 8 Elite Gen 5'], ['RAM', '16GB'], ['Bộ nhớ trong', '512GB / 1TB'], ['Camera sau', '50MP 1 inch + 200MP tele + 50MP siêu rộng'], ['Camera trước', '50MP'], ['Pin', 'Khoảng 6.000 mAh, sạc nhanh 90W'], ['Hệ điều hành', 'Android 16, HyperOS 3']]
  },

  // ================= ĐIỆN THOẠI – OPPO =================
  {
    sku: 'CTT-OP-FX9',
    cat: 'phone',
    name: 'OPPO Find X9',
    brand: 'OPPO',
    os: 'Android',
    ram: '12GB',
    tag: 'Hasselblad',
    spec: '12GB/256GB · Xám titan',
    rating: null,
    reviews: 0,
    stock: 10,
    listPrice: 22990000,
    salePrice: null,
    src: 'tgdd',
    sub: '12GB RAM · Dimensity 9500 · Pin 7.025 mAh',
    images: [
      'https://cellphones.com.vn/media/catalog/product/o/p/oppo-find-x9-2_1_5.jpg',
      'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/x/9/x9-1_1.jpg',
      'https://cellphones.com.vn/media/catalog/product/o/p/oppo-find-x9_1_4.jpg'
    ],
    colors: [
      [...C.titanGrey, 0],
      ['Đỏ nhung', '#9e2a2b', 500000],
      [...C.black, -300000]
    ],
    storages: ['256GB', '512GB'],
    storyTitle: 'Camera Hasselblad, pin dùng 2 ngày.',
    desc: 'OPPO Find X9 có màn hình 6,59" 1.5K, chip MediaTek Dimensity 9500 và viên pin 7.025 mAh. Bộ ba camera 50MP được tinh chỉnh màu sắc bởi Hasselblad cho ảnh chân thực, sống động.',
    keys: [['7.025 mAh', 'Pin dung lượng lớn'], ['Hasselblad', '3 camera 50MP'], ['80W', 'Sạc SuperVOOC']],
    specs: [['Màn hình', '6,59" AMOLED 1.5K, 120Hz'], ['Chip', 'MediaTek Dimensity 9500'], ['RAM', '12GB'], ['Bộ nhớ trong', '256GB / 512GB'], ['Camera sau', '50MP chính + 50MP siêu rộng + 50MP tele'], ['Camera trước', '32MP'], ['Pin', '7.025 mAh, sạc 80W, không dây 50W'], ['Hệ điều hành', 'Android 16, ColorOS 16']]
  },
  {
    sku: 'CTT-OP-FX9P',
    cat: 'phone',
    name: 'OPPO Find X9 Pro',
    brand: 'OPPO',
    os: 'Android',
    ram: '16GB',
    tag: 'Tele 200MP',
    spec: '16GB/512GB · Trắng lụa',
    rating: null,
    reviews: 0,
    stock: 5,
    listPrice: 32990000,
    salePrice: null,
    src: 'tgdd',
    sub: '16GB RAM · Tele 200MP · Hasselblad',
    images: [
      'https://cdn2.cellphones.com.vn/insecure/rs:fill:0:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/o/p/oppo_find_x9_pro_16gb_512gb-1.jpg',
      'https://cdn2.cellphones.com.vn/insecure/rs:fill:0:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/s/l/slider-oppo-find-x9-pro_2.jpg'
    ],
    colors: [
      ['Trắng lụa', '#edebe6', 0],
      [...C.titanGrey, 400000]
    ],
    storages: ['512GB', '1TB'],
    storyTitle: 'Zoom xa hơn với tele 200MP.',
    desc: 'OPPO Find X9 Pro trang bị ống kính tele tiềm vọng 200MP Hasselblad, zoom quang học 10x cho ảnh chi tiết ở khoảng cách xa. Pin dung lượng lớn và sạc nhanh giúp bạn yên tâm cả ngày dài.',
    keys: [['200MP', 'Tele tiềm vọng'], ['10x', 'Zoom quang học'], ['16GB', 'RAM']],
    specs: [['Màn hình', '6,78" AMOLED 1.5K, 120Hz'], ['Chip', 'MediaTek Dimensity 9500'], ['RAM', '16GB'], ['Bộ nhớ trong', '512GB / 1TB'], ['Camera sau', '50MP chính + 50MP siêu rộng + 200MP tele'], ['Camera trước', '50MP'], ['Pin', '7.500 mAh, sạc 80W, không dây 50W'], ['Hệ điều hành', 'Android 16, ColorOS 16']]
  },
  {
    sku: 'CTT-OP-FX9S',
    cat: 'phone',
    name: 'OPPO Find X9s',
    brand: 'OPPO',
    os: 'Android',
    ram: '12GB',
    tag: 'Hasselblad',
    spec: '12GB/256GB · Cam nhạt',
    rating: 5,
    reviews: 9942,
    stock: 8,
    listPrice: 24990000,
    salePrice: 24990000,
    src: 'tgdd',
    sub: '12GB RAM · Thiết kế nhỏ gọn · Hasselblad',
    images: [
      'https://cellphones.com.vn/media/catalog/product/d/i/dien-thoai-oppo-find-x9s-2_1.jpg',
      'https://cellphones.com.vn/media/catalog/product/d/i/dien-thoai-oppo-find-x9s-1_1.jpg',
      'https://cellphones.com.vn/media/catalog/product/d/i/dien-thoai-oppo-find-x9s_8.jpg'
    ],
    colors: [
      ['Cam nhạt', '#f2c3a0', 0],
      [...C.white, -200000],
      [...C.black, -400000]
    ],
    storages: ['256GB', '512GB'],
    storyTitle: 'Nhỏ gọn nhưng không thỏa hiệp.',
    desc: 'OPPO Find X9s mang trải nghiệm flagship vào thân máy gọn nhẹ, dễ dùng một tay. Camera Hasselblad, hiệu năng mạnh mẽ và màu Cam nhạt trẻ trung là điểm nhấn nổi bật.',
    keys: [['Hasselblad', 'Màu ảnh chân thực'], ['120Hz', 'Màn hình AMOLED'], ['12GB', 'RAM']],
    specs: [['Màn hình', '6,3" AMOLED, 120Hz'], ['Chip', 'MediaTek Dimensity 9500'], ['RAM', '12GB'], ['Bộ nhớ trong', '256GB / 512GB'], ['Camera sau', '50MP chính + 50MP siêu rộng + 50MP tele'], ['Camera trước', '32MP'], ['Pin', 'Pin silicon-carbon, sạc 80W'], ['Hệ điều hành', 'Android 16, ColorOS 16']]
  },
  {
    sku: 'CTT-OP-FX9U',
    cat: 'phone',
    name: 'OPPO Find X9 Ultra',
    brand: 'OPPO',
    os: 'Android',
    ram: '12GB',
    tag: 'Siêu phẩm camera',
    spec: '12GB/512GB · Nâu nhạt',
    rating: 5,
    reviews: 387,
    stock: 4,
    listPrice: 49990000,
    salePrice: 49990000,
    src: 'tgdd',
    sub: '12GB RAM · Snapdragon 8 Elite Gen 5 · Hasselblad',
    images: [
      'https://cdn2.cellphones.com.vn/insecure/rs:fill:0:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/d/i/dien-thoai-oppo-find-x9-ultra-cam-8.jpg',
      'https://cdn2.cellphones.com.vn/insecure/rs:fill:0:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/s/l/slider-oppo-find-x9-ultra.jpg'
    ],
    colors: [
      ['Nâu nhạt', '#a88b6e', 0],
      [...C.black, -500000]
    ],
    storages: ['512GB', '1TB'],
    storyTitle: 'Siêu phẩm nhiếp ảnh của OPPO.',
    desc: 'OPPO Find X9 Ultra là mẫu flagship cao cấp nhất với cảm biến chính cỡ lớn, hai camera tele và chip Snapdragon 8 Elite Gen 5. Mặt lưng giả da màu Nâu nhạt mang phong cách máy ảnh cổ điển.',
    keys: [['Hasselblad', 'Hệ thống 4 camera'], ['Snapdragon', '8 Elite Gen 5'], ['IP69', 'Kháng nước bụi']],
    specs: [['Màn hình', '6,82" AMOLED 2K, 120Hz'], ['Chip', 'Snapdragon 8 Elite Gen 5'], ['RAM', '12GB'], ['Bộ nhớ trong', '512GB / 1TB'], ['Camera sau', '50MP 1 inch + 2 camera tele + 50MP siêu rộng'], ['Camera trước', '32MP'], ['Pin', 'Pin silicon-carbon, sạc 100W'], ['Hệ điều hành', 'Android 16, ColorOS 16']]
  },

  // ================= ĐIỆN THOẠI – vivo =================
  {
    sku: 'CTT-VV-X300',
    cat: 'phone',
    name: 'vivo X300',
    brand: 'vivo',
    os: 'Android',
    ram: '12GB',
    tag: 'ZEISS',
    spec: '12GB/256GB · Hồng phấn',
    rating: 4.9,
    reviews: 2141,
    stock: 10,
    listPrice: 23990000,
    salePrice: 23990000,
    src: 'tgdd',
    sub: '12GB RAM · Camera ZEISS 200MP · 6,31"',
    images: [
      'https://cellphones.com.vn/media/catalog/product/d/i/dien-thoai-vivo-x300-12gb-256gb-cu-dep.jpg',
      'https://cellphones.com.vn/media/catalog/product/d/i/dien-thoai-vivo-x300-12gb-256gb-cu-dep-2.jpg',
      'https://cellphones.com.vn/media/catalog/product/d/i/dien-thoai-vivo-x300-12gb-256gb-cu-dep_1.jpg'
    ],
    colors: [
      ['Hồng phấn', '#f1cfd3', 0],
      ['Xanh lam', '#9fb7c9', 300000],
      [...C.black, -200000]
    ],
    storages: ['256GB', '512GB'],
    storyTitle: 'Nhỏ gọn, chụp ảnh như máy ảnh.',
    desc: 'vivo X300 nặng khoảng 190g, dày chưa đến 8mm nhưng có camera chính ZEISS 200MP, màn hình 6,31" độ sáng đến 4.500 nit và viên pin 6.040 mAh. Chip Dimensity 9500 kết hợp chip hình ảnh V3+ cho video 4K sắc nét.',
    keys: [['200MP', 'Camera ZEISS'], ['6.040 mAh', 'Pin silicon-carbon'], ['4.500 nit', 'Độ sáng tối đa']],
    specs: [['Màn hình', '6,31" AMOLED 1.5K, 120Hz'], ['Chip', 'MediaTek Dimensity 9500 + V3+'], ['RAM', '12GB'], ['Bộ nhớ trong', '256GB / 512GB'], ['Camera sau', '200MP chính + 50MP siêu rộng + 50MP tele'], ['Camera trước', '50MP'], ['Pin', '6.040 mAh, sạc nhanh 90W'], ['Hệ điều hành', 'Android 16, OriginOS 6']]
  },
  {
    sku: 'CTT-VV-X300P',
    cat: 'phone',
    name: 'vivo X300 Pro',
    brand: 'vivo',
    os: 'Android',
    ram: '16GB',
    tag: 'ZEISS',
    spec: '16GB/512GB · Nâu sa mạc',
    rating: 4.9,
    reviews: 1457,
    stock: 5,
    listPrice: 34990000,
    salePrice: 29290000,
    src: 'tgdd',
    sub: '16GB RAM · Tele ZEISS 200MP · 6,78"',
    images: [
      'https://cdn2.cellphones.com.vn/x/media/catalog/product/v/i/vivo-x300-pro-16gb-512gb-cu-dep.jpg',
      'https://cellphones.com.vn/media/catalog/product/d/i/dien-thoai-vivo-x300-12gb-256gb-cu-dep_1.jpg'
    ],
    colors: [
      ['Nâu sa mạc', '#b08d6a', 0],
      [...C.black, -400000]
    ],
    storages: ['512GB', '1TB'],
    storyTitle: 'Bậc thầy chụp xa.',
    desc: 'vivo X300 Pro sở hữu camera tele tiềm vọng ZEISS 200MP, hỗ trợ bộ phụ kiện Photographer Kit. Màn hình 6,78" sáng rực rỡ và chip Dimensity 9500 đáp ứng mọi nhu cầu.',
    keys: [['200MP', 'Tele tiềm vọng'], ['ZEISS T*', 'Lớp phủ chống lóa'], ['16GB', 'RAM']],
    specs: [['Màn hình', '6,78" AMOLED 1.5K, 120Hz'], ['Chip', 'MediaTek Dimensity 9500 + V3+'], ['RAM', '16GB'], ['Bộ nhớ trong', '512GB / 1TB'], ['Camera sau', '50MP chính + 50MP siêu rộng + 200MP tele'], ['Camera trước', '50MP'], ['Pin', '6.510 mAh, sạc nhanh 90W'], ['Hệ điều hành', 'Android 16, OriginOS 6']]
  },
  {
    sku: 'CTT-VV-X300U',
    cat: 'phone',
    name: 'vivo X300 Ultra',
    brand: 'vivo',
    os: 'Android',
    ram: '16GB',
    tag: 'ZEISS',
    spec: '16GB/512GB · Xanh lá',
    rating: 5,
    reviews: 403,
    stock: 4,
    listPrice: 49990000,
    salePrice: 36990000,
    src: 'tgdd',
    sub: '16GB RAM · Snapdragon 8 Elite Gen 5 · ZEISS',
    images: [
      'https://cellphones.com.vn/media/catalog/product/d/i/dien-thoai-vivo-x300-ultra-16gb-512gb-cu-dep-2_1.jpg',
      'https://cellphones.com.vn/media/catalog/product/d/i/dien-thoai-vivo-x300-ultra-16gb-512gb-cu-dep.jpg'
    ],
    colors: [
      [...C.green, 0],
      [...C.black, -500000]
    ],
    storages: ['512GB', '1TB'],
    storyTitle: 'Đỉnh cao camera của vivo.',
    desc: 'vivo X300 Ultra là mẫu cao cấp nhất dòng X300 với hệ thống camera ZEISS hoàn thiện, chip Snapdragon 8 Elite Gen 5 và khả năng quay video chuyên nghiệp.',
    keys: [['ZEISS', 'Hệ thống camera'], ['Snapdragon', '8 Elite Gen 5'], ['16GB', 'RAM']],
    specs: [['Màn hình', '6,82" AMOLED 2K, 120Hz'], ['Chip', 'Snapdragon 8 Elite Gen 5'], ['RAM', '16GB'], ['Bộ nhớ trong', '512GB / 1TB'], ['Camera sau', '200MP chính + 200MP tele + 50MP siêu rộng'], ['Camera trước', '50MP'], ['Pin', 'Pin silicon-carbon, sạc nhanh 90W'], ['Hệ điều hành', 'Android 16, OriginOS 6']]
  }
];

const RAW_LAPTOPS = [
  // ================= LAPTOP – Apple =================
  {
    sku: 'CTT-MBA-13',
    cat: 'laptop',
    name: 'MacBook Air 13"',
    brand: 'Apple',
    os: 'macOS',
    size: '13-14',
    tag: 'Bestseller',
    spec: 'M5 · 16GB RAM · 256GB SSD',
    rating: 4.9,
    reviews: 128,
    stock: 12,
    src: 'tgdd',
    sub: 'Apple M5 10 CPU / 8 GPU · 16GB · 256GB / 512GB SSD',
    images: [
      'https://cellphones.com.vn/media/catalog/product/x/a/xanh_5_11.png',
      'https://cellphones.com.vn/media/catalog/product/b/_/b_c_3_2.png',
      'https://cellphones.com.vn/media/catalog/product/v/_/v_ng_2_10.png',
      'https://cellphones.com.vn/media/catalog/product/_/e/_en_5_9.png'
    ],
    colors: [
      ['Xanh da trời', '#c9dde8', 0],
      [...C.silver, -300000],
      ['Vàng ánh sao', '#e6dfd3', 200000],
      ['Đêm xanh thẳm', '#29374a', 500000]
    ],
    configs: [
      { label: 'M5 · 16GB · 256GB', ram: '16GB', storage: '256GB', listPrice: 29990000, salePrice: 27990000, stock: 12, isDefault: true },
      { label: 'M5 · 16GB · 512GB', ram: '16GB', storage: '512GB', listPrice: 35990000, salePrice: 33690000, stock: 10 },
      { label: 'M5 · 32GB · 1TB', ram: '32GB', storage: '1TB', listPrice: 44990000, salePrice: 42490000, stock: 6 }
    ],
    storyTitle: 'Siêu mỏng nhẹ. Siêu mạnh với M5.',
    desc: 'MacBook Air 13 inch với chip M5 mang lại hiệu năng mạnh mẽ cho học tập, làm việc và sáng tạo trong thân máy chỉ 1,24kg. Màn hình Liquid Retina sắc nét, thời lượng pin đến 18 giờ và vận hành hoàn toàn không quạt.',
    keys: [['10 nhân', 'CPU Apple M5'], ['18 giờ', 'Thời lượng pin'], ['1,24kg', 'Trọng lượng']],
    specs: [['Màn hình', '13,6" Liquid Retina (2560 x 1664)'], ['CPU', 'Apple M5 10 nhân'], ['GPU', '8 nhân'], ['RAM', '16GB / 32GB bộ nhớ hợp nhất'], ['Ổ cứng', '256GB / 512GB / 1TB SSD'], ['Cổng kết nối', '2 x Thunderbolt 4, MagSafe 3, jack 3.5mm'], ['Pin', 'Đến 18 giờ, sạc 30W'], ['Trọng lượng', '1,24 kg'], ['Hệ điều hành', 'macOS']]
  },
  {
    sku: 'CTT-MBP-14',
    cat: 'laptop',
    name: 'MacBook Pro 14"',
    brand: 'Apple',
    os: 'macOS',
    size: '13-14',
    tag: 'Pro',
    spec: 'M4 Pro · 16GB RAM · 512GB SSD',
    rating: 4.9,
    reviews: 86,
    stock: 8,
    src: 'tgdd',
    sub: 'Apple M4 Pro 12 CPU / 16 GPU · 16GB / 24GB · 512GB / 1TB SSD',
    images: [
      'https://cellphones.com.vn/media/catalog/product/m/a/macbook_pro_14-inch_m4_chip_space_black_pdp_image_position_1__vn-vi.jpg',
      'https://cellphones.com.vn/media/catalog/product/m/a/macbook_pro_14-inch_m4_chip_silver_pdp_image_position_1__vn-vi.jpg'
    ],
    colors: [
      [...C.spaceBlack, 0],
      [...C.silver, -500000]
    ],
    configs: [
      { label: 'M4 Pro · 16GB · 512GB', ram: '16GB', storage: '512GB', listPrice: 49990000, salePrice: 45990000, stock: 8, isDefault: true },
      { label: 'M4 Pro · 32GB · 1TB', ram: '32GB', storage: '1TB', listPrice: 58990000, salePrice: 54990000, stock: 6 },
      { label: 'M4 Pro · 32GB · 2TB', ram: '32GB', storage: '2TB', listPrice: 69990000, salePrice: 65990000, stock: 4 }
    ],
    storyTitle: 'Sức mạnh chuyên nghiệp, gọn trong 14 inch.',
    desc: 'MacBook Pro 14 inch chip M4 Pro dành cho lập trình viên, nhà sáng tạo nội dung và người làm đồ họa. Màn hình Liquid Retina XDR 120Hz, cổng Thunderbolt 5 và thời lượng pin cả ngày làm việc.',
    keys: [['M4 Pro', '12 CPU / 16 GPU'], ['XDR', 'Màn hình 120Hz'], ['22 giờ', 'Thời lượng pin']],
    specs: [['Màn hình', '14,2" Liquid Retina XDR, 120Hz'], ['CPU', 'Apple M4 Pro 12 nhân'], ['GPU', '16 nhân'], ['RAM', '16GB / 32GB bộ nhớ hợp nhất'], ['Ổ cứng', '512GB / 1TB / 2TB SSD'], ['Cổng kết nối', '3 x Thunderbolt 5, HDMI, khe SDXC, MagSafe 3'], ['Pin', 'Đến 22 giờ'], ['Trọng lượng', '1,6 kg'], ['Hệ điều hành', 'macOS']]
  },
  {
    sku: 'CTT-MBP-16',
    cat: 'laptop',
    name: 'MacBook Pro 16"',
    brand: 'Apple',
    os: 'macOS',
    size: '17+',
    tag: 'Max',
    spec: 'M4 Max · 32GB RAM · 1TB SSD',
    rating: 5,
    reviews: 42,
    stock: 5,
    src: 'tgdd',
    sub: 'Apple M4 Max 14 CPU / 32 GPU · 32GB / 64GB · 1TB / 2TB SSD',
    images: [
      'https://cellphones.com.vn/media/catalog/product/t/e/text_ng_n_1__9_142.png',
      'https://cellphones.com.vn/media/catalog/product/t/e/text_ng_n_15_116.png'
    ],
    colors: [
      [...C.spaceBlack, 0],
      [...C.silver, -700000]
    ],
    configs: [
      { label: 'M4 Max · 32GB · 1TB', ram: '32GB', storage: '1TB', listPrice: 79990000, salePrice: 74990000, stock: 5, isDefault: true },
      { label: 'M4 Max · 64GB · 2TB', ram: '64GB', storage: '2TB', listPrice: 99990000, salePrice: 94990000, stock: 3 }
    ],
    storyTitle: 'Hiệu năng đỉnh cao cho dân chuyên nghiệp.',
    desc: 'MacBook Pro 16 inch chip M4 Max xử lý mượt mà dựng phim 8K, render 3D và huấn luyện mô hình AI. Màn hình 16,2" Liquid Retina XDR rộng rãi cùng hệ thống 6 loa chất lượng cao.',
    keys: [['M4 Max', '14 CPU / 32 GPU'], ['64GB', 'Tùy chọn RAM tối đa'], ['16,2"', 'Liquid Retina XDR']],
    specs: [['Màn hình', '16,2" Liquid Retina XDR, 120Hz'], ['CPU', 'Apple M4 Max 14 nhân'], ['GPU', '32 nhân'], ['RAM', '32GB / 64GB bộ nhớ hợp nhất'], ['Ổ cứng', '1TB / 2TB SSD'], ['Cổng kết nối', '3 x Thunderbolt 5, HDMI, khe SDXC, MagSafe 3'], ['Pin', 'Đến 21 giờ'], ['Trọng lượng', '2,14 kg'], ['Hệ điều hành', 'macOS']]
  },

  // ================= LAPTOP – Dell =================
  {
    sku: 'CTT-XPS-13',
    cat: 'laptop',
    name: 'Dell XPS 13',
    brand: 'Dell',
    os: 'Windows',
    size: '13-14',
    tag: 'Cao cấp',
    spec: 'Core Ultra 7 · 16GB · 512GB SSD',
    rating: 4.8,
    reviews: 86,
    stock: 8,
    src: 'tgdd',
    sub: 'Intel Core Ultra · 16GB / 32GB · 512GB / 1TB SSD · 2.5K cảm ứng',
    images: [
      'https://ttcenter.com.vn/uploads/product/g6fcd9op-3421-dell-xps-13-dx13260-2026-core-5-320-8gb-512gb-13-4-2-5k-touch-new.jpg',
      'https://i.dell.com/is/image/DellContent/content/dam/ss2/product-images/dell-client-products/notebooks/xps-notebooks/xps-13-dx13260/media-gallery/sky/laptop-xps-13-sky-dx13260-silver-gallery-1.psd?fmt=png-alpha&pscan=auto&scl=1&hei=804&wid=1043&qlt=100,0&resMode=sharp2&size=1043,804'
    ],
    colors: [
      ['Graphite', '#3a3b3f', 0],
      [...C.silver, 400000]
    ],
    configs: [
      { label: 'Core 5 · 16GB · 512GB', ram: '16GB', storage: '512GB', listPrice: 35990000, salePrice: 32990000, stock: 8, isDefault: true },
      { label: 'Core Ultra 7 · 32GB · 1TB', ram: '32GB', storage: '1TB', listPrice: 46290000, salePrice: 43290000, stock: 5 }
    ],
    storyTitle: 'Biểu tượng laptop doanh nhân.',
    desc: 'Dell XPS 13 phiên bản 2026 có thiết kế nhôm nguyên khối tinh tế, bàn phím tràn viền và màn hình 13,4" 2.5K cảm ứng. Máy mỏng nhẹ, phù hợp cho người thường xuyên di chuyển.',
    keys: [['2.5K', 'Màn hình cảm ứng'], ['13,4"', 'Thiết kế nhỏ gọn'], ['Wi-Fi 7', 'Kết nối nhanh']],
    specs: [['Màn hình', '13,4" 2.5K cảm ứng'], ['CPU', 'Intel Core 5 / Core Ultra 7'], ['GPU', 'Intel Graphics'], ['RAM', '16GB / 32GB LPDDR5X'], ['Ổ cứng', '512GB / 1TB SSD NVMe'], ['Cổng kết nối', '2 x Thunderbolt 4 (USB-C)'], ['Không dây', 'Wi-Fi 7, Bluetooth 5.4'], ['Hệ điều hành', 'Windows 11 Home']]
  },
  {
    sku: 'CTT-XPS-15',
    cat: 'laptop',
    name: 'Dell XPS 15',
    brand: 'Dell',
    os: 'Windows',
    size: '15-16',
    tag: 'Đồ họa',
    spec: 'Core Ultra 9 · 32GB · 1TB SSD',
    rating: 4.8,
    reviews: 54,
    stock: 5,
    src: 'ref',
    sub: 'Intel Core i7 / Ultra 9 · 16GB / 32GB · 512GB / 1TB SSD · RTX 4050',
    images: [
      'https://ttcenter.com.vn/uploads/product/brwxajm6-809-dell-xps-15-9530-core-i7-13700h-ram-16gb-ssd-512gb-intel-arc-a370m-4gb-15-6-fhd-new.jpeg',
      'https://ttcenter.com.vn/uploads/product/g6fcd9op-3421-dell-xps-13-dx13260-2026-core-5-320-8gb-512gb-13-4-2-5k-touch-new.jpg'
    ],
    colors: [
      ['Platinum Silver', '#d9dadc', 0],
      ['Graphite', '#3a3b3f', 600000]
    ],
    configs: [
      { label: 'i7 · 16GB · 512GB', ram: '16GB', storage: '512GB', listPrice: 55990000, salePrice: 51990000, stock: 5, isDefault: true },
      { label: 'Core Ultra 9 · 32GB · 1TB', ram: '32GB', storage: '1TB', listPrice: 64990000, salePrice: 60990000, stock: 4 }
    ],
    storyTitle: 'Màn hình lớn cho người sáng tạo.',
    desc: 'Dell XPS 15 9530 kết hợp Core i7-13700H và card đồ họa rời, phù hợp chỉnh sửa ảnh, dựng video. Khung nhôm CNC, bàn phím êm và touchpad cỡ lớn mang lại trải nghiệm cao cấp.',
    keys: [['14 nhân', 'Core i7 / Ultra 9'], ['RTX 4050', 'Card đồ họa rời'], ['15,6"', 'Màn hình InfinityEdge']],
    specs: [['Màn hình', '15,6" FHD+ InfinityEdge'], ['CPU', 'Intel Core i7-13700H / Ultra 9'], ['GPU', 'NVIDIA GeForce RTX 4050 6GB'], ['RAM', '16GB / 32GB DDR5'], ['Ổ cứng', '512GB / 1TB SSD NVMe'], ['Cổng kết nối', '2 x Thunderbolt 4, USB-C, khe SD'], ['Trọng lượng', '1,86 kg'], ['Hệ điều hành', 'Windows 11 Home']]
  },

  // ================= LAPTOP – ASUS =================
  {
    sku: 'CTT-ZEN-14',
    cat: 'laptop',
    name: 'ASUS Zenbook 14 OLED',
    brand: 'ASUS',
    os: 'Windows',
    size: '13-14',
    tag: 'Màn hình OLED',
    spec: 'Core Ultra 5 · 16GB · 512GB SSD',
    rating: 4.8,
    reviews: 94,
    stock: 9,
    src: 'tgdd',
    sub: 'Intel Core Ultra 5 / 7 · 16GB / 32GB · 512GB / 1TB SSD · 3K OLED',
    images: [
      'https://ttcenter.com.vn/uploads/product/iixmc2wj-1909-asus-zenbook-14-oled-ux3405-2025-ultra-9-285h-ram-32gb-ssd-1tb-14-3k-oled-120hz-new.jpg',
      'https://www.asus.com/media/global/gallery/3hbt7z3zgl8whunr_setting_xxx_0_90_end_184.png'
    ],
    colors: [
      ['Ponder Blue', '#2d3a55', 0],
      ['Foggy Silver', '#c9cbcf', 300000]
    ],
    configs: [
      { label: 'Ultra 5 · 16GB · 512GB', ram: '16GB', storage: '512GB', listPrice: 24990000, salePrice: 22990000, stock: 9, isDefault: true },
      { label: 'Ultra 7 · 32GB · 1TB', ram: '32GB', storage: '1TB', listPrice: 31990000, salePrice: 29490000, stock: 6 }
    ],
    storyTitle: 'Màn hình OLED rực rỡ, nhẹ chỉ 1,2kg.',
    desc: 'ASUS Zenbook 14 OLED trang bị màn hình 3K OLED 120Hz chuẩn màu DCI-P3, chip Intel Core Ultra tích hợp NPU cho tác vụ AI và pin 75Wh dùng thoải mái cả ngày.',
    keys: [['3K OLED', '120Hz, 100% DCI-P3'], ['75Wh', 'Pin dung lượng lớn'], ['1,2kg', 'Siêu nhẹ']],
    specs: [['Màn hình', '14" 3K OLED, 120Hz'], ['CPU', 'Intel Core Ultra 5 125H / Ultra 7'], ['GPU', 'Intel Arc Graphics'], ['RAM', '16GB / 32GB LPDDR5X'], ['Ổ cứng', '512GB / 1TB SSD NVMe'], ['Cổng kết nối', '2 x Thunderbolt 4, USB-A, HDMI'], ['Pin', '75Wh'], ['Trọng lượng', '1,2 kg'], ['Hệ điều hành', 'Windows 11 Home']]
  },
  {
    sku: 'CTT-ROG-G14',
    cat: 'laptop',
    name: 'ASUS ROG Zephyrus G14',
    brand: 'ASUS',
    os: 'Windows',
    size: '13-14',
    tag: 'Gaming',
    spec: 'Ryzen AI 9 · 32GB · 1TB SSD · RTX 5060',
    rating: 4.9,
    reviews: 67,
    stock: 6,
    src: 'tgdd',
    sub: 'Ryzen AI 9 HX 370 · 16GB / 32GB · 1TB / 2TB SSD · RTX 5060',
    images: [
      'https://ttcenter.com.vn/uploads/product/6stqjd69-1267-asus-rog-zephyrus-g14-ga402xv-ryzen-9-7940hs-16gb-512gb-rtx-4060-14-2k-ips-165hz-new.jpg',
      'https://press.asus.com/assets/w_640,h_640/48f93d02-6222-49d1-970c-77d99c2ec87e/2024%20ROG%20Zephyrus%20G14%20platinum%20white%20front.png'
    ],
    colors: [
      ['Eclipse Gray', '#3b3d42', 0],
      ['Platinum White', '#e6e6e6', 700000]
    ],
    configs: [
      { label: 'Ryzen AI 9 · 32GB · 1TB', ram: '32GB', storage: '1TB', listPrice: 42990000, salePrice: 39990000, stock: 6, isDefault: true },
      { label: 'Ryzen AI 9 · 32GB · 2TB', ram: '32GB', storage: '2TB', listPrice: 58990000, salePrice: 56290000, stock: 4 }
    ],
    storyTitle: 'Gaming mạnh mẽ trong thân máy 14 inch.',
    desc: 'ROG Zephyrus G14 GA403WM kết hợp AMD Ryzen AI 9 HX 370 và NVIDIA RTX 5060 trong khung nhôm CNC mỏng nhẹ. Màn hình ROG Nebula OLED 3K 120Hz cho hình ảnh sắc nét khi chơi game và làm đồ họa.',
    keys: [['RTX 5060', 'Card đồ họa 8GB'], ['12 nhân', 'Ryzen AI 9 HX 370'], ['3K OLED', 'ROG Nebula 120Hz']],
    specs: [['Màn hình', '14" 3K OLED, 120Hz'], ['CPU', 'AMD Ryzen AI 9 HX 370'], ['GPU', 'NVIDIA GeForce RTX 5060 8GB'], ['RAM', '32GB LPDDR5X'], ['Ổ cứng', '1TB / 2TB SSD NVMe'], ['Cổng kết nối', 'USB4, USB-C, 2 x USB-A, HDMI 2.1'], ['Trọng lượng', '1,5 kg'], ['Hệ điều hành', 'Windows 11 Home']]
  },

  // ================= LAPTOP – Lenovo =================
  {
    sku: 'CTT-YOGA-7',
    cat: 'laptop',
    name: 'Lenovo Yoga 7 14"',
    brand: 'Lenovo',
    os: 'Windows',
    size: '13-14',
    tag: '2-in-1',
    spec: 'Core Ultra 7 · 16GB · 512GB SSD',
    rating: 4.7,
    reviews: 62,
    stock: 7,
    src: 'ref',
    sub: 'Intel Core Ultra 7 155H · 16GB / 32GB · 512GB / 1TB SSD · OLED cảm ứng',
    images: [
      'https://cellphones.com.vn/media/catalog/product/t/e/text_ng_n_14__6_2.png',
      'https://store.lenovo.com/media/catalog/product/cache/74c1057f7991b4edb2bc7bdaa94de933/8/2/82YL0096IN-0_1.webp'
    ],
    colors: [
      ['Storm Grey', '#5c5f66', 0],
      ['Tidal Teal', '#3b6472', 400000]
    ],
    configs: [
      { label: 'Ultra 7 · 16GB · 512GB', ram: '16GB', storage: '512GB', listPrice: 21990000, salePrice: null, stock: 7, isDefault: true },
      { label: 'Ultra 7 · 32GB · 1TB', ram: '32GB', storage: '1TB', listPrice: 27990000, salePrice: 26490000, stock: 5 }
    ],
    storyTitle: 'Xoay gập 360°, linh hoạt mọi lúc.',
    desc: 'Lenovo Yoga 7 2-in-1 14IML9 có bản lề xoay 360°, màn hình OLED cảm ứng 2.8K 120Hz kèm bút. Chip Intel Core Ultra 7 155H đáp ứng tốt công việc văn phòng, học tập và giải trí.',
    keys: [['360°', 'Xoay gập 2-in-1'], ['2.8K OLED', 'Cảm ứng 120Hz'], ['Bút', 'Đi kèm trong hộp']],
    specs: [['Màn hình', '14" 2.8K OLED cảm ứng, 120Hz'], ['CPU', 'Intel Core Ultra 7 155H'], ['GPU', 'Intel Arc Graphics'], ['RAM', '16GB / 32GB LPDDR5X'], ['Ổ cứng', '512GB / 1TB SSD NVMe'], ['Cổng kết nối', '2 x Thunderbolt 4, USB-A, HDMI'], ['Phụ kiện', 'Bút cảm ứng'], ['Hệ điều hành', 'Windows 11 Home']]
  },
  {
    sku: 'CTT-TP-X1C',
    cat: 'laptop',
    name: 'Lenovo ThinkPad X1 Carbon',
    brand: 'Lenovo',
    os: 'Windows',
    size: '13-14',
    tag: 'Doanh nhân',
    spec: 'Core Ultra 7 · 32GB · 1TB SSD',
    rating: 4.8,
    reviews: 41,
    stock: 6,
    src: 'tgdd',
    sub: 'Gen 13 · Intel Core Ultra 7 258V · 16GB / 32GB · 1TB / 2TB SSD',
    images: [
      'https://ttcenter.com.vn/uploads/product/tcdn1i72-2519-lenovo-thinkpad-x1-carbon-gen-13-aura-edition-21ns010jvn-intel-core-ultra-7-258v-32gb-1tb-intel-arc-graphics-14-2-8k-ole.jpg',
      'https://cellphones.com.vn/media/catalog/product/t/e/text_ng_n_14__6_2.png'
    ],
    colors: [
      ['Đen carbon', '#1f2023', 0],
      ['Xám titan', '#6c6f75', 800000]
    ],
    configs: [
      { label: 'Ultra 7 · 32GB · 1TB', ram: '32GB', storage: '1TB', listPrice: 48990000, salePrice: 44990000, stock: 6, isDefault: true },
      { label: 'Ultra 7 · 32GB · 2TB', ram: '32GB', storage: '2TB', listPrice: 79390000, salePrice: 77990000, stock: 4 }
    ],
    storyTitle: 'Siêu nhẹ, siêu bền cho doanh nhân.',
    desc: 'ThinkPad X1 Carbon Gen 13 Aura Edition là laptop Copilot+ PC với chip Intel Core Ultra 7 258V, màn hình 2.8K OLED và trọng lượng chưa đến 1kg. Độ bền chuẩn quân đội, bảo mật cấp doanh nghiệp.',
    keys: [['< 1kg', 'Khung sợi carbon'], ['Copilot+', 'PC tích hợp AI'], ['2.8K OLED', 'Màn hình 14"']],
    specs: [['Màn hình', '14" 2.8K OLED'], ['CPU', 'Intel Core Ultra 7 258V'], ['GPU', 'Intel Arc Graphics 140V'], ['RAM', '32GB LPDDR5X'], ['Ổ cứng', '1TB / 2TB SSD NVMe'], ['Cổng kết nối', '2 x Thunderbolt 4, 2 x USB-A, HDMI'], ['Bảo mật', 'Vân tay, camera IR, chip vPro'], ['Hệ điều hành', 'Windows 11 Pro']]
  },

  // ================= LAPTOP – HP =================
  {
    sku: 'CTT-SPECTRE-14',
    cat: 'laptop',
    name: 'HP Spectre x360 14"',
    brand: 'HP',
    os: 'Windows',
    size: '13-14',
    tag: 'Premium',
    spec: 'Core Ultra 7 · 16GB · 1TB SSD',
    rating: 4.8,
    reviews: 73,
    stock: 5,
    src: 'ref',
    sub: 'Intel Core Ultra 7 155H · 16GB / 32GB · 1TB SSD · 2.8K OLED',
    images: [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQgisDdBLcu8NdOhpCP7nXFbPNOkUjooZq1qaF9eafykw&s=10',
      'https://cellphones.com.vn/media/catalog/product/t/e/text_ng_n_13__7_36.png'
    ],
    colors: [
      ['Nightfall Black', '#24252a', 0],
      ['Slate Blue', '#4b5d78', 500000]
    ],
    configs: [
      { label: 'Ultra 7 · 16GB · 1TB', ram: '16GB', storage: '1TB', listPrice: 37990000, salePrice: null, stock: 5, isDefault: true },
      { label: 'Ultra 7 · 32GB · 1TB', ram: '32GB', storage: '1TB', listPrice: 56990000, salePrice: 51990000, stock: 4 }
    ],
    storyTitle: 'Laptop xoay gập sang trọng bậc nhất.',
    desc: 'HP Spectre x360 14 (14-eu0050TU) có thiết kế vát kim cương tinh xảo, màn hình 2.8K OLED 120Hz cảm ứng kèm bút và chip Intel Core Ultra 7 155H. Lựa chọn hoàn hảo cho người dùng đề cao thẩm mỹ.',
    keys: [['2.8K OLED', '120Hz cảm ứng'], ['32GB', 'Tùy chọn RAM lớn'], ['360°', 'Xoay gập kèm bút']],
    specs: [['Màn hình', '14" 2.8K OLED cảm ứng, 120Hz'], ['CPU', 'Intel Core Ultra 7 155H'], ['GPU', 'Intel Arc Graphics'], ['RAM', '16GB / 32GB LPDDR5x'], ['Ổ cứng', '1TB SSD NVMe'], ['Cổng kết nối', '2 x Thunderbolt 4, USB-A'], ['Phụ kiện', 'Bút HP Rechargeable MPP2.0'], ['Hệ điều hành', 'Windows 11 Home']]
  },
  {
    sku: 'CTT-HP-PAV15',
    cat: 'laptop',
    name: 'HP Pavilion 15',
    brand: 'HP',
    os: 'Windows',
    size: '15-16',
    tag: 'Giá tốt',
    spec: 'Core i5 · 16GB · 512GB SSD',
    rating: 4.6,
    reviews: 89,
    stock: 10,
    src: 'ref',
    sub: 'Intel Core i5 / i7 · 8GB / 16GB · 256GB / 512GB / 1TB SSD · 15,6" FHD',
    images: [
      'https://ttcenter.com.vn/uploads/product/wo9qhlzc-3244-hp-pavilion-15-cs3014tu-core-i5-1035g1-8gb-256gb-likenew.jpg',
      'https://cdn.mediamart.vn/images/news/review-hp-pavilion-15-thit-k-sang-trng-hiu-nang-mnh-m-vi-mc-gia-tm-trung_fae7bbd7.jpg'
    ],
    colors: [
      ['Bạc tự nhiên', '#d5d6d8', 0],
      ['Vàng ấm', '#dfd2b8', 300000]
    ],
    configs: [
      { label: 'Core i5 · 8GB · 256GB', ram: '8GB', storage: '256GB', listPrice: 15490000, salePrice: 13990000, stock: 8 },
      { label: 'Core i5 · 16GB · 512GB', ram: '16GB', storage: '512GB', listPrice: 17990000, salePrice: 15990000, stock: 10, isDefault: true },
      { label: 'Core i7 · 16GB · 1TB', ram: '16GB', storage: '1TB', listPrice: 21990000, salePrice: 19990000, stock: 6 }
    ],
    storyTitle: 'Học tập, làm việc hằng ngày thật dễ dàng.',
    desc: 'HP Pavilion 15 có màn hình 15,6" Full HD rộng rãi, bàn phím đầy đủ phím số và cấu hình Core i5 đủ mạnh cho học tập, văn phòng. Mức giá dễ tiếp cận cho học sinh, sinh viên.',
    keys: [['15,6"', 'Full HD IPS'], ['16GB', 'RAM đa nhiệm'], ['Numpad', 'Bàn phím số']],
    specs: [['Màn hình', '15,6" Full HD IPS'], ['CPU', 'Intel Core i5 / Core i7'], ['GPU', 'Intel Iris Xe Graphics'], ['RAM', '8GB / 16GB DDR4'], ['Ổ cứng', '256GB / 512GB / 1TB SSD NVMe'], ['Cổng kết nối', 'USB-C, 2 x USB-A, HDMI, khe SD'], ['Trọng lượng', '1,75 kg'], ['Hệ điều hành', 'Windows 11 Home']]
  },

  // ================= LAPTOP – Samsung =================
  {
    sku: 'CTT-GB4-PRO',
    cat: 'laptop',
    name: 'Samsung Galaxy Book4 Pro',
    brand: 'Samsung',
    os: 'Windows',
    size: '13-14',
    tag: 'Mỏng nhẹ',
    spec: 'Core Ultra 7 · 16GB · 512GB SSD',
    rating: 4.6,
    reviews: 48,
    stock: 8,
    src: 'ref',
    sub: 'Intel Core Ultra 7 155H · 16GB / 32GB · 512GB / 1TB SSD · 3K AMOLED',
    images: [
      'https://images.samsung.com/is/image/samsung/p6pim/ie/np960xgk-kg2uk/gallery/ie-galaxy-book4-pro-16-inch-np960-np960xgk-kg2uk-539929706?$720_576_JPG$',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRDQNz3e2Uh9Zu-NpD_yq_l2pZGYs44_8aqZbBgzoxwow&s=10'
    ],
    colors: [
      ['Moonstone Gray', '#5b5e63', 0],
      [...C.silver, 300000]
    ],
    configs: [
      { label: 'Ultra 7 · 16GB · 512GB', ram: '16GB', storage: '512GB', listPrice: 27990000, salePrice: 25990000, stock: 8, isDefault: true },
      { label: 'Ultra 7 · 32GB · 1TB', ram: '32GB', storage: '1TB', listPrice: 34990000, salePrice: 32490000, stock: 5 }
    ],
    storyTitle: 'Kết nối liền mạch hệ sinh thái Galaxy.',
    desc: 'Galaxy Book4 Pro có màn hình Dynamic AMOLED 2X 3K cảm ứng, thân máy mỏng nhẹ và khả năng kết nối liền mạch với điện thoại, máy tính bảng Galaxy.',
    keys: [['3K AMOLED', 'Dynamic AMOLED 2X'], ['1,23kg', 'Mỏng nhẹ'], ['Galaxy', 'Hệ sinh thái liền mạch']],
    specs: [['Màn hình', '14" 3K Dynamic AMOLED 2X, 120Hz'], ['CPU', 'Intel Core Ultra 7 155H'], ['GPU', 'Intel Arc Graphics'], ['RAM', '16GB / 32GB LPDDR5X'], ['Ổ cứng', '512GB / 1TB SSD NVMe'], ['Cổng kết nối', '2 x Thunderbolt 4, USB-A, HDMI'], ['Trọng lượng', '1,23 kg'], ['Hệ điều hành', 'Windows 11 Home']]
  },
  {
    sku: 'CTT-GB4-ULT',
    cat: 'laptop',
    name: 'Samsung Galaxy Book4 Ultra',
    brand: 'Samsung',
    os: 'Windows',
    size: '15-16',
    tag: 'Creator',
    spec: 'Core Ultra 9 · 32GB · 1TB SSD · RTX 4070',
    rating: 4.8,
    reviews: 29,
    stock: 4,
    src: 'ref',
    sub: 'Intel Core Ultra 9 185H · 32GB / 64GB · 1TB / 2TB SSD · RTX 4070',
    images: [
      'https://images.samsung.com/is/image/samsung/p6pim/ie/np960xgk-kg2uk/gallery/ie-galaxy-book4-pro-16-inch-np960-np960xgk-kg2uk-539929706?$720_576_JPG$',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT2u9fyX9V83WMDoL90k0sv9NIe7zCscvtFHc8kpITj6A&s=10'
    ],
    colors: [
      ['Moonstone Gray', '#5b5e63', 0],
      [...C.silver, 600000]
    ],
    configs: [
      { label: 'Ultra 9 · 32GB · 1TB', ram: '32GB', storage: '1TB', listPrice: 59990000, salePrice: 54990000, stock: 4, isDefault: true },
      { label: 'Ultra 9 · 64GB · 2TB', ram: '64GB', storage: '2TB', listPrice: 72990000, salePrice: 67990000, stock: 3 }
    ],
    storyTitle: 'Cỗ máy sáng tạo nội dung.',
    desc: 'Galaxy Book4 Ultra kết hợp Intel Core Ultra 9 và NVIDIA RTX 4070 với màn hình 16" 3K AMOLED cảm ứng, đáp ứng dựng video, thiết kế 3D và chơi game.',
    keys: [['RTX 4070', 'Card đồ họa 8GB'], ['Ultra 9', 'Intel Core Ultra 9 185H'], ['16"', '3K AMOLED cảm ứng']],
    specs: [['Màn hình', '16" 3K Dynamic AMOLED 2X, 120Hz'], ['CPU', 'Intel Core Ultra 9 185H'], ['GPU', 'NVIDIA GeForce RTX 4070 8GB'], ['RAM', '32GB / 64GB LPDDR5X'], ['Ổ cứng', '1TB / 2TB SSD NVMe'], ['Cổng kết nối', '2 x Thunderbolt 4, USB-A, HDMI, khe microSD'], ['Trọng lượng', '1,86 kg'], ['Hệ điều hành', 'Windows 11 Home']]
  }
];

const SEED_PRODUCTS = [
  ...RAW_SMARTPHONES.map((phone, idx) => ({
    ...phone,
    displayOrder: idx,
    variants: buildPhoneVariants(phone)
  })),
  ...RAW_LAPTOPS.map((laptop, idx) => ({
    ...laptop,
    displayOrder: RAW_SMARTPHONES.length + idx,
    variants: buildLaptopVariants(laptop)
  }))
];

const SEED_USERS = [
  {
    customerCode: 'AD-0001',
    firstName: 'Minh',
    lastName: 'Trung',
    fullName: 'Minh Trung',
    email: 'admin@cttshop.vn',
    phone: '0900 123 456',
    passwordPlain: 'Admin@123',
    role: 'admin',
    location: 'Hà Nội',
    segment: 'VIP',
    gender: 'Nam',
    notes: 'Quản trị viên hệ thống CTTSHOP'
  },
  {
    customerCode: 'KH-1001',
    firstName: 'Nguyễn',
    lastName: 'Minh Anh',
    fullName: 'Nguyễn Minh Anh',
    email: 'minhanh@gmail.com',
    phone: '0912 345 678',
    passwordPlain: 'Customer@123',
    role: 'customer',
    birthday: '1999-08-15',
    gender: 'Nữ',
    location: 'Hà Nội',
    segment: 'Returning',
    notes: 'Khách hàng quen, ưu tiên giao hàng tiêu chuẩn về khu vực Thanh Xuân.',
    addresses: [
      {
        label: 'Nhà riêng',
        recipient: 'Nguyễn Minh Anh',
        phone: '0912 345 678',
        address: 'Số 125 Đường Nguyễn Trãi, Phường Thanh Xuân, Thành phố Hà Nội',
        isDefault: true
      },
      {
        label: 'Văn phòng',
        recipient: 'Nguyễn Minh Anh',
        phone: '0912 345 678',
        address: 'Tầng 12, Tòa nhà Keangnam, Phường Yên Hòa, Thành phố Hà Nội',
        isDefault: false
      }
    ],
    wishlistNames: ['Dell XPS 13', 'iPhone Air', 'MacBook Pro 14"']
  },
  {
    customerCode: 'KH-1002',
    firstName: 'Trần',
    lastName: 'Hoàng Nam',
    fullName: 'Trần Hoàng Nam',
    email: 'hoangnam.tran@gmail.com',
    phone: '0987 654 321',
    passwordPlain: 'Customer@123',
    role: 'customer',
    location: 'TP. Hồ Chí Minh',
    segment: 'New',
    notes: 'Đơn hàng đầu tiên đặt qua giao diện di động.'
  },
  {
    customerCode: 'KH-1003',
    firstName: 'Lê',
    lastName: 'Thảo Linh',
    fullName: 'Lê Thảo Linh',
    email: 'thaolinh.le@gmail.com',
    phone: '0904 221 889',
    passwordPlain: 'Customer@123',
    role: 'customer',
    location: 'Đà Nẵng',
    segment: 'VIP',
    notes: 'Thường xuyên đặt laptop cho nhóm thiết kế định kỳ mỗi quý.'
  },
  {
    customerCode: 'KH-1004',
    firstName: 'Phạm',
    lastName: 'Quốc Bảo',
    fullName: 'Phạm Quốc Bảo',
    email: 'quocbao.pham@gmail.com',
    phone: '0938 119 450',
    passwordPlain: 'Customer@123',
    role: 'customer',
    location: 'Hải Phòng',
    segment: 'Returning',
    notes: 'Yêu cầu gọi điện xác nhận trước khi giao các đơn giá trị cao.'
  },
  {
    customerCode: 'KH-1005',
    firstName: 'Vũ',
    lastName: 'Ngọc Hà',
    fullName: 'Vũ Ngọc Hà',
    email: 'ngocha.vu@gmail.com',
    phone: '0918 776 302',
    passwordPlain: 'Customer@123',
    role: 'customer',
    location: 'Hà Nội',
    segment: 'New',
    notes: 'Đã đăng ký nhận bản tin khuyến mãi khi thanh toán.'
  },
  {
    customerCode: 'KH-1006',
    firstName: 'Hoàng',
    lastName: 'Khánh Vy',
    fullName: 'Hoàng Khánh Vy',
    email: 'khanhvy.hoang@gmail.com',
    phone: '0909 552 411',
    passwordPlain: 'Customer@123',
    role: 'customer',
    location: 'TP. Hồ Chí Minh',
    segment: 'VIP',
    notes: 'Thành viên VIP lâu năm, đủ điều kiện ưu tiên đặt trước sản phẩm mới.'
  },
  {
    customerCode: 'KH-1007',
    firstName: 'Bùi',
    lastName: 'Tuấn Kiệt',
    fullName: 'Bùi Tuấn Kiệt',
    email: 'tuankiet.bui@gmail.com',
    phone: '0963 820 114',
    passwordPlain: 'Customer@123',
    role: 'customer',
    location: 'Hà Nội',
    segment: 'Returning',
    notes: 'Quan tâm các dòng laptop gaming và màn hình OLED.'
  }
];

const SEED_ORDERS = [
  {
    orderCode: '#CTT-260418',
    customerEmail: 'minhanh@gmail.com',
    customerName: 'Nguyễn Minh Anh',
    customerPhone: '0912 345 678',
    shippingAddress: 'Số 125 Đường Nguyễn Trãi, Phường Thanh Xuân, Thành phố Hà Nội',
    deliveryMethod: 'standard',
    deliveryLabel: 'Giao hàng tiêu chuẩn (Miễn phí)',
    shippingFee: 0,
    paymentType: 'card',
    paymentMethod: 'Thẻ Visa / Mastercard',
    paymentStatus: 'paid',
    orderStatus: 'in_transit',
    statusNote: 'Dự kiến giao ngày 15/12/2026 · Đang trung chuyển tại kho Hà Nội',
    trackingCode: 'VN-CTT894210',
    createdAt: '2026-12-12T09:30:00.000Z',
    items: [
      { productName: 'MacBook Air 13"', variantLabel: 'M5 · 16GB · 256GB', colorName: 'Xanh da trời', qty: 1 },
      { productName: 'iPhone 17 Pro', variantLabel: '256GB', colorName: 'Cam vũ trụ', qty: 1 }
    ],
    shipperComments: [
      {
        shipperName: 'Trần Quốc Huy',
        shipperCode: 'SHP-042',
        category: 'update',
        priority: 'normal',
        message: 'Đã nhận đủ 2 kiện hàng nguyên seal tại kho Thanh Xuân. Khách hẹn giao trong khung 14h–17h hôm nay, báo Admin nắm tiến độ.',
        createdAt: '2026-12-13T08:45:00.000Z',
        adminStatus: 'pending'
      }
    ]
  },
  {
    orderCode: '#CTT-260417',
    customerEmail: 'hoangnam.tran@gmail.com',
    customerName: 'Trần Hoàng Nam',
    customerPhone: '0987 654 321',
    shippingAddress: 'Số 45 Lê Lợi, Phường Sài Gòn, Thành phố Hồ Chí Minh',
    deliveryMethod: 'standard',
    deliveryLabel: 'Giao hàng tiêu chuẩn (Miễn phí)',
    shippingFee: 0,
    paymentType: 'bank',
    paymentMethod: 'Tài khoản ngân hàng',
    paymentStatus: 'paid',
    orderStatus: 'pending',
    statusNote: 'Đã xác nhận thanh toán · Sẵn sàng đóng gói',
    trackingCode: 'VN-CTT894211',
    createdAt: '2026-12-15T10:15:00.000Z',
    items: [
      { productName: 'Samsung Galaxy S26', variantLabel: '256GB', colorName: 'Tím cobalt', qty: 1 }
    ]
  },
  {
    orderCode: '#CTT-260415',
    customerEmail: 'thaolinh.le@gmail.com',
    customerName: 'Lê Thảo Linh',
    customerPhone: '0904 221 889',
    shippingAddress: 'Số 102 Bạch Đằng, Phường Hải Châu, Thành phố Đà Nẵng',
    deliveryMethod: 'standard',
    deliveryLabel: 'Giao hàng tiêu chuẩn (Miễn phí)',
    shippingFee: 0,
    paymentType: 'card',
    paymentMethod: 'Ví PayPal',
    paymentStatus: 'paid',
    orderStatus: 'delivered',
    statusNote: 'Đã giao thành công ngày 13/12/2026',
    trackingCode: 'VN-CTT894190',
    createdAt: '2026-12-11T11:20:00.000Z',
    items: [
      { productName: 'Dell XPS 13', variantLabel: 'Core 5 · 16GB · 512GB', colorName: 'Graphite', qty: 1 }
    ]
  },
  {
    orderCode: '#CTT-260412',
    customerEmail: 'quocbao.pham@gmail.com',
    customerName: 'Phạm Quốc Bảo',
    customerPhone: '0938 119 450',
    shippingAddress: 'Số 22 Cầu Giấy, Phường Cầu Giấy, Thành phố Hà Nội',
    deliveryMethod: 'express',
    deliveryLabel: 'Giao hàng hỏa tốc (50.000₫)',
    shippingFee: 50000,
    paymentType: 'cod',
    paymentMethod: 'Thanh toán khi nhận hàng (COD)',
    paymentStatus: 'pending',
    orderStatus: 'pending',
    statusNote: 'Đơn hàng mới đặt · Chờ Admin duyệt',
    trackingCode: 'VN-CTT894172',
    createdAt: '2026-12-13T16:40:00.000Z',
    items: [
      { productName: 'Xiaomi 17 Ultra', variantLabel: '512GB', colorName: 'Xanh lá', qty: 1 }
    ]
  },
  {
    orderCode: '#CTT-260409',
    customerEmail: 'ngocha.vu@gmail.com',
    customerName: 'Vũ Ngọc Hà',
    customerPhone: '0918 776 302',
    shippingAddress: 'Số 88 Võ Văn Ngân, Phường Thủ Đức, Thành phố Hồ Chí Minh',
    deliveryMethod: 'standard',
    deliveryLabel: 'Giao hàng tiêu chuẩn (Miễn phí)',
    shippingFee: 0,
    paymentType: 'card',
    paymentMethod: 'Thẻ Visa / Mastercard',
    paymentStatus: 'paid',
    orderStatus: 'delivered',
    statusNote: 'Đã giao thành công ngày 12/12/2026',
    trackingCode: 'VN-CTT894102',
    createdAt: '2026-12-10T09:10:00.000Z',
    items: [
      { productName: 'ASUS Zenbook 14 OLED', variantLabel: 'Ultra 5 · 16GB · 512GB', colorName: 'Ponder Blue', qty: 1 }
    ]
  },
  {
    orderCode: '#CTT-260398',
    customerEmail: 'khanhvy.hoang@gmail.com',
    customerName: 'Hoàng Khánh Vy',
    customerPhone: '0909 552 411',
    shippingAddress: 'Số 71 Đường 30/4, Phường Sài Gòn, Thành phố Hồ Chí Minh',
    deliveryMethod: 'standard',
    deliveryLabel: 'Giao hàng tiêu chuẩn (Miễn phí)',
    shippingFee: 0,
    paymentType: 'card',
    paymentMethod: 'Thẻ Visa / Mastercard',
    paymentStatus: 'paid',
    orderStatus: 'delivered',
    statusNote: 'Đã giao thành công ngày 10/12/2026',
    trackingCode: 'VN-CTT893900',
    createdAt: '2026-12-08T14:00:00.000Z',
    items: [
      { productName: 'MacBook Pro 16"', variantLabel: 'M4 Max · 32GB · 1TB', colorName: 'Đen không gian', qty: 1 }
    ]
  },
  {
    orderCode: '#CTT-260309',
    customerEmail: 'minhanh@gmail.com',
    customerName: 'Nguyễn Minh Anh',
    customerPhone: '0912 345 678',
    shippingAddress: 'Tầng 12, Tòa nhà Keangnam, Phường Yên Hòa, Thành phố Hà Nội',
    deliveryMethod: 'standard',
    deliveryLabel: 'Giao hàng tiêu chuẩn (Miễn phí)',
    shippingFee: 0,
    paymentType: 'bank',
    paymentMethod: 'Tài khoản ngân hàng',
    paymentStatus: 'paid',
    orderStatus: 'delivered',
    statusNote: 'Đã giao thành công ngày 28/11/2026 · Bảo hành chính hãng đến 28/11/2027',
    trackingCode: 'VN-CTT773105',
    createdAt: '2026-11-25T14:15:00.000Z',
    items: [
      { productName: 'ASUS Zenbook 14 OLED', variantLabel: 'Ultra 5 · 16GB · 512GB', colorName: 'Ponder Blue', qty: 1 }
    ],
    shipperComments: [
      {
        shipperName: 'Lê Minh Quân',
        shipperCode: 'SHP-019',
        category: 'completed',
        priority: 'normal',
        message: 'Đã giao trực tiếp cho khách tại sảnh tòa nhà Keangnam, khách kiểm tra ngoại quan hộp và ký xác nhận đầy đủ.',
        createdAt: '2026-11-28T15:20:00.000Z',
        adminStatus: 'acknowledged'
      }
    ]
  },
  {
    orderCode: '#CTT-260184',
    customerEmail: 'minhanh@gmail.com',
    customerName: 'Nguyễn Minh Anh',
    customerPhone: '0912 345 678',
    shippingAddress: 'Số 125 Đường Nguyễn Trãi, Phường Thanh Xuân, Thành phố Hà Nội',
    deliveryMethod: 'express',
    deliveryLabel: 'Giao hàng hỏa tốc (50.000₫)',
    shippingFee: 50000,
    paymentType: 'cod',
    paymentMethod: 'Thanh toán khi nhận hàng (COD)',
    paymentStatus: 'paid',
    orderStatus: 'delivered',
    statusNote: 'Đã giao thành công ngày 14/10/2026 · Bảo hành chính hãng đến 14/10/2027',
    trackingCode: 'VN-CTT612489',
    createdAt: '2026-10-11T10:05:00.000Z',
    items: [
      { productName: 'Samsung Galaxy S26', variantLabel: '256GB', colorName: 'Tím cobalt', qty: 1 }
    ]
  },
  {
    orderCode: '#CTT-260142',
    customerEmail: 'tuankiet.bui@gmail.com',
    customerName: 'Bùi Tuấn Kiệt',
    customerPhone: '0963 820 114',
    shippingAddress: 'Số 9 Vạn Hạnh, Phường Việt Hưng, Thành phố Hà Nội',
    deliveryMethod: 'express',
    deliveryLabel: 'Giao hàng hỏa tốc (50.000₫)',
    shippingFee: 50000,
    paymentType: 'cod',
    paymentMethod: 'Thanh toán khi nhận hàng (COD)',
    paymentStatus: 'refunded',
    orderStatus: 'cancelled',
    statusNote: 'Khách đổi sang phiên bản 2TB',
    trackingCode: 'VN-CTT610221',
    createdAt: '2026-11-05T11:30:00.000Z',
    items: [
      { productName: 'ASUS ROG Zephyrus G14', variantLabel: 'Ryzen AI 9 · 32GB · 1TB', colorName: 'Eclipse Gray', qty: 1 }
    ]
  }
];

module.exports = {
  SEED_PRODUCTS,
  SEED_USERS,
  SEED_ORDERS
};
