function cps(path) {
    return 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/' + path;
  }

var C = {
    black: ['Đen', '#1f1f22'], white: ['Trắng', '#f3f3f1'], silver: ['Bạc', '#e3e4e6'],
    spaceBlack: ['Đen không gian', '#2e2e30'], titanGrey: ['Xám titan', '#8a8d91'],
    cobalt: ['Tím cobalt', '#5b4e8c'], skyBlue: ['Xanh da trời', '#9dc3e6'],
    green: ['Xanh lá', '#4e6b53'], deepBlue: ['Xanh đậm', '#2f3b55'],
    orange: ['Cam vũ trụ', '#e36f2c'], iceBlue: ['Băng thanh', '#bfd6e3'], burgundy: ['Đỏ burgundy', '#6e1f2d']
  };

export var Smartphons = [
    // ================= ĐIỆN THOẠI – Apple =================
    {
      cat: 'phone', name: 'iPhone 17', brand: 'Apple', tag: 'Phổ biến',
      rating: 4.9, reviews: 67593, stock: 10, listPrice: 28999000, salePrice: 28490000, src: 'tgdd',
      sub: 'Chip A19 · Màn hình 6,3" ProMotion 120Hz',
      images: ['https://cdn2.cellphones.com.vn/insecure/rs:fill:300:300/q:100/plain/https://cellphones.com.vn/media/catalog/product/i/p/iphone_17_256gb-3_2.jpg'],
      colors: [['Tím oải hương', '#d8cce6'], ['Xanh lá xô thơm', '#b9c4a8'], ['Xanh sương mù', '#a9c1d9'], C.white, C.black],
      variants: ['256GB', '512GB'],
      storyTitle: 'Mượt mà hơn với ProMotion 120Hz.',
      desc: 'iPhone 17 mang màn hình ProMotion 120Hz lên phiên bản tiêu chuẩn, kết hợp chip A19 hiệu năng cao và hệ thống camera kép 48MP. Camera trước Center Stage tự động căn khung hình, thời lượng pin dùng thoải mái cả ngày.',
      keys: [['A19', 'Chip xử lý thế hệ mới'], ['48MP', 'Camera kép Fusion'], ['120Hz', 'Màn hình ProMotion']],
      specs: [['Màn hình', '6,3" OLED Super Retina XDR, 120Hz'], ['Chip', 'Apple A19'], ['RAM', '8GB'], ['Bộ nhớ trong', '256GB / 512GB'], ['Camera sau', '48MP chính + 48MP góc siêu rộng'], ['Camera trước', '18MP Center Stage'], ['Pin', 'Xem video đến 30 giờ, sạc nhanh 40W'], ['Hệ điều hành', 'iOS 26']]
    },
    {
      cat: 'phone', name: 'iPhone 17 Pro', brand: 'Apple', tag: 'Camera Pro',
      rating: 4.9, reviews: 38653, stock: 5, listPrice: 34999000, salePrice: 31990000, src: 'tgdd',
      sub: 'Chip A19 Pro · Khung nhôm nguyên khối · 6,3"',
      images: ['https://cdn2.cellphones.com.vn/insecure/rs:fill:0:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/i/p/iphone-17-pro-256-gb.png'],
      colors: [C.orange, C.deepBlue, C.silver],
      variants: ['256GB', '512GB', '1TB'],
      storyTitle: 'Thiết kế mới. Sức mạnh Pro.',
      desc: 'iPhone 17 Pro sở hữu khung nhôm nguyên khối rèn nhiệt cùng buồng hơi tản nhiệt, giúp chip A19 Pro duy trì hiệu năng đỉnh cao lâu hơn. Bộ ba camera 48MP hỗ trợ zoom quang học 8x, quay video chuyên nghiệp ngay trên điện thoại.',
      keys: [['A19 Pro', 'Tản nhiệt buồng hơi'], ['3 x 48MP', 'Zoom quang học 8x'], ['12GB', 'RAM cho Apple Intelligence']],
      specs: [['Màn hình', '6,3" OLED ProMotion 120Hz, Always-On'], ['Chip', 'Apple A19 Pro'], ['RAM', '12GB'], ['Bộ nhớ trong', '256GB / 512GB / 1TB'], ['Camera sau', '48MP chính + 48MP siêu rộng + 48MP tele'], ['Camera trước', '18MP Center Stage'], ['Pin', 'Xem video đến 31 giờ'], ['Hệ điều hành', 'iOS 26']]
    },
    {
      cat: 'phone', name: 'iPhone 17 Pro Max', brand: 'Apple', tag: 'Màn hình lớn',
      rating: 4.9, reviews: 416959, stock: 3, listPrice: 37999000, salePrice: 34990000, src: 'tgdd',
      sub: 'Chip A19 Pro · Màn hình 6,9" · Pin lớn nhất',
      images: [
        'https://cdn2.cellphones.com.vn/insecure/rs:fill:0:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/i/p/iphone-17-pro-max_3.jpg',
        cps('i/p/iphone-17-pro-max_3_4.jpg')
      ],
      colors: [C.orange, C.deepBlue, C.silver],
      variants: ['256GB', '512GB', '1TB', '2TB'],
      storyTitle: 'Màn hình lớn nhất. Pin bền nhất.',
      desc: 'iPhone 17 Pro Max có màn hình 6,9" rộng rãi, viên pin lớn nhất từ trước đến nay trên iPhone và tùy chọn bộ nhớ lên đến 2TB. Chip A19 Pro cùng hệ thống camera Pro 48MP đáp ứng mọi nhu cầu sáng tạo.',
      keys: [['6,9"', 'Màn hình ProMotion'], ['2TB', 'Bộ nhớ tối đa'], ['37 giờ', 'Xem video liên tục']],
      specs: [['Màn hình', '6,9" OLED ProMotion 120Hz, Always-On'], ['Chip', 'Apple A19 Pro'], ['RAM', '12GB'], ['Bộ nhớ trong', '256GB / 512GB / 1TB / 2TB'], ['Camera sau', '48MP chính + 48MP siêu rộng + 48MP tele'], ['Camera trước', '18MP Center Stage'], ['Pin', 'Xem video đến 37 giờ'], ['Hệ điều hành', 'iOS 26']]
    },
    {
      cat: 'phone', name: 'iPhone Air', brand: 'Apple', tag: 'Siêu mỏng',
      rating: 4.9, reviews: 13891, stock: 8, listPrice: 34999000, salePrice: 22990000, src: 'tgdd',
      sub: 'Mỏng 5,6mm · Chip A19 Pro · 6,5"',
      images: ['https://cdn2.cellphones.com.vn/insecure/rs:fill:0:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/i/p/iphone_air-3_2.jpg'],
      colors: [['Trắng mây', '#f1f1ee'], ['Vàng nhạt', '#eadfc8'], ['Xanh da trời nhạt', '#c9d8e6'], C.spaceBlack],
      variants: ['256GB', '512GB', '1TB'],
      storyTitle: 'iPhone mỏng nhất từ trước đến nay.',
      desc: 'iPhone Air chỉ dày 5,6mm với khung titan bền bỉ, mặt trước Ceramic Shield 2. Dù siêu mỏng, máy vẫn mạnh mẽ với chip A19 Pro và camera Fusion 48MP.',
      keys: [['5,6mm', 'Độ mỏng ấn tượng'], ['A19 Pro', 'Hiệu năng hàng đầu'], ['48MP', 'Camera Fusion']],
      specs: [['Màn hình', '6,5" OLED ProMotion 120Hz'], ['Chip', 'Apple A19 Pro'], ['RAM', '12GB'], ['Bộ nhớ trong', '256GB / 512GB / 1TB'], ['Camera sau', '48MP Fusion'], ['Camera trước', '18MP Center Stage'], ['Pin', 'Xem video đến 27 giờ'], ['Hệ điều hành', 'iOS 26']]
    },
    {
      cat: 'phone', name: 'iPhone 18 Pro', brand: 'Apple', tag: 'Mới',
      rating: 4.9, reviews: 7341, stock: 5, listPrice: 38999000, salePrice: 38990000, src: 'tgdd',
      sub: 'Chip A20 Pro 2nm · 6,3" · Dynamic Island thu gọn',
      images: ['https://cdn2.cellphones.com.vn/insecure/rs:fill:300:300/q:100/plain/https://cellphones.com.vn/media/catalog/product/i/p/iphone-18-pro-01.jpg'],
      colors: [C.iceBlue, C.burgundy, C.silver],
      variants: ['256GB', '512GB', '1TB', '2TB'],
      storyTitle: 'Chip 2nm đầu tiên trên iPhone.',
      desc: 'iPhone 18 Pro trang bị chip A20 Pro tiến trình 2nm tiết kiệm điện, Dynamic Island thu gọn và hệ thống tản nhiệt cải tiến. Phiên bản màu Băng thanh mới mang đến vẻ ngoài thanh lịch.',
      keys: [['A20 Pro', 'Tiến trình 2nm'], ['3 x 48MP', 'Camera Pro'], ['120Hz', 'ProMotion']],
      specs: [['Màn hình', '6,3" OLED ProMotion 120Hz'], ['Chip', 'Apple A20 Pro (2nm)'], ['RAM', '12GB'], ['Bộ nhớ trong', '256GB / 512GB / 1TB / 2TB'], ['Camera sau', '48MP chính + 48MP siêu rộng + 48MP tele'], ['Camera trước', '18MP Center Stage'], ['Pin', 'Dùng cả ngày, sạc nhanh MagSafe'], ['Hệ điều hành', 'iOS 27']]
    },
    {
      cat: 'phone', name: 'iPhone 18 Pro Max', brand: 'Apple', tag: 'Mới',
      rating: 5, reviews: 90635, stock: 2, listPrice: 41999000, salePrice: 41990000, src: 'tgdd',
      sub: 'Chip A20 Pro 2nm · Màn hình 6,9"',
      images: ['https://cdn2.cellphones.com.vn/insecure/rs:fill:0:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/i/p/iphone-18-pro-max-01.jpg'],
      colors: [C.iceBlue, C.burgundy, C.silver],
      variants: ['256GB', '512GB', '1TB', '2TB'],
      storyTitle: 'Lớn hơn. Mạnh hơn. Bền hơn.',
      desc: 'iPhone 18 Pro Max kết hợp màn hình 6,9" ProMotion, chip A20 Pro 2nm và viên pin dung lượng lớn. Hệ thống camera 48MP được tinh chỉnh cho khả năng tùy biến chuyên sâu.',
      keys: [['6,9"', 'Màn hình ProMotion'], ['A20 Pro', 'Tiến trình 2nm'], ['2TB', 'Bộ nhớ tối đa']],
      specs: [['Màn hình', '6,9" OLED ProMotion 120Hz'], ['Chip', 'Apple A20 Pro (2nm)'], ['RAM', '12GB'], ['Bộ nhớ trong', '256GB / 512GB / 1TB / 2TB'], ['Camera sau', '48MP chính + 48MP siêu rộng + 48MP tele'], ['Camera trước', '18MP Center Stage'], ['Pin', 'Thời lượng pin dài nhất dòng iPhone'], ['Hệ điều hành', 'iOS 27']]
    },
    {
      cat: 'phone', name: 'iPhone Duo', brand: 'Apple', tag: 'Màn hình gập',
      rating: null, reviews: 0, stock: 1, listPrice: 64999000, salePrice: 64990000, src: 'tgdd',
      sub: 'iPhone màn hình gập đầu tiên · Khung titan',
      images: ['https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/i/p/iphone-duo-01.jpg'],
      colors: [['Trắng sao', '#f4f3ef'], C.spaceBlack],
      variants: ['256GB', '512GB', '1TB', '2TB'],
      storyTitle: 'Mở ra một màn hình lớn hơn.',
      desc: 'iPhone Duo là chiếc iPhone gập dạng sách đầu tiên với màn hình trong 7,6" và màn hình ngoài 5,4". Khung titan cấp 5 bền bỉ, chip A20 Pro mạnh mẽ cho trải nghiệm đa nhiệm như máy tính bảng.',
      keys: [['7,6"', 'Màn hình trong'], ['5,4"', 'Màn hình ngoài'], ['A20 Pro', 'Chip 2nm']],
      specs: [['Màn hình', 'Trong 7,6" OLED gập · Ngoài 5,4" OLED'], ['Chip', 'Apple A20 Pro'], ['RAM', '12GB'], ['Bộ nhớ trong', '256GB / 512GB / 1TB / 2TB'], ['Camera sau', '2 camera 48MP'], ['Camera trước', '18MP'], ['Chất liệu', 'Khung titan cấp 5'], ['Hệ điều hành', 'iOS 27']]
    },

    // ================= ĐIỆN THOẠI – Samsung =================
    {
      cat: 'phone', name: 'Samsung Galaxy S26', brand: 'Samsung', tag: 'Galaxy AI',
      rating: 4.9, reviews: 4556, stock: 15, listPrice: 29990000, salePrice: 20500000, src: 'tgdd',
      sub: '12GB RAM · Exynos 2600 · Galaxy AI',
      images: ['https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/s/a/samsung-galaxy-s26-1.jpg'],
      colors: [C.cobalt, C.black, C.white, C.skyBlue],
      variants: ['256GB', '512GB'],
      storyTitle: 'Nhỏ gọn, thông minh với Galaxy AI.',
      desc: 'Galaxy S26 thiết kế mỏng nhẹ, chip Exynos 2600 tiến trình 2nm cùng bộ tính năng Galaxy AI thế hệ mới như Circle to Search, Photo Assist và Gemini Live.',
      keys: [['2nm', 'Exynos 2600'], ['50MP', 'Camera chính'], ['Galaxy AI', 'Trợ lý thông minh']],
      specs: [['Màn hình', '6,3" Dynamic AMOLED 2X, 120Hz'], ['Chip', 'Exynos 2600 (2nm)'], ['RAM', '12GB'], ['Bộ nhớ trong', '256GB / 512GB'], ['Camera sau', '50MP chính + 12MP siêu rộng + 10MP tele 3x'], ['Camera trước', '12MP'], ['Pin', '4.300 mAh, sạc nhanh 25W'], ['Hệ điều hành', 'Android 16, One UI 8.5']]
    },
    {
      cat: 'phone', name: 'Samsung Galaxy S26+', brand: 'Samsung', tag: 'Galaxy AI',
      rating: 5, reviews: 5140, stock: 10, listPrice: 33990000, salePrice: 24200000, src: 'tgdd',
      sub: '12GB RAM · Màn hình 6,7" · Galaxy AI',
      images: [
        'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/s/a/samsung-galaxy-s26-plus.jpg',
        cps('s/a/samsung-galaxy-s26-plus-10.jpg')
      ],
      colors: [C.cobalt, C.black, C.white, C.skyBlue],
      variants: ['256GB', '512GB'],
      storyTitle: 'Màn hình lớn, pin bền bỉ.',
      desc: 'Galaxy S26+ có màn hình 6,7" sắc nét, pin lớn hơn và sạc nhanh 45W. Chip Exynos 2600 kết hợp Galaxy AI giúp mọi tác vụ hằng ngày mượt mà và thông minh hơn.',
      keys: [['6,7"', 'Dynamic AMOLED 2X'], ['45W', 'Sạc siêu nhanh'], ['12GB', 'RAM']],
      specs: [['Màn hình', '6,7" Dynamic AMOLED 2X, 120Hz'], ['Chip', 'Exynos 2600 (2nm)'], ['RAM', '12GB'], ['Bộ nhớ trong', '256GB / 512GB'], ['Camera sau', '50MP chính + 12MP siêu rộng + 10MP tele 3x'], ['Camera trước', '12MP'], ['Pin', '4.900 mAh, sạc nhanh 45W'], ['Hệ điều hành', 'Android 16, One UI 8.5']]
    },
    {
      cat: 'phone', name: 'Samsung Galaxy S26 Ultra', brand: 'Samsung', tag: 'Camera Pro',
      rating: 4.9, reviews: 27397, stock: 8, listPrice: 40990000, salePrice: 30600000, src: 'tgdd',
      sub: 'Snapdragon 8 Elite Gen 5 for Galaxy · Bút S Pen',
      images: ['https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/s/a/samsung-galaxy-s26-ultra-1.jpg'],
      colors: [C.cobalt, C.black, C.white, C.skyBlue],
      variants: ['256GB', '512GB', '1TB'],
      storyTitle: 'Đỉnh cao nhiếp ảnh và năng suất.',
      desc: 'Galaxy S26 Ultra sở hữu camera 200MP, zoom quang học 5x, màn hình 6,9" với tính năng Privacy Display chống nhìn trộm và bút S Pen tích hợp. Snapdragon 8 Elite Gen 5 for Galaxy mang lại hiệu năng hàng đầu.',
      keys: [['200MP', 'Camera chính'], ['5x', 'Zoom quang học'], ['S Pen', 'Bút tích hợp']],
      specs: [['Màn hình', '6,9" Dynamic AMOLED 2X, 120Hz, Privacy Display'], ['Chip', 'Snapdragon 8 Elite Gen 5 for Galaxy'], ['RAM', '12GB'], ['Bộ nhớ trong', '256GB / 512GB / 1TB'], ['Camera sau', '200MP + 50MP siêu rộng + 50MP tele 5x + 10MP tele 3x'], ['Camera trước', '12MP'], ['Pin', '5.000 mAh, sạc nhanh 60W'], ['Hệ điều hành', 'Android 16, One UI 8.5']]
    },

    // ================= ĐIỆN THOẠI – Xiaomi =================
    {
      cat: 'phone', name: 'Xiaomi 17', brand: 'Xiaomi', tag: 'Leica',
      rating: 4.9, reviews: 5320, stock: 12, listPrice: 26990000, salePrice: 18950000, src: 'tgdd',
      sub: '12GB RAM · Snapdragon 8 Elite Gen 5 · Leica',
      images: [
        'https://cdn2.cellphones.com.vn/insecure/rs:fill:0:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/d/i/dien-thoai-xiaomi-17-5g.jpg',
        'https://cdn2.cellphones.com.vn/358x/media/catalog/product/x/i/xiaomi-17_2.jpg'
      ],
      colors: [C.green, C.black, C.white],
      variants: ['256GB', '512GB'],
      storyTitle: 'Flagship nhỏ gọn, pin khổng lồ.',
      desc: 'Xiaomi 17 gói gọn màn hình 6,3" viền siêu mỏng, chip Snapdragon 8 Elite Gen 5 và viên pin 6.330 mAh trong thân máy nhỏ gọn. Hệ thống camera Leica Summilux cho ảnh chân dung và chụp đêm ấn tượng.',
      keys: [['6.330 mAh', 'Pin silicon-carbon'], ['100W', 'Sạc nhanh có dây'], ['Leica', 'Camera 50MP']],
      specs: [['Màn hình', '6,3" LTPO AMOLED, 120Hz'], ['Chip', 'Snapdragon 8 Elite Gen 5'], ['RAM', '12GB'], ['Bộ nhớ trong', '256GB / 512GB'], ['Camera sau', '50MP Leica chính + 50MP siêu rộng + 50MP tele'], ['Camera trước', '50MP'], ['Pin', '6.330 mAh, sạc 100W, sạc không dây 50W'], ['Hệ điều hành', 'Android 16, HyperOS 3']]
    },
    {
      cat: 'phone', name: 'Xiaomi 17 Ultra', brand: 'Xiaomi', tag: 'Camera Leica',
      rating: 4.9, reviews: 1567, stock: 6, listPrice: 39990000, salePrice: 29890000, src: 'tgdd',
      sub: '16GB RAM · Cảm biến 1 inch · Leica',
      images: ['https://cdn2.cellphones.com.vn/insecure/rs:fill:0:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/d/i/dien-thoai-xiaomi-17-ultra-den.jpg'],
      colors: [C.green, C.black, C.white],
      variants: ['512GB', '1TB'],
      storyTitle: 'Máy ảnh chuyên nghiệp trong túi bạn.',
      desc: 'Xiaomi 17 Ultra tập trung tối đa vào nhiếp ảnh với cảm biến chính 1 inch, camera tele 200MP và ống kính Leica. Thiết kế khung phẳng, cụm camera tròn đặc trưng mang đậm dấu ấn máy ảnh cổ điển.',
      keys: [['1 inch', 'Cảm biến chính'], ['200MP', 'Camera tele'], ['16GB', 'RAM']],
      specs: [['Màn hình', '6,9" LTPO AMOLED, 120Hz'], ['Chip', 'Snapdragon 8 Elite Gen 5'], ['RAM', '16GB'], ['Bộ nhớ trong', '512GB / 1TB'], ['Camera sau', '50MP 1 inch + 200MP tele + 50MP siêu rộng'], ['Camera trước', '50MP'], ['Pin', 'Khoảng 6.000 mAh, sạc nhanh 90W'], ['Hệ điều hành', 'Android 16, HyperOS 3']]
    },

    // ================= ĐIỆN THOẠI – OPPO =================
    {
      cat: 'phone', name: 'OPPO Find X9', brand: 'OPPO', tag: 'Hasselblad',
      rating: null, reviews: 0, stock: 10, listPrice: 22990000, salePrice: null, src: 'tgdd',
      sub: '12GB RAM · Dimensity 9500 · Pin 7.025 mAh',
      images: [
        'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/x/9/x9-1_1.jpg',
        'https://cdn2.cellphones.com.vn/insecure/rs:fill:0:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/s/l/slider-oppo-find-x9-12gb-256gb_6.jpg'
      ],
      colors: [C.titanGrey, ['Đỏ nhung', '#9e2a2b'], C.black],
      variants: ['256GB', '512GB'],
      storyTitle: 'Camera Hasselblad, pin dùng 2 ngày.',
      desc: 'OPPO Find X9 có màn hình 6,59" 1.5K, chip MediaTek Dimensity 9500 và viên pin 7.025 mAh. Bộ ba camera 50MP được tinh chỉnh màu sắc bởi Hasselblad cho ảnh chân thực, sống động.',
      keys: [['7.025 mAh', 'Pin dung lượng lớn'], ['Hasselblad', '3 camera 50MP'], ['80W', 'Sạc SuperVOOC']],
      specs: [['Màn hình', '6,59" AMOLED 1.5K, 120Hz'], ['Chip', 'MediaTek Dimensity 9500'], ['RAM', '12GB'], ['Bộ nhớ trong', '256GB / 512GB'], ['Camera sau', '50MP chính + 50MP siêu rộng + 50MP tele'], ['Camera trước', '32MP'], ['Pin', '7.025 mAh, sạc 80W, không dây 50W'], ['Hệ điều hành', 'Android 16, ColorOS 16']]
    },
    {
      cat: 'phone', name: 'OPPO Find X9 Pro', brand: 'OPPO', tag: 'Tele 200MP',
      rating: null, reviews: 0, stock: 5, listPrice: 32990000, salePrice: null, src: 'tgdd',
      sub: '16GB RAM · Tele 200MP · Hasselblad',
      images: [
        'https://cdn2.cellphones.com.vn/insecure/rs:fill:0:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/o/p/oppo_find_x9_pro_16gb_512gb-1.jpg',
        'https://cdn2.cellphones.com.vn/insecure/rs:fill:0:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/s/l/slider-oppo-find-x9-pro_2.jpg'
      ],
      colors: [['Trắng lụa', '#edebe6'], C.titanGrey],
      variants: ['512GB'],
      storyTitle: 'Zoom xa hơn với tele 200MP.',
      desc: 'OPPO Find X9 Pro trang bị ống kính tele tiềm vọng 200MP Hasselblad, zoom quang học 10x cho ảnh chi tiết ở khoảng cách xa. Pin dung lượng lớn và sạc nhanh giúp bạn yên tâm cả ngày dài.',
      keys: [['200MP', 'Tele tiềm vọng'], ['10x', 'Zoom quang học'], ['16GB', 'RAM']],
      specs: [['Màn hình', '6,78" AMOLED 1.5K, 120Hz'], ['Chip', 'MediaTek Dimensity 9500'], ['RAM', '16GB'], ['Bộ nhớ trong', '512GB'], ['Camera sau', '50MP chính + 50MP siêu rộng + 200MP tele'], ['Camera trước', '50MP'], ['Pin', '7.500 mAh, sạc 80W, không dây 50W'], ['Hệ điều hành', 'Android 16, ColorOS 16']]
    },
    {
      cat: 'phone', name: 'OPPO Find X9s', brand: 'OPPO', tag: 'Hasselblad',
      rating: 5, reviews: 9942, stock: 8, listPrice: 24990000, salePrice: 24990000, src: 'tgdd',
      sub: '12GB RAM · Thiết kế nhỏ gọn · Hasselblad',
      images: [
        'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/o/p/oppo-find-x9s-25.jpg',
        'https://cdn2.cellphones.com.vn/insecure/rs:fill:0:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/s/l/slider-oppo-find-x9s-12gb-256gb.jpg'
      ],
      colors: [['Cam nhạt', '#f2c3a0'], C.white, C.black],
      variants: ['256GB', '512GB'],
      storyTitle: 'Nhỏ gọn nhưng không thỏa hiệp.',
      desc: 'OPPO Find X9s mang trải nghiệm flagship vào thân máy gọn nhẹ, dễ dùng một tay. Camera Hasselblad, hiệu năng mạnh mẽ và màu Cam nhạt trẻ trung là điểm nhấn nổi bật.',
      keys: [['Hasselblad', 'Màu ảnh chân thực'], ['120Hz', 'Màn hình AMOLED'], ['12GB', 'RAM']],
      specs: [['Màn hình', '6,3" AMOLED, 120Hz'], ['Chip', 'MediaTek Dimensity 9500'], ['RAM', '12GB'], ['Bộ nhớ trong', '256GB / 512GB'], ['Camera sau', '50MP chính + 50MP siêu rộng + 50MP tele'], ['Camera trước', '32MP'], ['Pin', 'Pin silicon-carbon, sạc 80W'], ['Hệ điều hành', 'Android 16, ColorOS 16']]
    },
    {
      cat: 'phone', name: 'OPPO Find X9 Ultra', brand: 'OPPO', tag: 'Siêu phẩm camera',
      rating: 5, reviews: 387, stock: 3, listPrice: 49990000, salePrice: 49990000, src: 'tgdd',
      sub: '12GB RAM · Snapdragon 8 Elite Gen 5 · Hasselblad',
      images: [
        'https://cdn2.cellphones.com.vn/insecure/rs:fill:0:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/d/i/dien-thoai-oppo-find-x9-ultra-cam-8.jpg',
        'https://cdn2.cellphones.com.vn/insecure/rs:fill:0:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/s/l/slider-oppo-find-x9-ultra.jpg'
      ],
      colors: [['Nâu nhạt', '#a88b6e'], C.black],
      variants: ['512GB'],
      storyTitle: 'Siêu phẩm nhiếp ảnh của OPPO.',
      desc: 'OPPO Find X9 Ultra là mẫu flagship cao cấp nhất với cảm biến chính cỡ lớn, hai camera tele và chip Snapdragon 8 Elite Gen 5. Mặt lưng giả da màu Nâu nhạt mang phong cách máy ảnh cổ điển.',
      keys: [['Hasselblad', 'Hệ thống 4 camera'], ['Snapdragon', '8 Elite Gen 5'], ['IP69', 'Kháng nước bụi']],
      specs: [['Màn hình', '6,82" AMOLED 2K, 120Hz'], ['Chip', 'Snapdragon 8 Elite Gen 5'], ['RAM', '12GB'], ['Bộ nhớ trong', '512GB'], ['Camera sau', '50MP 1 inch + 2 camera tele + 50MP siêu rộng'], ['Camera trước', '32MP'], ['Pin', 'Pin silicon-carbon, sạc 100W'], ['Hệ điều hành', 'Android 16, ColorOS 16']]
    },

    // ================= ĐIỆN THOẠI – vivo =================
    {
      cat: 'phone', name: 'vivo X300', brand: 'vivo', tag: 'ZEISS',
      rating: 4.9, reviews: 2141, stock: 10, listPrice: 23990000, salePrice: 23990000, src: 'tgdd',
      sub: '12GB RAM · Camera ZEISS 200MP · 6,31"',
      images: ['https://cdn2.cellphones.com.vn/x/media/catalog/product/d/i/dien-thoai-vivo-x300-12gb-256gb-cu-dep.jpg'],
      colors: [['Hồng phấn', '#f1cfd3'], ['Xanh lam', '#9fb7c9'], C.black],
      variants: ['256GB', '512GB'],
      storyTitle: 'Nhỏ gọn, chụp ảnh như máy ảnh.',
      desc: 'vivo X300 nặng khoảng 190g, dày chưa đến 8mm nhưng có camera chính ZEISS 200MP, màn hình 6,31" độ sáng đến 4.500 nit và viên pin 6.040 mAh. Chip Dimensity 9500 kết hợp chip hình ảnh V3+ cho video 4K sắc nét.',
      keys: [['200MP', 'Camera ZEISS'], ['6.040 mAh', 'Pin silicon-carbon'], ['4.500 nit', 'Độ sáng tối đa']],
      specs: [['Màn hình', '6,31" AMOLED 1.5K, 120Hz'], ['Chip', 'MediaTek Dimensity 9500 + V3+'], ['RAM', '12GB'], ['Bộ nhớ trong', '256GB / 512GB'], ['Camera sau', '200MP chính + 50MP siêu rộng + 50MP tele'], ['Camera trước', '50MP'], ['Pin', '6.040 mAh, sạc nhanh 90W'], ['Hệ điều hành', 'Android 16, OriginOS 6']]
    },
    {
      cat: 'phone', name: 'vivo X300 Pro', brand: 'vivo', tag: 'ZEISS',
      rating: 4.9, reviews: 1457, stock: 5, listPrice: 34990000, salePrice: 29290000, src: 'tgdd',
      sub: '16GB RAM · Tele ZEISS 200MP · 6,78"',
      images: ['https://cdn2.cellphones.com.vn/x/media/catalog/product/v/i/vivo-x300-pro-16gb-512gb-cu-dep.jpg'],
      colors: [['Nâu sa mạc', '#b08d6a'], C.black],
      variants: ['512GB'],
      storyTitle: 'Bậc thầy chụp xa.',
      desc: 'vivo X300 Pro sở hữu camera tele tiềm vọng ZEISS 200MP, hỗ trợ bộ phụ kiện Photographer Kit. Màn hình 6,78" sáng rực rỡ và chip Dimensity 9500 đáp ứng mọi nhu cầu.',
      keys: [['200MP', 'Tele tiềm vọng'], ['ZEISS T*', 'Lớp phủ chống lóa'], ['16GB', 'RAM']],
      specs: [['Màn hình', '6,78" AMOLED 1.5K, 120Hz'], ['Chip', 'MediaTek Dimensity 9500 + V3+'], ['RAM', '16GB'], ['Bộ nhớ trong', '512GB'], ['Camera sau', '50MP chính + 50MP siêu rộng + 200MP tele'], ['Camera trước', '50MP'], ['Pin', '6.510 mAh, sạc nhanh 90W'], ['Hệ điều hành', 'Android 16, OriginOS 6']]
    },
    {
      cat: 'phone', name: 'vivo X300 Ultra', brand: 'vivo', tag: 'ZEISS',
      rating: 5, reviews: 403, stock: 3, listPrice: 49990000, salePrice: 36990000, src: 'tgdd',
      sub: '16GB RAM · Snapdragon 8 Elite Gen 5 · ZEISS',
      images: ['https://cdn2.cellphones.com.vn/x/media/catalog/product/d/i/dien-thoai-vivo-x300-ultra-16gb-512gb-cu-dep-2.jpg'],
      colors: [C.green, C.black],
      variants: ['512GB'],
      storyTitle: 'Đỉnh cao camera của vivo.',
      desc: 'vivo X300 Ultra là mẫu cao cấp nhất dòng X300 với hệ thống camera ZEISS hoàn thiện, chip Snapdragon 8 Elite Gen 5 và khả năng quay video chuyên nghiệp.',
      keys: [['ZEISS', 'Hệ thống camera'], ['Snapdragon', '8 Elite Gen 5'], ['16GB', 'RAM']],
      specs: [['Màn hình', '6,82" AMOLED 2K, 120Hz'], ['Chip', 'Snapdragon 8 Elite Gen 5'], ['RAM', '16GB'], ['Bộ nhớ trong', '512GB'], ['Camera sau', '200MP chính + 200MP tele + 50MP siêu rộng'], ['Camera trước', '50MP'], ['Pin', 'Pin silicon-carbon, sạc nhanh 90W'], ['Hệ điều hành', 'Android 16, OriginOS 6']]
    }, 
]
