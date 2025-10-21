# Backend API - Perfume Management System

Backend API cho hệ thống quản lý nước hoa theo yêu cầu Assignment MERN Stack.

## Khởi Động Nhanh

### 1. Cài đặt
```bash
cd backend
npm install
```

### 2. Tạo file .env
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/perfume_db
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=7d
```

### 3. Seed dữ liệu mẫu
```bash
node scripts/seedData.js
```

Accounts sau khi seed:
- **Admin:** admin@myteam.com / admin123
- **Member 1:** member1@example.com / password123
- **Member 2:** member2@example.com / password123

### 4. Chạy server
```bash
npm run dev
```

Server chạy tại: `http://localhost:5000`

---

## API Endpoints

### Authentication
- `POST /api/auth/register` - Đăng ký
- `POST /api/auth/login` - Đăng nhập
- `GET /api/auth/me` - Thông tin user (Protected)
- `PUT /api/auth/change-password` - Đổi mật khẩu (Protected)

### Brands
- `GET /api/brands` - Danh sách brands (Public)
- `GET /api/brands/:id` - Chi tiết brand (Public)
- `POST /api/brands` - Tạo brand (Admin)
- `PUT /api/brands/:id` - Cập nhật brand (Admin)
- `DELETE /api/brands/:id` - Xóa brand (Admin)

### Perfumes
- `GET /api/perfumes` - Danh sách perfumes với filters (Public)
  - Query params: `search`, `brand`, `targetAudience`, `concentration`, `sortBy`
- `GET /api/perfumes/:id` - Chi tiết perfume (Public)
- `POST /api/perfumes` - Tạo perfume (Admin)
- `PUT /api/perfumes/:id` - Cập nhật perfume (Admin)
- `DELETE /api/perfumes/:id` - Xóa perfume (Admin)

### Comments/Ratings
- `POST /api/perfumes/:id/comments` - Thêm comment (Member)
- `PUT /api/perfumes/:id/comments/:commentId` - Sửa comment (Owner)
- `DELETE /api/perfumes/:id/comments/:commentId` - Xóa comment (Owner)

### Members
- `GET /api/members` - Danh sách members (Admin) **← Collectors endpoint**
- `GET /api/members/:id` - Thông tin member (Protected)
- `PUT /api/members/:id` - Cập nhật profile (Owner only)
- `DELETE /api/members/:id` - Xóa account (Owner only)

---

## Schemas

### Member
```javascript
{
  email: String (required),
  password: String (required, hashed),
  name: String (required),
  YOB: Number (required),
  gender: String (required), // "male", "female"
  isAdmin: Boolean (default: false)
}
```

### Brand
```javascript
{
  brandName: String
}
```

### Perfume
```javascript
{
  perfumeName: String (required),
  uri: String (required),
  price: Number (required),
  concentration: String (required), // Extrait, EDP, EDT, EDC, Cologne
  description: String (required),
  ingredients: String (required),
  volume: Number (required),
  targetAudience: String (required), // male, female, unisex
  comments: [CommentSchema],
  brand: ObjectId (ref: Brand, required)
}
```

### Comment (Embedded)
```javascript
{
  rating: Number (required, min: 1, max: 3),
  content: String (required),
  author: ObjectId (ref: Members, required)
}
```

---

## Examples

### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "Nguyen Van A",
  "YOB": 1995,
  "gender": "male"
}
```

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@myteam.com",
  "password": "admin123"
}
```

### Create Perfume (Admin)
```http
POST /api/perfumes
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "perfumeName": "Bleu de Chanel",
  "uri": "https://example.com/image.jpg",
  "price": 3500000,
  "concentration": "EDP",
  "description": "A woody aromatic fragrance",
  "ingredients": "Citrus, Labdanum, Sandalwood",
  "volume": 100,
  "targetAudience": "male",
  "brand": "brandId"
}
```

### Add Comment (Member)
```http
POST /api/perfumes/:id/comments
Authorization: Bearer {token}
Content-Type: application/json

{
  "rating": 3,
  "content": "Amazing perfume!"
}
```

### Search & Filter Perfumes
```http
GET /api/perfumes?search=chanel&targetAudience=male&concentration=EDP&sortBy=price-asc
```

---

## Authorization Rules

### Public (Không cần đăng nhập):
- GET perfumes, brands

### Member (Cần đăng nhập):
- GET /api/auth/me
- PUT /api/auth/change-password
- POST /api/perfumes/:id/comments
- PUT/DELETE own comments
- PUT/DELETE own profile

### Admin Only:
- GET /api/members (Collectors)
- POST/PUT/DELETE brands
- POST/PUT/DELETE perfumes

### Đặc Biệt:
- ❌ Admin **KHÔNG thể** edit/delete profile của members khác
- ✅ Chỉ owner mới có thể edit/delete profile của mình
- ✅ Mỗi member chỉ comment 1 lần cho 1 perfume
- ✅ Rating: 1-3 sao (không phải 1-5)

---

## Features

- ✅ Password hashing với bcrypt
- ✅ JWT authentication
- ✅ Role-based authorization (Public, Member, Admin, Owner)
- ✅ Mongoose population (brands, authors)
- ✅ Search & Filter perfumes
- ✅ One comment per perfume restriction
- ✅ Cascading delete protection
- ✅ Schema 100% match với ASS_EJS

---

## Test API

```bash
# Health check
curl http://localhost:5000/api/health

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@myteam.com","password":"admin123"}'

# Get perfumes
curl http://localhost:5000/api/perfumes
```

---

## Notes

- Đảm bảo MongoDB đang chạy
- Password tối thiểu 6 ký tự
- Rating: 1-3 sao
- Gender: "male" hoặc "female"
- Token expire: 7 ngày (default)
