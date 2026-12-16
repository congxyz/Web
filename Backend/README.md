# CTTSHOP Backend (Express.js + PostgreSQL + JWT + Bcrypt)

## 1. Kiến trúc Express Pipeline
Request đi qua pipeline chuẩn theo đúng thứ tự:
1. `helmet` — HTTP security headers
2. `cors` — Cho phép Frontend gọi API (hỗ trợ cả Live Server và Express static)
3. `express.json` & `express.urlencoded` — Parse payload
4. `requestLogger` — Ghi log method, URL, status code, thời gian xử lý và user/role
5. Static Frontend (`/Frontend`)
6. Domain Routers + Route-level Middlewares (`rateLimit`, `authenticate` JWT, `authorize` role, `validate*`):
   - `/api/users` (alias `/api/auth`) — Đăng ký, đăng nhập (Bcrypt + JWT), hồ sơ, đổi mật khẩu, sổ địa chỉ, yêu thích, quản trị khách hàng
   - `/api/smartphones` — Quản lý điện thoại & các phiên bản biến thể (màu sắc × dung lượng với giá & tồn kho riêng)
   - `/api/laptops` — Quản lý laptop & các phiên bản biến thể (màu sắc × cấu hình RAM/SSD với giá & tồn kho riêng)
   - `/api/products` — Tra cứu hợp nhất sản phẩm (trang chi tiết & quản trị sản phẩm)
   - `/api/orders` — Đặt hàng giao dịch (trừ tồn kho biến thể), lịch sử đơn, hủy đơn (hoàn kho), ghi chú shipper, thống kê tổng quan & quản trị đơn hàng
7. `notFoundHandler` — Xử lý 404 cho các API không tồn tại
8. `errorHandler` — Xử lý lỗi tập trung (AppError, PostgreSQL error codes, JWT errors)

## 2. Cấu trúc Database PostgreSQL (`src/database/schema.sql`)
- `users`: Lưu `password_hash` đã mã hóa bằng **Bcrypt** (`bcryptjs`), phân quyền `role` (`customer`, `admin`, `shipper`)
- `user_addresses`, `wishlists`
- `products`: Thông tin chung của Smartphone (`category = 'phone'`) & Laptop (`category = 'laptop'`)
- `product_variants`: Lưu **từng tổ hợp `(color_name, variant_label / storage / ram)`** với `list_price`, `sale_price`, `stock`, `sku`, `image_url` riêng biệt — đáp ứng yêu cầu mỗi màu và dung lượng/cấu hình có giá khác nhau
- `orders`, `order_items`, `shipper_comments`

## 3. Hướng dẫn chạy
1. Cập nhật thông tin PostgreSQL trong `Backend/.env` (mặc định `DB_PORT=5000`, `DB_NAME=CTTSHOP`, Express chạy ở `PORT=3000`).
2. Cài dependencies:
   ```bash
   cd Backend
   npm install
   ```
3. Khởi tạo bảng & nạp toàn bộ dữ liệu sản phẩm (19 điện thoại + 13 laptop + đầy đủ biến thể màu/dung lượng, tài khoản mẫu, đơn hàng mẫu):
   ```bash
   npm run db:seed
   ```
4. Chạy server:
   ```bash
   npm run dev
   ```
5. Truy cập web tại `http://localhost:3000/Frontend/index.html` (hoặc mở qua VS Code Live Server).

## 4. Tài khoản mẫu đã seed (mật khẩu đã hash Bcrypt trong PostgreSQL)
- **Admin**: `admin@cttshop.vn` / `Admin@123`
- **Khách hàng**: `minhanh@gmail.com` / `Customer@123`
