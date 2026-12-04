# Helal Store - Admin Setup Guide

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd helal-store
npm install
```

### 2. Configure Environment Variables

Copy the example environment file:

```bash
copy .env.local.example .env.local
```

Edit `.env.local` and add your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Admin Configuration
ADMIN_PHONE=<admin-phone>
JWT_SECRET=your_secure_jwt_secret_key_here

# Optional: Twilio SMS (for production)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number
```

### 3. Set Up Database

Run the database schema in your Supabase SQL editor:

```bash
# Copy content from db_schema.sql and run in Supabase
```

### 4. Create Admin User

Run the seed script to create the default admin:

```bash
node scripts/seed-admin.js
```

**Default Admin Credentials:**
- Username: `admin`
- Password: `123456`
- Recovery Phone: `<admin-phone>`

### 5. Start the Server

From the root directory:

```bash
npm run dev
```

Or from the helal-store directory:

```bash
cd helal-store
npm run dev
```

The server will start on **http://localhost:3000**

## 🔐 Admin Features

### 1. Secure Authentication
- Login at `/admin/login`
- Default password: `123456` (hashed with bcrypt)
- Session-based authentication using JWT
- 24-hour session expiration

### 2. Password Recovery (SMS OTP)
- If wrong password is entered, click "Forgot Password"
- OTP is sent to: `<admin-phone>`
- OTP is displayed in server console (for development)
- Valid for 5 minutes

**To enable production SMS:**
1. Sign up for Twilio: https://www.twilio.com/
2. Get your Account SID, Auth Token, and Phone Number
3. Add credentials to `.env.local`
4. Uncomment the Twilio code in `src/app/actions/auth.ts`

### 3. Product Management Dashboard

Access at `/admin/dashboard` after login:

#### View Inventory
- Total products count
- Total stock levels
- Low stock alerts (< 5 items)

#### Add Products
- Click "Add New Product"
- Fill in: Name, Price, Category, Quantity, Description
- Upload product image
- Auto stock status (IN_STOCK / OUT_OF_STOCK)

#### Edit Products
- **Edit Price**: Click edit icon → modify price → save
- **Edit Stock**: Click edit icon → modify quantity → save
- **Update Image**: Hover over image → click edit → upload new image
- **Remove Image**: Click edit on image → click X icon

#### Delete Products
- Click trash icon
- Confirmation dialog appears
- Product removed from database

## 🛠️ Technical Stack

- **Framework**: Next.js 14 (App Router)
- **Database**: Supabase (PostgreSQL)
- **Authentication**: JWT with httpOnly cookies
- **Password Hashing**: bcryptjs
- **UI**: Tailwind CSS + Framer Motion
- **Icons**: Lucide React

## 📁 Project Structure

```
helal-store/
├── src/
│   ├── app/
│   │   ├── actions/
│   │   │   ├── auth.ts          # Login, OTP, logout
│   │   │   └── product.ts       # CRUD operations
│   │   ├── admin/
│   │   │   ├── login/           # Admin login page
│   │   │   └── dashboard/       # Admin dashboard
│   ├── components/
│   │   └── AdminDashboard.tsx   # Main dashboard UI
│   ├── lib/
│   │   └── auth.ts              # JWT session management
│   └── utils/
│       └── supabase/
│           └── client.ts        # Supabase client
├── scripts/
│   └── seed-admin.js            # Admin seeding script
├── db_schema.sql                # Database schema
└── .env.local                   # Environment variables
```

## 🔒 Security Features

1. **Password Hashing**: bcrypt with salt rounds
2. **Session Management**: JWT with 24-hour expiration
3. **HttpOnly Cookies**: Prevents XSS attacks
4. **Server Actions**: All mutations are server-side
5. **Route Protection**: Middleware checks authentication
6. **OTP Recovery**: Time-limited (5 min) one-time passwords

## 📱 SMS Integration (Production)

To enable real SMS for password recovery:

1. Install Twilio SDK (already in dependencies)
2. Configure `.env.local` with Twilio credentials
3. Uncomment Twilio code in `src/app/actions/auth.ts`:

```typescript
const twilioClient = require('twilio')(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

await twilioClient.messages.create({
  body: `Your Helal Store admin recovery code is: ${otp}. Valid for 5 minutes.`,
  from: process.env.TWILIO_PHONE_NUMBER,
  to: adminPhone
});
```

## 🐛 Troubleshooting

### Server exits immediately
- Make sure you're running `npm run dev` from the root directory
- Check that `.env` file has `API_KEY` set
- The root `index.js` will start the Next.js server automatically

### Can't login
- Run `node scripts/seed-admin.js` to create/reset admin
- Check Supabase connection in `.env.local`
- Verify database schema is applied

### Images not uploading
- Create `product-images` bucket in Supabase Storage
- Set bucket to public
- Check storage policies allow uploads

### OTP not working
- Check server console for OTP code (development mode)
- Verify `ADMIN_PHONE` in `.env.local`
- For production, configure Twilio credentials

## 📞 Support

For issues or questions, check:
- Database schema: `db_schema.sql`
- Environment example: `.env.local.example`
- Seed script: `scripts/seed-admin.js`

---

**Happy Selling! 🛍️**
