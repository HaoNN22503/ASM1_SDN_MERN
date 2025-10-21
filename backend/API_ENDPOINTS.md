# API Endpoints - Perfume Management System

Base URL: `http://localhost:3000/api`

---

## 🔐 Authentication Routes

### Register
```
POST /api/auth/register
```
**Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "Nguyen Van A",
  "YOB": 1995,
  "gender": "male"
}
```

### Login
```
POST /api/auth/login
```
**Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```
**Response:** Returns token

### Get Current User
```
GET /api/auth/me
Authorization: Bearer {token}
```

### Change Password
```
PUT /api/auth/change-password
Authorization: Bearer {token}
```
**Body:**
```json
{
  "currentPassword": "oldpassword",
  "newPassword": "newpassword"
}
```

---

## 🏷️ Brand Routes

### Get All Brands (Public)
```
GET /api/brands
```

### Get Brand by ID (Public)
```
GET /api/brands/:id
```

### Create Brand (Admin Only)
```
POST /api/brands
Authorization: Bearer {admin_token}
```
**Body:**
```json
{
  "brandName": "Chanel"
}
```

### Update Brand (Admin Only)
```
PUT /api/brands/:id
Authorization: Bearer {admin_token}
```
**Body:**
```json
{
  "brandName": "Chanel Paris"
}
```

### Delete Brand (Admin Only)
```
DELETE /api/brands/:id
Authorization: Bearer {admin_token}
```

---

## 🌸 Perfume Routes

### Get All Perfumes (Public)
```
GET /api/perfumes
```
**Query Parameters:**
- `search` - Tìm theo tên
- `brand` - Lọc theo brand ID
- `targetAudience` - Lọc theo đối tượng (male/female/unisex)
- `concentration` - Lọc theo nồng độ (Extrait/EDP/EDT/EDC/Cologne)
- `sortBy` - Sắp xếp (price-asc/price-desc/name-asc/name-desc)

**Examples:**
```
GET /api/perfumes?search=chanel
GET /api/perfumes?brand=brandId&targetAudience=male
GET /api/perfumes?concentration=Extrait&sortBy=price-asc
GET /api/perfumes?search=rose&targetAudience=female&sortBy=price-desc
```

### Get Perfume by ID (Public)
```
GET /api/perfumes/:id
```

### Create Perfume (Admin Only)
```
POST /api/perfumes
Authorization: Bearer {admin_token}
```
**Body:**
```json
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

### Update Perfume (Admin Only)
```
PUT /api/perfumes/:id
Authorization: Bearer {admin_token}
```
**Body:** (các field muốn update)
```json
{
  "price": 4000000,
  "volume": 150
}
```

### Delete Perfume (Admin Only)
```
DELETE /api/perfumes/:id
Authorization: Bearer {admin_token}
```

---

## 💬 Comment/Rating Routes

### Add Comment (Member Only)
```
POST /api/perfumes/:id/comments
Authorization: Bearer {token}
```
**Body:**
```json
{
  "rating": 3,
  "content": "Amazing perfume!"
}
```
**Lưu ý:** Mỗi member chỉ comment 1 lần cho 1 perfume. Rating: 1-3 sao.

### Update Own Comment
```
PUT /api/perfumes/:id/comments/:commentId
Authorization: Bearer {token}
```
**Body:**
```json
{
  "rating": 2,
  "content": "Updated review"
}
```

### Delete Own Comment
```
DELETE /api/perfumes/:id/comments/:commentId
Authorization: Bearer {token}
```

---

## 👥 Member Routes

### Get All Members (Admin Only - Collectors Endpoint)
```
GET /api/members
Authorization: Bearer {admin_token}
```

### Get Member by ID
```
GET /api/members/:id
Authorization: Bearer {token}
```

### Update Own Profile (Owner Only)
```
PUT /api/members/:id
Authorization: Bearer {token}
```
**Body:**
```json
{
  "name": "New Name",
  "YOB": 1996,
  "gender": "female"
}
```
**Lưu ý:** Chỉ owner mới có thể update. Admin KHÔNG thể update profile của members khác.

### Delete Own Account (Owner Only)
```
DELETE /api/members/:id
Authorization: Bearer {token}
```
**Lưu ý:** Chỉ owner mới có thể delete. Admin KHÔNG thể delete account của members khác.

---

## 🏥 Health Check

### Health Check
```
GET /api/health
```
**Response:**
```json
{
  "status": "OK",
  "message": "Server is running"
}
```

---

## 📊 Tổng Hợp Endpoints

### Public Routes (Không cần token)
- `GET /api/perfumes` - Xem danh sách perfumes
- `GET /api/perfumes/:id` - Xem chi tiết perfume
- `GET /api/brands` - Xem danh sách brands
- `GET /api/brands/:id` - Xem chi tiết brand
- `POST /api/auth/register` - Đăng ký
- `POST /api/auth/login` - Đăng nhập
- `GET /api/health` - Health check

### Member Routes (Cần login)
- `GET /api/auth/me` - Xem thông tin của mình
- `PUT /api/auth/change-password` - Đổi mật khẩu
- `POST /api/perfumes/:id/comments` - Thêm comment
- `PUT /api/perfumes/:id/comments/:commentId` - Sửa comment của mình
- `DELETE /api/perfumes/:id/comments/:commentId` - Xóa comment của mình
- `GET /api/members/:id` - Xem thông tin member
- `PUT /api/members/:id` - Sửa profile của mình (owner only)
- `DELETE /api/members/:id` - Xóa account của mình (owner only)

### Admin Only Routes
- `GET /api/members` - Xem tất cả members (Collectors)
- `POST /api/brands` - Tạo brand
- `PUT /api/brands/:id` - Sửa brand
- `DELETE /api/brands/:id` - Xóa brand
- `POST /api/perfumes` - Tạo perfume
- `PUT /api/perfumes/:id` - Sửa perfume
- `DELETE /api/perfumes/:id` - Xóa perfume

---

## 🔑 Authentication Header

Tất cả protected routes cần header:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 📝 Response Format

### Success Response
```json
{
  "success": true,
  "message": "Optional message",
  "data": { ... },
  "count": 10
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "error": "Detailed error"
}
```

---

## 🎯 HTTP Status Codes

- `200` - OK
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (chưa login hoặc token invalid)
- `403` - Forbidden (không có quyền)
- `404` - Not Found
- `500` - Internal Server Error

---

## 🧪 Test Accounts

Sau khi chạy `node scripts/seedData.js`:

- **Admin:** admin@myteam.com / admin123
- **Member 1:** member1@example.com / password123
- **Member 2:** member2@example.com / password123

---

## 📌 Lưu Ý Quan Trọng

1. **Rating:** 1-3 sao (không phải 1-5)
2. **Gender:** "male" hoặc "female" (String, không phải Boolean)
3. **One Comment Per Perfume:** Mỗi member chỉ comment 1 lần cho 1 perfume
4. **Owner-only Updates:** Admin KHÔNG thể edit/delete profile của members
5. **Cascading Protection:** Không thể xóa brand đang được sử dụng bởi perfumes
6. **Token Expiry:** Token hết hạn sau 7 ngày (default)

---

**Total Endpoints:** 21 endpoints

**Happy Testing!** 🚀

