var C = {
    black: ['Đen', '#1f1f22'], white: ['Trắng', '#f3f3f1'], silver: ['Bạc', '#e3e4e6'],
    spaceBlack: ['Đen không gian', '#2e2e30'], titanGrey: ['Xám titan', '#8a8d91'],
    cobalt: ['Tím cobalt', '#5b4e8c'], skyBlue: ['Xanh da trời', '#9dc3e6'],
    green: ['Xanh lá', '#4e6b53'], deepBlue: ['Xanh đậm', '#2f3b55'],
    orange: ['Cam vũ trụ', '#e36f2c'], iceBlue: ['Băng thanh', '#bfd6e3'], burgundy: ['Đỏ burgundy', '#6e1f2d']
  };

export var Laptops = [
    // ================= LAPTOP – Apple =================
    {
      cat: 'laptop', name: 'MacBook Air 13"', brand: 'Apple', tag: 'Bestseller',
      rating: 4.9, reviews: 128, stock: 10, listPrice: 35990000, salePrice: 33690000, src: 'tgdd',
      sub: 'Apple M5 10 CPU / 8 GPU · 16GB · 512GB SSD',
      images: ['https://ttcenter.com.vn/uploads/product/qpyjh8ry-2549-macbook-air-m5-13-inch-2026-10cpu-8gpu-16gb-512gb-new.jpg'],
      colors: [['Xanh da trời', '#c9dde8'], C.silver, ['Vàng ánh sao', '#e6dfd3'], ['Đêm xanh thẳm', '#29374a']],
      variants: ['M5 · 16GB · 512GB'],
      storyTitle: 'Siêu mỏng nhẹ. Siêu mạnh với M5.',
      desc: 'MacBook Air 13 inch với chip M5 mang lại hiệu năng mạnh mẽ cho học tập, làm việc và sáng tạo trong thân máy chỉ 1,24kg. Màn hình Liquid Retina sắc nét, thời lượng pin đến 18 giờ và vận hành hoàn toàn không quạt.',
      keys: [['10 nhân', 'CPU Apple M5'], ['18 giờ', 'Thời lượng pin'], ['1,24kg', 'Trọng lượng']],
      specs: [['Màn hình', '13,6" Liquid Retina (2560 x 1664)'], ['CPU', 'Apple M5 10 nhân'], ['GPU', '8 nhân'], ['RAM', '16GB bộ nhớ hợp nhất'], ['Ổ cứng', '512GB SSD'], ['Cổng kết nối', '2 x Thunderbolt 4, MagSafe 3, jack 3.5mm'], ['Pin', 'Đến 18 giờ, sạc 30W'], ['Trọng lượng', '1,24 kg'], ['Hệ điều hành', 'macOS']]
    },
    {
      cat: 'laptop', name: 'MacBook Pro 14"', brand: 'Apple', tag: 'Pro',
      rating: 4.9, reviews: 86, stock: 5, listPrice: 49990000, salePrice: null, src: 'tgdd',
      sub: 'Apple M4 Pro 12 CPU / 16 GPU · 24GB · 512GB SSD',
      images: ['https://ttcenter.com.vn/uploads/product/5kqgin1j-1887-macbook-pro-14inch-m2-pro-16gb-1tb-like-new.jpg'],
      colors: [C.spaceBlack, C.silver],
      variants: ['M4 Pro · 24GB · 512GB'],
      storyTitle: 'Sức mạnh chuyên nghiệp, gọn trong 14 inch.',
      desc: 'MacBook Pro 14 inch chip M4 Pro dành cho lập trình viên, nhà sáng tạo nội dung và người làm đồ họa. Màn hình Liquid Retina XDR 120Hz, cổng Thunderbolt 5 và thời lượng pin cả ngày làm việc.',
      keys: [['M4 Pro', '12 CPU / 16 GPU'], ['XDR', 'Màn hình 120Hz'], ['22 giờ', 'Thời lượng pin']],
      specs: [['Màn hình', '14,2" Liquid Retina XDR, 120Hz'], ['CPU', 'Apple M4 Pro 12 nhân'], ['GPU', '16 nhân'], ['RAM', '24GB bộ nhớ hợp nhất'], ['Ổ cứng', '512GB SSD'], ['Cổng kết nối', '3 x Thunderbolt 5, HDMI, khe SDXC, MagSafe 3'], ['Pin', 'Đến 22 giờ'], ['Trọng lượng', '1,6 kg'], ['Hệ điều hành', 'macOS']]
    },
    {
      cat: 'laptop', name: 'MacBook Pro 16"', brand: 'Apple', tag: 'Max',
      rating: 5, reviews: 42, stock: 3, listPrice: 89990000, salePrice: null, src: 'tgdd',
      sub: 'Apple M4 Max 14 CPU / 32 GPU · 36GB · 1TB SSD',
      images: ['https://ttcenter.com.vn/uploads/product/16lhm5au-505-macbook-pro-16inch-m2-pro-16gb-512gb.jpg'],
      colors: [C.spaceBlack, C.silver],
      variants: ['M4 Max · 36GB · 1TB'],
      storyTitle: 'Hiệu năng đỉnh cao cho dân chuyên nghiệp.',
      desc: 'MacBook Pro 16 inch chip M4 Max xử lý mượt mà dựng phim 8K, render 3D và huấn luyện mô hình AI. Màn hình 16,2" Liquid Retina XDR rộng rãi cùng hệ thống 6 loa chất lượng cao.',
      keys: [['M4 Max', '14 CPU / 32 GPU'], ['36GB', 'Bộ nhớ hợp nhất'], ['16,2"', 'Liquid Retina XDR']],
      specs: [['Màn hình', '16,2" Liquid Retina XDR, 120Hz'], ['CPU', 'Apple M4 Max 14 nhân'], ['GPU', '32 nhân'], ['RAM', '36GB bộ nhớ hợp nhất'], ['Ổ cứng', '1TB SSD'], ['Cổng kết nối', '3 x Thunderbolt 5, HDMI, khe SDXC, MagSafe 3'], ['Pin', 'Đến 21 giờ'], ['Trọng lượng', '2,14 kg'], ['Hệ điều hành', 'macOS']]
    },

    // ================= LAPTOP – Dell =================
    {
      cat: 'laptop', name: 'Dell XPS 13', brand: 'Dell', tag: 'Cao cấp',
      rating: 4.8, reviews: 86, stock: 8, listPrice: 46290000, salePrice: null, src: 'tgdd',
      sub: 'Intel Core 5 320 · 16GB · 512GB SSD · 2.5K cảm ứng',
      images: ['https://ttcenter.com.vn/uploads/product/g6fcd9op-3421-dell-xps-13-dx13260-2026-core-5-320-8gb-512gb-13-4-2-5k-touch-new.jpg'],
      colors: [['Graphite', '#3a3b3f'], C.silver],
      variants: ['Core 5 · 16GB · 512GB'],
      storyTitle: 'Biểu tượng laptop doanh nhân.',
      desc: 'Dell XPS 13 phiên bản 2026 có thiết kế nhôm nguyên khối tinh tế, bàn phím tràn viền và màn hình 13,4" 2.5K cảm ứng. Máy mỏng nhẹ, phù hợp cho người thường xuyên di chuyển.',
      keys: [['2.5K', 'Màn hình cảm ứng'], ['13,4"', 'Thiết kế nhỏ gọn'], ['Wi-Fi 7', 'Kết nối nhanh']],
      specs: [['Màn hình', '13,4" 2.5K cảm ứng'], ['CPU', 'Intel Core 5 320'], ['GPU', 'Intel Graphics'], ['RAM', '16GB LPDDR5X'], ['Ổ cứng', '512GB SSD NVMe'], ['Cổng kết nối', '2 x Thunderbolt 4 (USB-C)'], ['Không dây', 'Wi-Fi 7, Bluetooth 5.4'], ['Hệ điều hành', 'Windows 11 Home']]
    },
    {
      cat: 'laptop', name: 'Dell XPS 15', brand: 'Dell', tag: 'Đồ họa',
      rating: 4.8, reviews: 54, stock: 4, listPrice: 55990000, salePrice: 51990000, src: 'ref',
      sub: 'Intel Core i7-13700H · 16GB · 512GB SSD · RTX 4050',
      images: ['https://ttcenter.com.vn/uploads/product/brwxajm6-809-dell-xps-15-9530-core-i7-13700h-ram-16gb-ssd-512gb-intel-arc-a370m-4gb-15-6-fhd-new.jpeg'],
      colors: [['Platinum Silver', '#d9dadc']],
      variants: ['i7 · 16GB · 512GB'],
      storyTitle: 'Màn hình lớn cho người sáng tạo.',
      desc: 'Dell XPS 15 9530 kết hợp Core i7-13700H và card đồ họa rời, phù hợp chỉnh sửa ảnh, dựng video. Khung nhôm CNC, bàn phím êm và touchpad cỡ lớn mang lại trải nghiệm cao cấp.',
      keys: [['14 nhân', 'Core i7-13700H'], ['RTX 4050', 'Card đồ họa rời'], ['15,6"', 'Màn hình InfinityEdge']],
      specs: [['Màn hình', '15,6" FHD+ InfinityEdge'], ['CPU', 'Intel Core i7-13700H'], ['GPU', 'NVIDIA GeForce RTX 4050 6GB'], ['RAM', '16GB DDR5'], ['Ổ cứng', '512GB SSD NVMe'], ['Cổng kết nối', '2 x Thunderbolt 4, USB-C, khe SD'], ['Trọng lượng', '1,86 kg'], ['Hệ điều hành', 'Windows 11 Home']]
    },

    // ================= LAPTOP – ASUS =================
    {
      cat: 'laptop', name: 'ASUS Zenbook 14 OLED', brand: 'ASUS', tag: 'Màn hình OLED',
      rating: 4.8, reviews: 94, stock: 6, listPrice: 26690000, salePrice: null, src: 'tgdd',
      sub: 'Intel Core Ultra 5 125H · 16GB · 512GB SSD · 3K OLED',
      images: ['https://ttcenter.com.vn/uploads/product/iixmc2wj-1909-asus-zenbook-14-oled-ux3405-2025-ultra-9-285h-ram-32gb-ssd-1tb-14-3k-oled-120hz-new.jpg'],
      colors: [['Ponder Blue', '#2d3a55'], ['Foggy Silver', '#c9cbcf']],
      variants: ['Ultra 5 · 16GB · 512GB'],
      storyTitle: 'Màn hình OLED rực rỡ, nhẹ chỉ 1,2kg.',
      desc: 'ASUS Zenbook 14 OLED trang bị màn hình 3K OLED 120Hz chuẩn màu DCI-P3, chip Intel Core Ultra 5 tích hợp NPU cho tác vụ AI và pin 75Wh dùng thoải mái cả ngày.',
      keys: [['3K OLED', '120Hz, 100% DCI-P3'], ['75Wh', 'Pin dung lượng lớn'], ['1,2kg', 'Siêu nhẹ']],
      specs: [['Màn hình', '14" 3K OLED, 120Hz'], ['CPU', 'Intel Core Ultra 5 125H'], ['GPU', 'Intel Arc Graphics'], ['RAM', '16GB LPDDR5X'], ['Ổ cứng', '512GB SSD NVMe'], ['Cổng kết nối', '2 x Thunderbolt 4, USB-A, HDMI'], ['Pin', '75Wh'], ['Trọng lượng', '1,2 kg'], ['Hệ điều hành', 'Windows 11 Home']]
    },
    {
      cat: 'laptop', name: 'ASUS ROG Zephyrus G14', brand: 'ASUS', tag: 'Gaming',
      rating: 4.9, reviews: 67, stock: 5, listPrice: 58990000, salePrice: 58290000, src: 'tgdd',
      sub: 'Ryzen AI 9 HX 370 · 32GB · 1TB SSD · RTX 5060',
      images: ['https://ttcenter.com.vn/uploads/product/6stqjd69-1267-asus-rog-zephyrus-g14-ga402xv-ryzen-9-7940hs-16gb-512gb-rtx-4060-14-2k-ips-165hz-new.jpg'],
      colors: [['Eclipse Gray', '#3b3d42'], ['Platinum White', '#e6e6e6']],
      variants: ['Ryzen AI 9 · 32GB · 1TB'],
      storyTitle: 'Gaming mạnh mẽ trong thân máy 14 inch.',
      desc: 'ROG Zephyrus G14 GA403WM kết hợp AMD Ryzen AI 9 HX 370 và NVIDIA RTX 5060 trong khung nhôm CNC mỏng nhẹ. Màn hình ROG Nebula OLED 3K 120Hz cho hình ảnh sắc nét khi chơi game và làm đồ họa.',
      keys: [['RTX 5060', 'Card đồ họa 8GB'], ['12 nhân', 'Ryzen AI 9 HX 370'], ['3K OLED', 'ROG Nebula 120Hz']],
      specs: [['Màn hình', '14" 3K OLED, 120Hz'], ['CPU', 'AMD Ryzen AI 9 HX 370'], ['GPU', 'NVIDIA GeForce RTX 5060 8GB'], ['RAM', '32GB LPDDR5X'], ['Ổ cứng', '1TB SSD NVMe'], ['Cổng kết nối', 'USB4, USB-C, 2 x USB-A, HDMI 2.1'], ['Trọng lượng', '1,5 kg'], ['Hệ điều hành', 'Windows 11 Home']]
    },

    // ================= LAPTOP – Lenovo =================
    {
      cat: 'laptop', name: 'Lenovo Yoga 7 14"', brand: 'Lenovo', tag: '2-in-1',
      rating: 4.7, reviews: 62, stock: 7, listPrice: 27990000, salePrice: null, src: 'ref',
      sub: 'Intel Core Ultra 7 155H · 16GB · 512GB SSD · OLED cảm ứng',
      images: ['https://ttcenter.com.vn/uploads/product/7ze5katp-2442-lenovo-yoga-7-2-in-1-14iml9-core-ultra-7-155h-32gb-1tb-intel-arc-14-inch-2-8k-wqxga-120hz-new.jpg'],
      colors: [['Storm Grey', '#5c5f66']],
      variants: ['Ultra 7 · 16GB · 512GB'],
      storyTitle: 'Xoay gập 360°, linh hoạt mọi lúc.',
      desc: 'Lenovo Yoga 7 2-in-1 14IML9 có bản lề xoay 360°, màn hình OLED cảm ứng 2.8K 120Hz kèm bút. Chip Intel Core Ultra 7 155H đáp ứng tốt công việc văn phòng, học tập và giải trí.',
      keys: [['360°', 'Xoay gập 2-in-1'], ['2.8K OLED', 'Cảm ứng 120Hz'], ['Bút', 'Đi kèm trong hộp']],
      specs: [['Màn hình', '14" 2.8K OLED cảm ứng, 120Hz'], ['CPU', 'Intel Core Ultra 7 155H'], ['GPU', 'Intel Arc Graphics'], ['RAM', '16GB LPDDR5X'], ['Ổ cứng', '512GB SSD NVMe'], ['Cổng kết nối', '2 x Thunderbolt 4, USB-A, HDMI'], ['Phụ kiện', 'Bút cảm ứng'], ['Hệ điều hành', 'Windows 11 Home']]
    },
    {
      cat: 'laptop', name: 'Lenovo ThinkPad X1 Carbon', brand: 'Lenovo', tag: 'Doanh nhân',
      rating: 4.8, reviews: 41, stock: 6, listPrice: 79390000, salePrice: 77990000, src: 'tgdd',
      sub: 'Gen 13 · Intel Core Ultra 7 258V · 32GB · 1TB SSD',
      images: ['https://ttcenter.com.vn/uploads/product/tcdn1i72-2519-lenovo-thinkpad-x1-carbon-gen-13-aura-edition-21ns010jvn-intel-core-ultra-7-258v-32gb-1tb-intel-arc-graphics-14-2-8k-ole.jpg'],
      colors: [['Đen carbon', '#1f2023']],
      variants: ['Ultra 7 · 32GB · 1TB'],
      storyTitle: 'Siêu nhẹ, siêu bền cho doanh nhân.',
      desc: 'ThinkPad X1 Carbon Gen 13 Aura Edition là laptop Copilot+ PC với chip Intel Core Ultra 7 258V, màn hình 2.8K OLED và trọng lượng chưa đến 1kg. Độ bền chuẩn quân đội, bảo mật cấp doanh nghiệp.',
      keys: [['< 1kg', 'Khung sợi carbon'], ['Copilot+', 'PC tích hợp AI'], ['2.8K OLED', 'Màn hình 14"']],
      specs: [['Màn hình', '14" 2.8K OLED'], ['CPU', 'Intel Core Ultra 7 258V'], ['GPU', 'Intel Arc Graphics 140V'], ['RAM', '32GB LPDDR5X'], ['Ổ cứng', '1TB SSD NVMe'], ['Cổng kết nối', '2 x Thunderbolt 4, 2 x USB-A, HDMI'], ['Bảo mật', 'Vân tay, camera IR, chip vPro'], ['Hệ điều hành', 'Windows 11 Pro']]
    },

    // ================= LAPTOP – HP =================
    {
      cat: 'laptop', name: 'HP Spectre x360 14"', brand: 'HP', tag: 'Premium',
      rating: 4.8, reviews: 73, stock: 5, listPrice: 56990000, salePrice: 51990000, src: 'ref',
      sub: 'Intel Core Ultra 7 155H · 32GB · 1TB SSD · 2.8K OLED',
      images: ['https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQgisDdBLcu8NdOhpCP7nXFbPNOkUjooZq1qaF9eafykw&s=10'],
      colors: [['Nightfall Black', '#24252a'], ['Slate Blue', '#4b5d78']],
      variants: ['Ultra 7 · 32GB · 1TB'],
      storyTitle: 'Laptop xoay gập sang trọng bậc nhất.',
      desc: 'HP Spectre x360 14 (14-eu0050TU) có thiết kế vát kim cương tinh xảo, màn hình 2.8K OLED 120Hz cảm ứng kèm bút và chip Intel Core Ultra 7 155H. Lựa chọn hoàn hảo cho người dùng đề cao thẩm mỹ.',
      keys: [['2.8K OLED', '120Hz cảm ứng'], ['32GB', 'RAM'], ['360°', 'Xoay gập kèm bút']],
      specs: [['Màn hình', '14" 2.8K OLED cảm ứng, 120Hz'], ['CPU', 'Intel Core Ultra 7 155H'], ['GPU', 'Intel Arc Graphics'], ['RAM', '32GB LPDDR5x'], ['Ổ cứng', '1TB SSD NVMe'], ['Cổng kết nối', '2 x Thunderbolt 4, USB-A'], ['Phụ kiện', 'Bút HP Rechargeable MPP2.0'], ['Hệ điều hành', 'Windows 11 Home']]
    },
    {
      cat: 'laptop', name: 'HP Pavilion 15', brand: 'HP', tag: 'Giá tốt',
      rating: 4.6, reviews: 89, stock: 10, listPrice: 17990000, salePrice: 15990000, src: 'ref',
      sub: 'Intel Core i5 · 16GB · 512GB SSD · 15,6" FHD',
      images: ['https://ttcenter.com.vn/uploads/product/wo9qhlzc-3244-hp-pavilion-15-cs3014tu-core-i5-1035g1-8gb-256gb-likenew.jpg'],
      colors: [['Bạc tự nhiên', '#d5d6d8']],
      variants: ['Core i5 · 16GB · 512GB'],
      storyTitle: 'Học tập, làm việc hằng ngày thật dễ dàng.',
      desc: 'HP Pavilion 15 có màn hình 15,6" Full HD rộng rãi, bàn phím đầy đủ phím số và cấu hình Core i5 đủ mạnh cho học tập, văn phòng. Mức giá dễ tiếp cận cho học sinh, sinh viên.',
      keys: [['15,6"', 'Full HD IPS'], ['16GB', 'RAM đa nhiệm'], ['Numpad', 'Bàn phím số']],
      specs: [['Màn hình', '15,6" Full HD IPS'], ['CPU', 'Intel Core i5'], ['GPU', 'Intel Iris Xe Graphics'], ['RAM', '16GB DDR4'], ['Ổ cứng', '512GB SSD NVMe'], ['Cổng kết nối', 'USB-C, 2 x USB-A, HDMI, khe SD'], ['Trọng lượng', '1,75 kg'], ['Hệ điều hành', 'Windows 11 Home']]
    },

    // ================= LAPTOP – Samsung =================
    {
      cat: 'laptop', name: 'Samsung Galaxy Book4 Pro', brand: 'Samsung', tag: 'Mỏng nhẹ',
      rating: 4.6, reviews: 48, stock: 8, listPrice: 27990000, salePrice: 25990000, src: 'ref',
      sub: 'Intel Core Ultra 7 155H · 16GB · 512GB SSD · 3K AMOLED',
      images: ['https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRDQNz3e2Uh9Zu-NpD_yq_l2pZGYs44_8aqZbBgzoxwow&s=10'],
      colors: [['Moonstone Gray', '#5b5e63'], C.silver],
      variants: ['Ultra 7 · 16GB · 512GB'],
      storyTitle: 'Kết nối liền mạch hệ sinh thái Galaxy.',
      desc: 'Galaxy Book4 Pro có màn hình Dynamic AMOLED 2X 3K cảm ứng, thân máy mỏng nhẹ và khả năng kết nối liền mạch với điện thoại, máy tính bảng Galaxy.',
      keys: [['3K AMOLED', 'Dynamic AMOLED 2X'], ['1,23kg', 'Mỏng nhẹ'], ['Galaxy', 'Hệ sinh thái liền mạch']],
      specs: [['Màn hình', '14" 3K Dynamic AMOLED 2X, 120Hz'], ['CPU', 'Intel Core Ultra 7 155H'], ['GPU', 'Intel Arc Graphics'], ['RAM', '16GB LPDDR5X'], ['Ổ cứng', '512GB SSD NVMe'], ['Cổng kết nối', '2 x Thunderbolt 4, USB-A, HDMI'], ['Trọng lượng', '1,23 kg'], ['Hệ điều hành', 'Windows 11 Home']]
    },
    {
      cat: 'laptop', name: 'Samsung Galaxy Book4 Ultra', brand: 'Samsung', tag: 'Creator',
      rating: 4.8, reviews: 29, stock: 3, listPrice: 59990000, salePrice: 54990000, src: 'ref',
      sub: 'Intel Core Ultra 9 185H · 32GB · 1TB SSD · RTX 4070',
      images: ['https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT2u9fyX9V83WMDoL90k0sv9NIe7zCscvtFHc8kpITj6A&s=10'],
      colors: [['Moonstone Gray', '#5b5e63']],
      variants: ['Ultra 9 · 32GB · 1TB'],
      storyTitle: 'Cỗ máy sáng tạo nội dung.',
      desc: 'Galaxy Book4 Ultra kết hợp Intel Core Ultra 9 và NVIDIA RTX 4070 với màn hình 16" 3K AMOLED cảm ứng, đáp ứng dựng video, thiết kế 3D và chơi game.',
      keys: [['RTX 4070', 'Card đồ họa 8GB'], ['Ultra 9', 'Intel Core Ultra 9 185H'], ['16"', '3K AMOLED cảm ứng']],
      specs: [['Màn hình', '16" 3K Dynamic AMOLED 2X, 120Hz'], ['CPU', 'Intel Core Ultra 9 185H'], ['GPU', 'NVIDIA GeForce RTX 4070 8GB'], ['RAM', '32GB LPDDR5X'], ['Ổ cứng', '1TB SSD NVMe'], ['Cổng kết nối', '2 x Thunderbolt 4, USB-A, HDMI, khe microSD'], ['Trọng lượng', '1,86 kg'], ['Hệ điều hành', 'Windows 11 Home']]
    }
]