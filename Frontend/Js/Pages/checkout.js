/* CTTSHOP – Trang Thanh toán (Giai đoạn 2):
 * - Đọc giỏ hàng & gửi đơn hàng trực tiếp lên Backend API (POST /api/orders) để lưu vào PostgreSQL và trừ tồn kho phiên bản
 */
import { createOrder, getQrSandboxConfig } from '../../Service/OrderService.js';
import { getStoredUser } from '../../Service/UserService.js';

(() => {
  'use strict';

  const EXPRESS_FEE = 50000;
  let selectedDelivery = 'standard';
  let selectedPayment = 'qr'; // 'qr' | 'cod'

  // Cấu hình QR Sandbox (tự tải từ Backend /api/orders/qr-sandbox-config)
  let qrConfig = {
    bankId: 'MB',
    accountNo: '0123456789',
    accountName: 'CTTSHOP SANDBOX',
    template: 'compact2'
  };
  const qrTransferContent = `CTTSHOP QR${String(Date.now()).slice(-6)}`;
  let qrPaid = false;
  let qrPaidAmount = 0;
  let qrTransactionRef = '';
  let currentGrandTotal = 0;

  // API v2 (Provinces Open API): dữ liệu 34 Tỉnh/Thành sau sáp nhập 2025
  const LOCATION_API_V2 = 'https://provinces.open-api.vn/api/v2';

  // Nhóm Quận / Huyện để lọc nhanh các Phường / Xã MỚI sau sáp nhập 2025
  const MERGED_DISTRICT_GROUPS = {
    'hà nội': [
      { id: 'hn-lb', name: 'Quận Long Biên', wards: ['Phường Bồ Đề', 'Phường Long Biên', 'Phường Phúc Lợi', 'Phường Việt Hưng'] },
      { id: 'hn-hk', name: 'Quận Hoàn Kiếm', wards: ['Phường Cửa Nam', 'Phường Hoàn Kiếm', 'Phường Hồng Hà'] },
      { id: 'hn-bd', name: 'Quận Ba Đình', wards: ['Phường Ba Đình', 'Phường Giảng Võ', 'Phường Ngọc Hà'] },
      { id: 'hn-dd', name: 'Quận Đống Đa', wards: ['Phường Đống Đa', 'Phường Kim Liên', 'Phường Láng', 'Phường Ô Chợ Dừa', 'Phường Văn Miếu - Quốc Tử Giám'] },
      { id: 'hn-hbt', name: 'Quận Hai Bà Trưng', wards: ['Phường Bạch Mai', 'Phường Hai Bà Trưng', 'Phường Vĩnh Tuy'] },
      { id: 'hn-cg', name: 'Quận Cầu Giấy', wards: ['Phường Cầu Giấy', 'Phường Nghĩa Đô', 'Phường Yên Hòa'] },
      { id: 'hn-tx', name: 'Quận Thanh Xuân', wards: ['Phường Khương Đình', 'Phường Phương Liệt', 'Phường Thanh Xuân'] },
      { id: 'hn-hm', name: 'Quận Hoàng Mai', wards: ['Phường Định Công', 'Phường Hoàng Liệt', 'Phường Hoàng Mai', 'Phường Lĩnh Nam', 'Phường Tương Mai', 'Phường Vĩnh Hưng', 'Phường Yên Sở'] },
      { id: 'hn-th', name: 'Quận Tây Hồ', wards: ['Phường Phú Thượng', 'Phường Tây Hồ'] },
      { id: 'hn-ntl', name: 'Quận Nam Từ Liêm', wards: ['Phường Đại Mỗ', 'Phường Tây Mỗ', 'Phường Từ Liêm', 'Phường Xuân Phương'] },
      { id: 'hn-btl', name: 'Quận Bắc Từ Liêm', wards: ['Phường Đông Ngạc', 'Phường Phú Diễn', 'Phường Tây Tựu', 'Phường Thượng Cát', 'Phường Xuân Đỉnh'] },
      { id: 'hn-hd', name: 'Quận Hà Đông', wards: ['Phường Dương Nội', 'Phường Hà Đông', 'Phường Kiến Hưng', 'Phường Phú Lương', 'Phường Yên Nghĩa'] },
      { id: 'hn-gl', name: 'Huyện Gia Lâm', wards: ['Xã Bát Tràng', 'Xã Gia Lâm', 'Xã Phù Đổng', 'Xã Thuận An'] },
      { id: 'hn-da', name: 'Huyện Đông Anh', wards: ['Xã Đông Anh', 'Xã Phúc Thịnh', 'Xã Thiên Lộc', 'Xã Thư Lâm', 'Xã Vĩnh Thanh'] },
      { id: 'hn-tt', name: 'Huyện Thanh Trì', wards: ['Xã Đại Thanh', 'Xã Nam Phù', 'Xã Ngọc Hồi', 'Xã Thanh Liệt', 'Xã Thanh Trì'] },
      { id: 'hn-hduc', name: 'Huyện Hoài Đức', wards: ['Xã An Khánh', 'Xã Dương Hòa', 'Xã Hoài Đức', 'Xã Sơn Đồng'] }
    ],
    'hồ chí minh': [
      { id: 'hcm-q1', name: 'Quận 1', wards: ['Phường Bến Thành', 'Phường Cầu Ông Lãnh', 'Phường Sài Gòn', 'Phường Tân Định'] },
      { id: 'hcm-q3', name: 'Quận 3', wards: ['Phường Bàn Cờ', 'Phường Nhiêu Lộc', 'Phường Xuân Hòa'] },
      { id: 'hcm-q4', name: 'Quận 4', wards: ['Phường Khánh Hội', 'Phường Vĩnh Hội', 'Phường Xóm Chiếu'] },
      { id: 'hcm-q5', name: 'Quận 5', wards: ['Phường An Đông', 'Phường Chợ Lớn', 'Phường Chợ Quán'] },
      { id: 'hcm-q6', name: 'Quận 6', wards: ['Phường Bình Phú', 'Phường Bình Tây', 'Phường Bình Tiên', 'Phường Phú Lâm'] },
      { id: 'hcm-q7', name: 'Quận 7', wards: ['Phường Phú Thuận', 'Phường Tân Hưng', 'Phường Tân Mỹ', 'Phường Tân Thuận'] },
      { id: 'hcm-q8', name: 'Quận 8', wards: ['Phường Bình Đông', 'Phường Chánh Hưng', 'Phường Phú Định'] },
      { id: 'hcm-q10', name: 'Quận 10', wards: ['Phường Diên Hồng', 'Phường Hòa Hưng', 'Phường Vườn Lài'] },
      { id: 'hcm-q11', name: 'Quận 11', wards: ['Phường Bình Thới', 'Phường Hòa Bình', 'Phường Minh Phụng', 'Phường Phú Thọ'] },
      { id: 'hcm-q12', name: 'Quận 12', wards: ['Phường An Phú Đông', 'Phường Đông Hưng Thuận', 'Phường Tân Thới Hiệp', 'Phường Thới An', 'Phường Trung Mỹ Tây'] },
      { id: 'hcm-bt', name: 'Quận Bình Thạnh', wards: ['Phường Bình Lợi Trung', 'Phường Bình Quới', 'Phường Bình Thạnh', 'Phường Gia Định', 'Phường Thạnh Mỹ Tây'] },
      { id: 'hcm-pn', name: 'Quận Phú Nhuận', wards: ['Phường Cầu Kiệu', 'Phường Đức Nhuận', 'Phường Phú Nhuận'] },
      { id: 'hcm-tb', name: 'Quận Tân Bình', wards: ['Phường Bảy Hiền', 'Phường Tân Bình', 'Phường Tân Hòa', 'Phường Tân Sơn Hòa', 'Phường Tân Sơn Nhất'] },
      { id: 'hcm-gv', name: 'Quận Gò Vấp', wards: ['Phường An Hội Đông', 'Phường An Hội Tây', 'Phường An Nhơn', 'Phường Gò Vấp', 'Phường Hạnh Thông', 'Phường Thông Tây Hội'] },
      { id: 'hcm-btan', name: 'Quận Bình Tân', wards: ['Phường An Lạc', 'Phường Bình Hưng Hòa', 'Phường Bình Tân', 'Phường Bình Trị Đông', 'Phường Tân Tạo'] },
      { id: 'hcm-td', name: 'Thành phố Thủ Đức', wards: ['Phường An Khánh', 'Phường Bình Trưng', 'Phường Cát Lái', 'Phường Hiệp Bình', 'Phường Linh Xuân', 'Phường Long Bình', 'Phường Long Phước', 'Phường Long Trường', 'Phường Phước Long', 'Phường Tam Bình', 'Phường Tăng Nhơn Phú', 'Phường Thủ Đức'] },
      { id: 'hcm-bd', name: 'Khu vực Bình Dương (sáp nhập)', wards: ['Phường Bến Cát', 'Phường Dĩ An', 'Phường Tân Uyên', 'Phường Thủ Dầu Một', 'Phường Thuận An'] },
      { id: 'hcm-vt', name: 'Khu vực Bà Rịa - Vũng Tàu (sáp nhập)', wards: ['Phường Bà Rịa', 'Phường Phú Mỹ', 'Phường Vũng Tàu', 'Đặc khu Côn Đảo'] }
    ],
    'đà nẵng': [
      { id: 'dn-hc', name: 'Quận Hải Châu', wards: ['Phường Hải Châu', 'Phường Hòa Cường'] },
      { id: 'dn-tk', name: 'Quận Thanh Khê', wards: ['Phường An Khê', 'Phường Thanh Khê'] },
      { id: 'dn-st', name: 'Quận Sơn Trà', wards: ['Phường An Hải', 'Phường Sơn Trà'] },
      { id: 'dn-nhs', name: 'Quận Ngũ Hành Sơn', wards: ['Phường Ngũ Hành Sơn'] },
      { id: 'dn-lc', name: 'Quận Liên Chiểu', wards: ['Phường Hải Vân', 'Phường Hòa Khánh', 'Phường Liên Chiểu'] },
      { id: 'dn-cl', name: 'Quận Cẩm Lệ', wards: ['Phường Cẩm Lệ', 'Phường Hòa Xuân'] },
      { id: 'dn-qn', name: 'Khu vực Quảng Nam (sáp nhập)', wards: ['Phường Điện Bàn', 'Phường Hội An', 'Phường Tam Kỳ', 'Đặc khu Hoàng Sa'] }
    ],
    'hải phòng': [
      { id: 'hp-hb', name: 'Quận Hồng Bàng', wards: ['Phường Hồng Bàng', 'Phường Hồng An'] },
      { id: 'hp-nq', name: 'Quận Ngô Quyền', wards: ['Phường Gia Viên', 'Phường Ngô Quyền'] },
      { id: 'hp-lc', name: 'Quận Lê Chân', wards: ['Phường An Biên', 'Phường Lê Chân'] },
      { id: 'hp-ha', name: 'Quận Hải An', wards: ['Phường Đông Hải', 'Phường Hải An'] },
      { id: 'hp-ka', name: 'Quận Kiến An', wards: ['Phường Kiến An', 'Phường Phù Liễn'] },
      { id: 'hp-tn', name: 'Khu vực Thủy Nguyên & Hải Đảo', wards: ['Phường Thủy Nguyên', 'Đặc khu Bạch Long Vĩ', 'Đặc khu Cát Hải'] },
      { id: 'hp-hd', name: 'Khu vực Hải Dương (sáp nhập)', wards: ['Phường Chí Linh', 'Phường Hải Dương', 'Phường Kinh Môn', 'Phường Lê Thanh Nghị'] }
    ],
    'cần thơ': [
      { id: 'ct-nk', name: 'Quận Ninh Kiều', wards: ['Phường Cái Khế', 'Phường Ninh Kiều', 'Phường Tân An'] },
      { id: 'ct-bt', name: 'Quận Bình Thủy', wards: ['Phường Bình Thủy', 'Phường Long Tuyền', 'Phường Thới An Đông'] },
      { id: 'ct-cr', name: 'Quận Cái Răng', wards: ['Phường Cái Răng', 'Phường Hưng Phú'] },
      { id: 'ct-st', name: 'Khu vực Sóc Trăng (sáp nhập)', wards: ['Phường Mỹ Xuyên', 'Phường Phú Lợi', 'Phường Sóc Trăng'] },
      { id: 'ct-hg', name: 'Khu vực Hậu Giang (sáp nhập)', wards: ['Phường Ngã Bảy', 'Phường Vị Tân', 'Phường Vị Thanh'] }
    ],
    'huế': [
      { id: 'hue-px', name: 'Khu vực Quận Phú Xuân', wards: ['Phường Hóa Châu', 'Phường Hương An', 'Phường Kim Long', 'Phường Phú Xuân'] },
      { id: 'hue-th', name: 'Khu vực Quận Thuận Hóa', wards: ['Phường An Cựu', 'Phường Dương Nỗ', 'Phường Mỹ Thượng', 'Phường Thuận An', 'Phường Thuận Hóa', 'Phường Vỹ Dạ'] },
      { id: 'hue-nt', name: 'Khu vực Hương Thủy, Hương Trà & Phong Điền', wards: ['Phường Hương Thủy', 'Phường Hương Trà', 'Phường Kim Trà', 'Phường Phong Điền', 'Phường Phong Thái'] }
    ]
  };

  // Dữ liệu dự phòng 34 Tỉnh/Thành sau sáp nhập (tự dùng nếu mất mạng hoặc API tạm gián đoạn)
  const FALLBACK_PROVINCES_V2 = [
    { code: 1, name: 'Thành phố Hà Nội', wards: ['Phường Ba Đình', 'Phường Bạch Mai', 'Phường Bồ Đề', 'Phường Cầu Giấy', 'Phường Cửa Nam', 'Phường Đống Đa', 'Phường Giảng Võ', 'Phường Hà Đông', 'Phường Hai Bà Trưng', 'Phường Hoàn Kiếm', 'Phường Hoàng Mai', 'Phường Khương Đình', 'Phường Kim Liên', 'Phường Láng', 'Phường Long Biên', 'Phường Nghĩa Đô', 'Phường Ô Chợ Dừa', 'Phường Phúc Lợi', 'Phường Tây Hồ', 'Phường Thanh Xuân', 'Phường Từ Liêm', 'Phường Việt Hưng', 'Phường Vĩnh Tuy', 'Phường Yên Hòa', 'Xã Đông Anh', 'Xã Gia Lâm'] },
    { code: 79, name: 'Thành phố Hồ Chí Minh', wards: ['Phường An Khánh', 'Phường Bến Thành', 'Phường Bình Thạnh', 'Phường Cầu Ông Lãnh', 'Phường Chợ Lớn', 'Phường Dĩ An', 'Phường Gò Vấp', 'Phường Hòa Hưng', 'Phường Phú Mỹ Hưng', 'Phường Phú Nhuận', 'Phường Sài Gòn', 'Phường Tân Bình', 'Phường Tân Định', 'Phường Thủ Dầu Một', 'Phường Thủ Đức', 'Phường Thuận An', 'Phường Vũng Tàu', 'Phường Xuân Hòa', 'Đặc khu Côn Đảo'] },
    { code: 31, name: 'Thành phố Hải Phòng', wards: ['Phường An Biên', 'Phường Chí Linh', 'Phường Gia Viên', 'Phường Hải An', 'Phường Hải Dương', 'Phường Hồng Bàng', 'Phường Kiến An', 'Phường Lê Chân', 'Phường Ngô Quyền', 'Phường Thủy Nguyên', 'Đặc khu Cát Hải', 'Đặc khu Bạch Long Vĩ'] },
    { code: 48, name: 'Thành phố Đà Nẵng', wards: ['Phường An Hải', 'Phường Cẩm Lệ', 'Phường Hải Châu', 'Phường Hòa Cường', 'Phường Hội An', 'Phường Liên Chiểu', 'Phường Ngũ Hành Sơn', 'Phường Sơn Trà', 'Phường Tam Kỳ', 'Phường Thanh Khê', 'Đặc khu Hoàng Sa'] },
    { code: 92, name: 'Thành phố Cần Thơ', wards: ['Phường Bình Thủy', 'Phường Cái Khế', 'Phường Cái Răng', 'Phường Ninh Kiều', 'Phường Phú Lợi', 'Phường Sóc Trăng', 'Phường Tân An', 'Phường Vị Thanh'] },
    { code: 46, name: 'Thành phố Huế', wards: ['Phường An Cựu', 'Phường Hương Thủy', 'Phường Hương Trà', 'Phường Kim Long', 'Phường Phú Xuân', 'Phường Thuận Hóa', 'Phường Vỹ Dạ'] },
    { code: 89, name: 'Tỉnh An Giang', wards: ['Phường Châu Đốc', 'Phường Hà Tiên', 'Phường Long Xuyên', 'Phường Rạch Giá', 'Đặc khu Phú Quốc'] },
    { code: 27, name: 'Tỉnh Bắc Ninh', wards: ['Phường Bắc Giang', 'Phường Kinh Bắc', 'Phường Quế Võ', 'Phường Từ Sơn', 'Phường Việt Yên', 'Phường Võ Cường'] },
    { code: 96, name: 'Tỉnh Cà Mau', wards: ['Phường An Xuyên', 'Phường Bạc Liêu', 'Phường Lý Văn Lâm', 'Phường Tân Thành'] },
    { code: 4, name: 'Tỉnh Cao Bằng', wards: ['Phường Nùng Trí Cao', 'Phường Tân Giang', 'Phường Thục Phán'] },
    { code: 66, name: 'Tỉnh Đắk Lắk', wards: ['Phường Buôn Ma Thuột', 'Phường Ea Kao', 'Phường Tân An', 'Phường Tuy Hòa'] },
    { code: 11, name: 'Tỉnh Điện Biên', wards: ['Phường Điện Biên Phủ', 'Phường Mường Lay', 'Phường Mường Thanh'] },
    { code: 75, name: 'Tỉnh Đồng Nai', wards: ['Phường Biên Hòa', 'Phường Bình Phước', 'Phường Đồng Xoài', 'Phường Long Khánh', 'Phường Trấn Biên'] },
    { code: 87, name: 'Tỉnh Đồng Tháp', wards: ['Phường Cao Lãnh', 'Phường Đạo Thạnh', 'Phường Mỹ Tho', 'Phường Sa Đéc'] },
    { code: 64, name: 'Tỉnh Gia Lai', wards: ['Phường An Nhơn', 'Phường Diên Hồng', 'Phường Pleiku', 'Phường Quy Nhơn'] },
    { code: 42, name: 'Tỉnh Hà Tĩnh', wards: ['Phường Bắc Hồng Lĩnh', 'Phường Hà Huy Tập', 'Phường Thành Sen'] },
    { code: 33, name: 'Tỉnh Hưng Yên', wards: ['Phường Mỹ Hào', 'Phường Phố Hiến', 'Phường Thái Bình', 'Phường Trần Hưng Đạo'] },
    { code: 56, name: 'Tỉnh Khánh Hòa', wards: ['Phường Cam Ranh', 'Phường Nha Trang', 'Phường Ninh Hòa', 'Phường Phan Rang', 'Đặc khu Trường Sa'] },
    { code: 12, name: 'Tỉnh Lai Châu', wards: ['Phường Đoàn Kết', 'Phường Tân Phong'] },
    { code: 68, name: 'Tỉnh Lâm Đồng', wards: ['Phường Bảo Lộc', 'Phường Cam Ly - Đà Lạt', 'Phường Gia Nghĩa', 'Phường Phan Thiết', 'Phường Xuân Hương - Đà Lạt'] },
    { code: 20, name: 'Tỉnh Lạng Sơn', wards: ['Phường Đông Kinh', 'Phường Kỳ Lừa', 'Phường Lương Văn Tri', 'Phường Tam Thanh'] },
    { code: 10, name: 'Tỉnh Lào Cai', wards: ['Phường Cam Đường', 'Phường Lào Cai', 'Phường Sa Pa', 'Phường Yên Bái'] },
    { code: 40, name: 'Tỉnh Nghệ An', wards: ['Phường Cửa Lò', 'Phường Thành Vinh', 'Phường Trường Vinh', 'Phường Vinh Phú'] },
    { code: 37, name: 'Tỉnh Ninh Bình', wards: ['Phường Hoa Lư', 'Phường Nam Định', 'Phường Phủ Lý', 'Phường Tam Điệp'] },
    { code: 25, name: 'Tỉnh Phú Thọ', wards: ['Phường Hòa Bình', 'Phường Phúc Yên', 'Phường Việt Trì', 'Phường Vĩnh Phúc'] },
    { code: 51, name: 'Tỉnh Quảng Ngãi', wards: ['Phường Cẩm Thành', 'Phường Kon Tum', 'Phường Nghĩa Lộ', 'Đặc khu Lý Sơn'] },
    { code: 22, name: 'Tỉnh Quảng Ninh', wards: ['Phường Bãi Cháy', 'Phường Cẩm Phả', 'Phường Hạ Long', 'Phường Móng Cái', 'Phường Uông Bí', 'Đặc khu Vân Đồn', 'Đặc khu Cô Tô'] },
    { code: 45, name: 'Tỉnh Quảng Trị', wards: ['Phường Đông Hà', 'Phường Đồng Hới', 'Phường Quảng Trị', 'Đặc khu Cồn Cỏ'] },
    { code: 14, name: 'Tỉnh Sơn La', wards: ['Phường Chiềng An', 'Phường Chiềng Cơi', 'Phường Mộc Châu', 'Phường Tô Hiệu'] },
    { code: 72, name: 'Tỉnh Tây Ninh', wards: ['Phường Long An', 'Phường Tân An', 'Phường Tân Ninh', 'Phường Trảng Bàng'] },
    { code: 19, name: 'Tỉnh Thái Nguyên', wards: ['Phường Bắc Kạn', 'Phường Phan Đình Phùng', 'Phường Phổ Yên', 'Phường Sông Công'] },
    { code: 38, name: 'Tỉnh Thanh Hóa', wards: ['Phường Bỉm Sơn', 'Phường Hạc Thành', 'Phường Nghi Sơn', 'Phường Sầm Sơn'] },
    { code: 8, name: 'Tỉnh Tuyên Quang', wards: ['Phường An Tường', 'Phường Hà Giang 1', 'Phường Hà Giang 2', 'Phường Minh Xuân'] },
    { code: 86, name: 'Tỉnh Vĩnh Long', wards: ['Phường Bến Tre', 'Phường Long Châu', 'Phường Trà Vinh', 'Phường Vĩnh Long'] }
  ];

  let useFallbackLocations = false;
  const wardsByProvinceCache = {};

  // ---------- Tiện ích ----------
  const $ = (id) => document.getElementById(id);
  const money = (n) => `${(Number(n) || 0).toLocaleString('vi-VN')}₫`;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function getCart() {
    try {
      return JSON.parse(localStorage.getItem('cart')) || [];
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
  }

  const calcSubtotal = (cart) =>
    cart.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 0), 0);

  const calcQty = (cart) =>
    cart.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);

  function getShippingFee(cart) {
    if (cart.length === 0) return 0;
    return selectedDelivery === 'express' ? EXPRESS_FEE : 0;
  }

  function updateHeaderCartBadge(totalQty) {
    document.querySelectorAll('#cartCount, .cart-count').forEach((el) => {
      el.textContent = totalQty;
    });
  }

  // ---------- Render danh sách sản phẩm & tổng quan ở cột phải ----------
  function orderItemHtml(item, index) {
    const lineTotal = (Number(item.price) || 0) * (Number(item.qty) || 0);
    return `
      <div class="order-item" data-index="${index}">
        <div class="order-item__img">
          <img src="${esc(item.img)}" alt="${esc(item.name)}" />
        </div>
        <div class="order-item__body">
          <div class="order-item__top">
            <span class="order-item__name">${esc(item.name)}</span>
            <button type="button" class="order-item__remove" data-action="remove" data-index="${index}" aria-label="Xóa ${esc(item.name)}">
              <i data-lucide="x"></i>
            </button>
          </div>
          <p class="order-item__spec">${esc(item.spec || '')}</p>
          <div class="order-item__bottom">
            <div class="mini-qty" aria-label="Số lượng">
              <button type="button" data-action="decrease" data-index="${index}">−</button>
              <span>${Number(item.qty) || 1}</span>
              <button type="button" data-action="increase" data-index="${index}">+</button>
            </div>
            <span class="order-item__price">${money(lineTotal)}</span>
          </div>
        </div>
      </div>`;
  }

  function renderOrderSidebar() {
    const cart = getCart();
    const listEl = $('checkoutOrderItems');
    const totalQty = calcQty(cart);
    const subtotal = calcSubtotal(cart);
    const shippingFee = getShippingFee(cart);
    const grandTotal = subtotal + shippingFee;

    if (listEl) {
      if (cart.length === 0) {
        listEl.innerHTML = `
          <div class="order-empty">
            <p>Giỏ hàng của bạn đang trống.</p>
            <a href="./laptop.html">← Quay lại chọn sản phẩm</a>
          </div>`;
      } else {
        listEl.innerHTML = cart.map(orderItemHtml).join('');
      }
    }

    const countEl = $('summaryCount');
    if (countEl) countEl.textContent = totalQty;

    const subtotalEl = $('checkoutSubtotal');
    if (subtotalEl) subtotalEl.textContent = money(subtotal);

    const shippingLabelEl = $('shippingLabel');
    if (shippingLabelEl) {
      shippingLabelEl.textContent =
        selectedDelivery === 'express' ? 'Vận chuyển (Hỏa tốc)' : 'Vận chuyển (Tiêu chuẩn)';
    }

    const shippingEl = $('checkoutShipping');
    if (shippingEl) {
      if (cart.length === 0) {
        shippingEl.textContent = '—';
        shippingEl.className = 'summary-row__val';
      } else if (shippingFee === 0) {
        shippingEl.textContent = 'Miễn phí';
        shippingEl.className = 'summary-free';
      } else {
        shippingEl.textContent = money(shippingFee);
        shippingEl.className = 'summary-row__val';
      }
    }

    const totalEl = $('checkoutTotal');
    if (totalEl) totalEl.textContent = money(grandTotal);

    currentGrandTotal = grandTotal;
    updateQrSandboxUI(grandTotal);

    const placeBtn = $('placeOrderBtn');
    const placeLabel = $('placeOrderLabel');
    if (placeLabel) {
      placeLabel.textContent =
        cart.length > 0 ? `Đặt hàng · ${money(grandTotal)}` : 'Giỏ hàng đang trống';
    }
    if (placeBtn) {
      const isEmpty = cart.length === 0;
      placeBtn.classList.toggle('is-disabled', isEmpty);
      placeBtn.disabled = isEmpty;
    }

    updateHeaderCartBadge(totalQty);
    if (window.lucide) lucide.createIcons();
  }

  // ---------- Thao tác nhanh giỏ hàng ngay bên cột phải ----------
  function changeQty(index, delta) {
    const cart = getCart();
    if (!cart[index]) return;
    cart[index].qty = Math.max(1, (Number(cart[index].qty) || 1) + delta);
    saveCart(cart);
    renderOrderSidebar();
  }

  function removeItem(index) {
    const cart = getCart();
    cart.splice(index, 1);
    saveCart(cart);
    renderOrderSidebar();
  }

  // ---------- Chọn địa chỉ sau sáp nhập (34 Tỉnh/TP -> Quận/Huyện lọc khu vực -> Phường/Xã mới) ----------
  function populateSelect(selectEl, items, placeholder) {
    if (!selectEl) return;
    let html = `<option value="">${esc(placeholder)}</option>`;
    items.forEach((item) => {
      const val = typeof item === 'string' ? item : (item.code ?? item.id);
      const label = typeof item === 'string' ? item : item.name;
      html += `<option value="${esc(val)}">${esc(label)}</option>`;
    });
    selectEl.innerHTML = html;
  }

  function sortByViName(items) {
    return [...items].sort((a, b) => {
      const nameA = typeof a === 'string' ? a : (a.name || '');
      const nameB = typeof b === 'string' ? b : (b.name || '');
      return nameA.localeCompare(nameB, 'vi');
    });
  }

  function getSelectedLabel(selectId) {
    const el = $(selectId);
    if (!el || !el.value) return '';
    const opt = el.options[el.selectedIndex];
    return opt ? opt.textContent.trim() : el.value;
  }

  function findDistrictGroupsByProvinceName(provinceName) {
    const lower = String(provinceName || '').toLowerCase();
    const keys = Object.keys(MERGED_DISTRICT_GROUPS);
    for (let i = 0; i < keys.length; i++) {
      if (lower.includes(keys[i])) {
        return MERGED_DISTRICT_GROUPS[keys[i]];
      }
    }
    return null;
  }

  function resetDistrictAndWard() {
    const distEl = $('district');
    const wardEl = $('ward');
    if (distEl) {
      populateSelect(distEl, [], 'Chọn Quận / Huyện');
      distEl.disabled = true;
    }
    if (wardEl) {
      populateSelect(wardEl, [], 'Chọn Phường / Xã');
      wardEl.disabled = true;
    }
  }

  async function loadProvinces() {
    const cityEl = $('city');
    if (!cityEl) return;

    populateSelect(cityEl, [], 'Đang tải 34 Tỉnh / Thành phố...');
    cityEl.disabled = true;

    try {
      const res = await fetch(`${LOCATION_API_V2}/p/`);
      if (!res.ok) throw new Error('API v2 error');
      const data = await res.json();
      if (!Array.isArray(data) || data.length === 0) throw new Error('Empty');
      useFallbackLocations = false;
      populateSelect(cityEl, data, 'Chọn Tỉnh / Thành phố');
    } catch {
      useFallbackLocations = true;
      populateSelect(cityEl, FALLBACK_PROVINCES_V2, 'Chọn Tỉnh / Thành phố');
    } finally {
      cityEl.disabled = false;
    }
  }

  async function loadAllProvinceWards(provinceCode) {
    const wardEl = $('ward');
    if (!wardEl) return;

    const loadFallbackWards = () => {
      const prov = FALLBACK_PROVINCES_V2.find((p) => String(p.code) === String(provinceCode));
      const fallbackList = prov ? sortByViName(prov.wards) : [];
      populateSelect(wardEl, fallbackList, 'Chọn Phường / Xã');
      wardEl.disabled = fallbackList.length === 0;
    };

    if (useFallbackLocations) {
      loadFallbackWards();
      return;
    }

    if (wardsByProvinceCache[provinceCode]) {
      populateSelect(wardEl, wardsByProvinceCache[provinceCode], 'Chọn Phường / Xã');
      wardEl.disabled = false;
      return;
    }

    populateSelect(wardEl, [], 'Đang tải Phường / Xã mới...');
    wardEl.disabled = true;

    try {
      const res = await fetch(`${LOCATION_API_V2}/p/${encodeURIComponent(provinceCode)}?depth=2`);
      if (!res.ok) throw new Error('API v2 error');
      const data = await res.json();
      const list = Array.isArray(data?.wards) ? sortByViName(data.wards) : [];
      wardsByProvinceCache[provinceCode] = list;
      populateSelect(wardEl, list, 'Chọn Phường / Xã');
      wardEl.disabled = list.length === 0;
    } catch {
      loadFallbackWards();
    }
  }

  function handleProvinceChange() {
    const cityEl = $('city');
    const distEl = $('district');
    const wardEl = $('ward');
    if (!cityEl || !distEl || !wardEl) return;

    const provinceCode = cityEl.value;
    const provinceName = getSelectedLabel('city');

    setFieldError('district', '');
    setFieldError('ward', '');

    if (!provinceCode) {
      resetDistrictAndWard();
      return;
    }

    const groups = findDistrictGroupsByProvinceName(provinceName);
    if (groups && groups.length > 0) {
      const options = [
        ...groups,
        { id: '__all__', name: 'Khu vực khác / Xem tất cả Phường, Xã' }
      ];
      populateSelect(distEl, options, 'Chọn Quận / Huyện');
      distEl.disabled = false;

      populateSelect(wardEl, [], 'Chọn Quận / Huyện trước');
      wardEl.disabled = true;
    } else {
      // Các tỉnh khác: tự chọn Toàn tỉnh và tải toàn bộ Phường/Xã mới từ API v2
      populateSelect(distEl, [{ id: '__all__', name: 'Toàn tỉnh (sau sáp nhập)' }], 'Chọn Quận / Huyện');
      distEl.value = '__all__';
      distEl.disabled = false;
      loadAllProvinceWards(provinceCode);
    }
  }

  function handleDistrictChange() {
    const cityEl = $('city');
    const distEl = $('district');
    const wardEl = $('ward');
    if (!cityEl || !distEl || !wardEl) return;

    const provinceCode = cityEl.value;
    const provinceName = getSelectedLabel('city');
    const districtId = distEl.value;

    setFieldError('ward', '');

    if (!districtId) {
      populateSelect(wardEl, [], 'Chọn Phường / Xã');
      wardEl.disabled = true;
      return;
    }

    if (districtId === '__all__') {
      loadAllProvinceWards(provinceCode);
      return;
    }

    const groups = findDistrictGroupsByProvinceName(provinceName) || [];
    const matched = groups.find((g) => g.id === districtId);
    const wards = matched ? sortByViName(matched.wards) : [];
    populateSelect(wardEl, wards, 'Chọn Phường / Xã');
    wardEl.disabled = wards.length === 0;
  }

  function bindLocationSelectors() {
    const cityEl = $('city');
    const distEl = $('district');

    resetDistrictAndWard();
    loadProvinces();

    if (cityEl) cityEl.addEventListener('change', handleProvinceChange);
    if (distEl) distEl.addEventListener('change', handleDistrictChange);
  }

  // ---------- Chuyển phương thức giao hàng ----------
  function bindDeliveryOptions() {
    const radios = document.querySelectorAll('input[name="deliveryMethod"]');
    radios.forEach((radio) => {
      radio.addEventListener('change', () => {
        selectedDelivery = radio.value;
        document.querySelectorAll('.delivery-option').forEach((opt) => {
          opt.classList.toggle('selected', opt.getAttribute('data-delivery') === selectedDelivery);
        });
        renderOrderSidebar();
      });
    });
  }

  // ---------- Mã QR Sandbox (quét vào hiện đúng giá tiền cần thanh toán) ----------
  function buildVietQrUrl(amount) {
    const safeAmount = Math.max(0, Math.round(Number(amount) || 0));
    const bankId = encodeURIComponent(qrConfig.bankId || 'MB');
    const accNo = encodeURIComponent(qrConfig.accountNo || '0123456789');
    const tpl = encodeURIComponent(qrConfig.template || 'compact2');
    const addInfo = encodeURIComponent(qrTransferContent);
    const accName = encodeURIComponent(qrConfig.accountName || 'CTTSHOP SANDBOX');
    return `https://img.vietqr.io/image/${bankId}-${accNo}-${tpl}.png?amount=${safeAmount}&addInfo=${addInfo}&accountName=${accName}`;
  }

  function updateQrSandboxUI(grandTotal) {
    if (qrPaid && grandTotal !== qrPaidAmount) {
      qrPaid = false;
      qrPaidAmount = 0;
      qrTransactionRef = '';
    }

    const qrUrl = buildVietQrUrl(grandTotal);
    const qrImg = $('qrSandboxImg');
    if (qrImg && qrImg.src !== qrUrl) {
      qrImg.src = qrUrl;
    }

    const qrAmountEl = $('qrAmountText');
    if (qrAmountEl) qrAmountEl.textContent = money(grandTotal);

    const qrBankEl = $('qrBankInfo');
    if (qrBankEl) qrBankEl.textContent = `${qrConfig.bankId} · ${qrConfig.accountNo}`;

    const qrAccEl = $('qrAccountName');
    if (qrAccEl) qrAccEl.textContent = qrConfig.accountName;

    const qrContentEl = $('qrTransferContent');
    if (qrContentEl) qrContentEl.textContent = qrTransferContent;

    const statusBadge = $('qrStatusBadge');
    const confirmBtn = $('confirmQrBtn');
    const confirmLabel = $('confirmQrBtnLabel');

    if (statusBadge) {
      statusBadge.textContent = qrPaid ? 'Đã thanh toán (Sandbox)' : 'Chưa thanh toán';
      statusBadge.classList.toggle('is-paid', qrPaid);
      statusBadge.classList.toggle('is-pending', !qrPaid);
    }

    if (confirmBtn) {
      confirmBtn.classList.toggle('is-paid', qrPaid);
      confirmBtn.disabled = grandTotal <= 0;
    }
    if (confirmLabel) {
      confirmLabel.textContent = qrPaid
        ? `Đã xác nhận thanh toán ${money(grandTotal)}`
        : 'Xác nhận đã thanh toán QR (Sandbox)';
    }
  }

  async function loadQrConfig() {
    try {
      const cfg = await getQrSandboxConfig();
      if (cfg && cfg.bankId && cfg.accountNo) {
        qrConfig = { ...qrConfig, ...cfg };
        updateQrSandboxUI(currentGrandTotal);
      }
    } catch {
      // Dùng cấu hình sandbox mặc định nếu chưa tải được
    }
  }

  // ---------- Chuyển phương thức thanh toán (Chỉ 2 phương thức: QR & Thanh toán trực tiếp) ----------
  function bindPaymentTabs() {
    const tabs = document.querySelectorAll('.payment-tab');
    const panels = document.querySelectorAll('.payment-panel');

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        selectedPayment = tab.getAttribute('data-payment') === 'cod' ? 'cod' : 'qr';

        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });

        panels.forEach((panel) => {
          panel.hidden = panel.getAttribute('data-panel') !== selectedPayment;
        });

        if (selectedPayment === 'qr') {
          updateQrSandboxUI(currentGrandTotal);
        }
        if (window.lucide) lucide.createIcons();
      });
    });

    const confirmQrBtn = $('confirmQrBtn');
    if (confirmQrBtn) {
      confirmQrBtn.addEventListener('click', () => {
        if (currentGrandTotal <= 0) return;
        qrPaid = true;
        qrPaidAmount = currentGrandTotal;
        qrTransactionRef = `QR-SBX-${String(Date.now()).slice(-6)}`;
        updateQrSandboxUI(currentGrandTotal);
        if (window.lucide) lucide.createIcons();
      });
    }
  }

  // ---------- Kiểm tra dữ liệu đầu vào ----------
  function setFieldError(id, msg) {
    const input = $(id);
    const errEl = $(`err-${id}`);
    if (errEl) errEl.textContent = msg || '';
    if (input) {
      const field = input.closest('.field');
      if (field) field.classList.toggle('has-error', Boolean(msg));
    }
  }

  function validateForm() {
    let firstInvalid = null;

    const fail = (id, msg) => {
      setFieldError(id, msg);
      if (!firstInvalid) firstInvalid = $(id);
    };

    const pass = (id) => setFieldError(id, '');

    // 01 Liên lạc
    const email = ($('email').value || '').trim();
    if (!email) {
      fail('email', 'Vui lòng nhập địa chỉ Gmail / Email.');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      fail('email', 'Địa chỉ email chưa đúng định dạng (ví dụ: tenban@gmail.com).');
    } else {
      pass('email');
    }

    // 02 Địa chỉ giao hàng (Tỉnh/TP -> Quận/Huyện lọc khu vực -> Phường/Xã mới sau sáp nhập)
    const requiredText = [
      ['lastName', 'Vui lòng nhập họ và tên đệm.'],
      ['firstName', 'Vui lòng nhập tên người nhận.'],
      ['address', 'Vui lòng nhập số nhà, tên đường.'],
      ['city', 'Vui lòng chọn Tỉnh / Thành phố.'],
      ['district', 'Vui lòng chọn Quận / Huyện.'],
      ['ward', 'Vui lòng chọn Phường / Xã mới.']
    ];
    requiredText.forEach(([id, msg]) => {
      const val = ($(id).value || '').trim();
      if (!val) fail(id, msg);
      else pass(id);
    });

    const phoneDigits = ($('phone').value || '').replace(/\D/g, '');
    if (!phoneDigits) {
      fail('phone', 'Vui lòng nhập số điện thoại.');
    } else if (phoneDigits.length < 9 || phoneDigits.length > 11) {
      fail('phone', 'Số điện thoại không hợp lệ (cần 9–11 chữ số).');
    } else {
      pass('phone');
    }

    if (firstInvalid) {
      firstInvalid.focus();
      firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }
    return true;
  }

  // ---------- Hoàn tất đặt hàng (Chuyển sang bước 3) ----------
  function showConfirmation(order) {
    // Cập nhật stepper -> Bước 3 Hoàn tất
    const steps = document.querySelectorAll('#checkoutStepper .stepper__step');
    if (steps.length >= 3) {
      steps[0].classList.remove('active');
      steps[0].classList.add('done');
      steps[1].classList.remove('active');
      steps[1].classList.add('done');
      const step2Num = steps[1].querySelector('.stepper__number');
      if (step2Num) step2Num.innerHTML = '<i data-lucide="check"></i>';
      steps[2].classList.add('active');
    }

    $('confirmOrderCode').textContent = order.code;
    $('confirmEmail').textContent = order.email;

    const deliveryText =
      order.delivery === 'express'
        ? 'Giao hàng hỏa tốc (50.000₫)'
        : 'Giao hàng tiêu chuẩn (Miễn phí)';

    const paymentText =
      order.payment === 'qr'
        ? 'Thanh toán QR (Sandbox)'
        : 'Thanh toán trực tiếp (COD)';

    const paymentStatusText =
      order.paymentStatus === 'paid'
        ? 'Đã thanh toán'
        : order.paymentStatus === 'refunded'
          ? 'Đã hoàn tiền'
          : 'Chờ thanh toán';

    $('confirmDetails').innerHTML = `
      <div class="confirm-box"><span>Người nhận</span><strong>${esc(order.fullName)} · ${esc(order.phone)}</strong></div>
      <div class="confirm-box"><span>Địa chỉ giao hàng</span><strong>${esc(order.fullAddress)}</strong></div>
      <div class="confirm-box"><span>Phương thức giao hàng</span><strong>${esc(deliveryText)}</strong></div>
      <div class="confirm-box"><span>Phương thức thanh toán</span><strong>${esc(paymentText)}</strong></div>
      <div class="confirm-box"><span>Trạng thái thanh toán</span><strong>${esc(paymentStatusText)}</strong></div>
      <div class="confirm-box"><span>Tổng thanh toán (${order.totalQty} SP)</span><strong>${money(order.total)}</strong></div>`;

    $('checkoutLayout').hidden = true;
    $('orderSuccess').hidden = false;

    if (window.lucide) lucide.createIcons();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openQrModal() {
    const modal = $('qrConfirmModal');
    if (!modal) return;
    const img = $('qrModalImg');
    if (img) img.src = buildVietQrUrl(currentGrandTotal);
    const amt = $('qrModalAmount');
    if (amt) amt.textContent = money(currentGrandTotal);
    const content = $('qrModalContent');
    if (content) content.textContent = qrTransferContent;
    modal.hidden = false;
    if (window.lucide) lucide.createIcons();
  }

  function closeQrModal() {
    const modal = $('qrConfirmModal');
    if (modal) modal.hidden = true;
  }

  async function submitOrderToBackend(isQrPaid) {
    const cart = getCart();
    if (cart.length === 0) return;

    const addressParts = [
      $('address').value.trim(),
      getSelectedLabel('ward'),
      getSelectedLabel('city')
    ].filter(Boolean);

    const placeBtn = $('placeOrderBtn');
    const placeLabel = $('placeOrderLabel');
    const oldLabelText = placeLabel ? placeLabel.textContent : '';

    const payload = {
      email: $('email').value.trim(),
      fullName: `${$('lastName').value.trim()} ${$('firstName').value.trim()}`.trim(),
      phone: $('phone').value.trim(),
      fullAddress: addressParts.join(', '),
      addressNote: $('addressNote').value.trim(),
      delivery: selectedDelivery,
      payment: selectedPayment,
      qrPaid: selectedPayment === 'qr' && Boolean(isQrPaid),
      qrTransferContent: selectedPayment === 'qr' ? qrTransferContent : '',
      qrTransactionRef:
        selectedPayment === 'qr' && isQrPaid
          ? qrTransactionRef || `QR-SBX-${String(Date.now()).slice(-6)}`
          : '',
      items: cart.map((item) => ({
        productId: item.productId || null,
        variantId: item.variantId || null,
        slug: item.slug || '',
        name: item.name,
        colorName: item.colorName || '',
        variantLabel: item.variantLabel || '',
        qty: Number(item.qty) || 1
      }))
    };

    try {
      closeQrModal();
      if (placeBtn) placeBtn.disabled = true;
      if (placeLabel) placeLabel.textContent = 'Đang xử lý đơn hàng...';

      const created = await createOrder(payload);

      const confirmOrder = {
        code: created.code,
        email: created.email,
        fullName: created.customerName,
        phone: created.phone,
        fullAddress: created.address,
        delivery: created.delivery,
        payment: created.payment,
        paymentStatus: created.paymentStatus,
        totalQty: (created.items || []).reduce((s, it) => s + (Number(it.qty) || 0), 0),
        total: created.total
      };

      saveCart([]);
      localStorage.removeItem('lastOrder');
      updateHeaderCartBadge(0);
      showConfirmation(confirmOrder);
    } catch (err) {
      alert(err.message || 'Không thể đặt hàng. Vui lòng thử lại.');
      if (placeBtn) placeBtn.disabled = false;
      if (placeLabel) placeLabel.textContent = oldLabelText;
    }
  }

  // ---------- Gắn sự kiện ----------
  function bindEvents() {
    // Nút tăng / giảm / xóa sản phẩm ở cột phải
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('#checkoutOrderItems [data-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-action');
      const index = parseInt(btn.getAttribute('data-index'), 10);
      if (action === 'increase') changeQty(index, 1);
      else if (action === 'decrease') changeQty(index, -1);
      else if (action === 'remove') removeItem(index);
    });

    // Modal xác nhận QR Sandbox
    $('qrModalClose')?.addEventListener('click', closeQrModal);
    $('qrConfirmModal')?.addEventListener('click', (e) => {
      if (e.target === $('qrConfirmModal')) closeQrModal();
    });
    $('qrModalPaidBtn')?.addEventListener('click', () => {
      qrPaid = true;
      qrPaidAmount = currentGrandTotal;
      qrTransactionRef = `QR-SBX-${String(Date.now()).slice(-6)}`;
      updateQrSandboxUI(currentGrandTotal);
      submitOrderToBackend(true);
    });
    $('qrModalLaterBtn')?.addEventListener('click', () => {
      submitOrderToBackend(false);
    });

    // Tự xóa thông báo lỗi khi người dùng nhập lại
    const form = $('checkoutForm');
    if (form) {
      form.addEventListener('input', (e) => {
        if (e.target && e.target.id) setFieldError(e.target.id, '');
      });
      form.addEventListener('change', (e) => {
        if (e.target && e.target.id) setFieldError(e.target.id, '');
      });

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const cart = getCart();
        if (cart.length === 0) {
          alert('Giỏ hàng của bạn đang trống. Vui lòng thêm sản phẩm trước khi đặt hàng.');
          return;
        }
        if (!validateForm()) return;

        // Nếu chọn thanh toán QR nhưng chưa bấm xác nhận -> mở modal quét QR & xác nhận
        if (selectedPayment === 'qr' && !qrPaid) {
          openQrModal();
          return;
        }

        await submitOrderToBackend(selectedPayment === 'qr' && qrPaid);
      });
    }
  }

  // ---------- Tự động điền thông tin người dùng đã đăng nhập ----------
  function prefillLoggedInUser() {
    const user = getStoredUser();
    if (!user) return;
    if ($('email') && !$('email').value) $('email').value = user.email || '';
    if ($('phone') && !$('phone').value) $('phone').value = user.phone || '';
    if ($('lastName') && !$('lastName').value && user.firstName) $('lastName').value = user.firstName;
    if ($('firstName') && !$('firstName').value && user.lastName) $('firstName').value = user.lastName;
    const banner = document.querySelector('.account-banner');
    if (banner) {
      banner.innerHTML = `<i data-lucide="user-check"></i><span>Đang đặt hàng với tài khoản <strong>${esc(user.fullName)}</strong> (${esc(user.email)})</span>`;
    }
  }

  // ---------- Khởi tạo ----------
  prefillLoggedInUser();
  bindLocationSelectors();
  bindDeliveryOptions();
  bindPaymentTabs();
  bindEvents();
  renderOrderSidebar();
  loadQrConfig();
})();
