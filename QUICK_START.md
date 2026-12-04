# 🚀 Helal Store - Quick Start (5 Minutes)

## Prerequisites

- ✅ Node.js v18+ installed
- ✅ npm installed
- ✅ Supabase account (free tier)

---

## Setup Steps

### 1. Install Dependencies
```bash
npm install
cd helal-store && npm install && cd ..
```

### 2. Configure Environment

```bash
cd helal-store
copy .env.local.example .env.local
```

Edit `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
ADMIN_PASSWORD=<your-admin-password>
ADMIN_PHONE=<admin-phone>
JWT_SECRET=your_random_secret_key
```

### 3. Setup Database

1. Open Supabase SQL Editor
2. Run `helal-store/db_schema.sql`
3. Run `helal-store/migration_add_inventory_columns.sql`
4. Run `helal-store/migration_policies.sql`

### 4. Create Storage Bucket

1. Go to Supabase Storage
2. Create bucket: `product-images`
3. Make it public

### 5. Create Admin User

```bash
cd helal-store
npm run setup:db
```

### 6. Start Server

```bash
cd ..
npm run dev
```

### 7. Access Admin

- URL: `http://localhost:3000/admin/login`
- Password: `<your-admin-password>`

---

## ✅ Verification Checklist

- [ ] Dependencies installed
- [ ] `.env.local` configured
- [ ] Database schema applied
- [ ] Storage bucket created
- [ ] Admin user created
- [ ] Server running on port 3000
- [ ] Can login to admin dashboard

---

## 🎯 Quick Tests

### Test 1: Add Product
1. Click "Add Product"
2. Fill form (name, price, stock)
3. Upload image (optional)
4. Save
5. ✅ Product appears in table

### Test 2: Edit Price/Stock
1. Click edit icon
2. Change value
3. Click save
4. ✅ Updates immediately

### Test 3: Bulk Upload
1. Click "Bulk Upload"
2. Select Excel/CSV file
3. ✅ Products imported

### Test 4: OTP Recovery
1. Enter wrong password
2. Click "Forgot Password"
3. Check console for OTP
4. Enter OTP
5. ✅ Logged in

---

## 🐛 Common Issues

**Can't login?**
- Run: `npm run setup:db` in helal-store folder
- Use password: `<your-admin-password>`

**Image upload fails?**
- Create `product-images` bucket
- Make it public

**Rate limited?**
- Wait 30 seconds after 5 failed attempts

---

## 📚 Full Documentation

For detailed information, see:
- **[COMPLETE_GUIDE.md](COMPLETE_GUIDE.md)** - Full implementation guide
- **[helal-store/SETUP.md](helal-store/SETUP.md)** - Detailed setup
- **[SECURITY_ENHANCEMENT_COMPLETE.md](SECURITY_ENHANCEMENT_COMPLETE.md)** - Security details
- **[FLEXIBLE_BULK_UPLOAD_GUIDE.md](FLEXIBLE_BULK_UPLOAD_GUIDE.md)** - Bulk upload guide

---

## 🎉 You're Ready!

Your e-commerce platform is now running with:

✅ Enterprise-grade security  
✅ Advanced inventory management  
✅ Flexible bulk upload  
✅ Real-time analytics  
✅ Modern UI/UX  

**Happy selling! 🛍️**
