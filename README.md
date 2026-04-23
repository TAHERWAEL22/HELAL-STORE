# 🛍️ Helal Store - Modern E-Commerce Platform

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fyour-username%2Fhelal-store)

A high-performance, secure e-commerce solution built with **Next.js 14**, **Supabase**, and **Tailwind CSS**. Designed for speed, security, and ease of use.

## 🚀 Key Features

### 🛒 Real-time Orders
- **Instant Notifications:** Visual and sound alerts for new orders.
- **Live Sync:** Real-time updates across the dashboard using Supabase Realtime.
- **Status Tracking:** Seamlessly move orders through Pending, Preparing, Shipped, and Delivered stages.

### 🔐 Secure Admin Dashboard
- **Enterprise-Grade Security:** Protection against timing attacks and brute force.
- **Advanced Inventory:** Track initial stock, current stock, and sold quantities with real-time updates.
- **Analytics:** At-a-glance metrics for inventory value, stock usage, and sales performance.

### 📤 AI-powered Flexible Bulk Upload
- **Smart Mapping:** Intelligently maps column headers in both English and Arabic.
- **Multi-Format Support:** Upload Excel (.xlsx) and CSV files effortlessly.
- **Data Sanitization:** Automatically cleans price and quantity data, handling currency symbols and extra spaces.

## 🛠️ Tech Stack

- **Framework:** [Next.js 14 (App Router)](https://nextjs.org/)
- **Database & Auth:** [Supabase](https://supabase.com/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Animations:** [Framer Motion](https://www.framer.com/motion/)
- **Icons:** [Lucide React](https://lucide.dev/)

## 🚦 Getting Started

### 1. Prerequisites
- Node.js 18+
- A Supabase Project

### 2. Installation
```bash
git clone https://github.com/your-username/helal-store.git
cd helal-store
npm install
cd helal-store && npm install
```

### 3. Environment Setup
Copy the example environment file and fill in your credentials:
```bash
cp .env.example .env.local
# Also in the app directory
cp helal-store/.env.local.example helal-store/.env.local
```

### 4. Database Setup
Run the setup script to initialize your database and create the admin user:
```bash
cd helal-store
npm run setup:db
```

### 5. Run Development
```bash
npm run dev
```

## 📦 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel.
2. Set the **Root Directory** to `helal-store`.
3. Add the environment variables from your `.env.local` to Vercel Project Settings.
4. Deploy!

## 🔒 Security Best Practices
- **Environment Variables:** All secrets are stored in `.env` files and excluded from version control.
- **Rate Limiting:** Protects admin login from brute-force attacks.
- **Constant-Time Comparison:** Prevents timing-based side-channel attacks.
- **Input Sanitization:** All user inputs are sanitized before processing.

---

Built with ❤️ by [Your Name/Company]
