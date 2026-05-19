# 🔥 CrowdFund — Reward-Based Crowdfunding Platform

A full-stack crowdfunding platform with reward tiers, gift cards, OTP login, Razorpay payments, and an admin panel. Built with React + Express + MongoDB.

---

## 📁 Final Folder Structure

```
crowdfund/
├── backend/
│   ├── middleware/
│   │   └── auth.js              # JWT protect + adminOnly guards
│   ├── models/
│   │   ├── Campaign.js          # Campaign schema with reward tiers
│   │   ├── Donation.js          # Donation + payment tracking
│   │   └── User.js              # User with tier, gift cards, OTP
│   ├── routes/
│   │   ├── admin.js             # Admin-only: stats, approve/reject
│   │   ├── auth.js              # Register, login, OTP, seed-admin
│   │   ├── campaigns.js         # CRUD campaigns, featured
│   │   ├── donations.js         # User donation history
│   │   ├── payments.js          # Razorpay order + verify + gift card
│   │   └── rewards.js           # Reward tiers info + user gifts
│   ├── utils/
│   │   └── helpers.js           # OTP gen, gift card gen, email util
│   ├── .env                     # Environment variables (configure this)
│   ├── package.json
│   └── server.js                # Express entry point
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   │   ├── admin/
    │   │   │   └── AdminSidebar.jsx
    │   │   ├── common/
    │   │   │   ├── CampaignCard.jsx
    │   │   │   ├── Footer.jsx
    │   │   │   └── Navbar.jsx
    │   │   └── user/
    │   │       └── DonateModal.jsx  # Razorpay + reward tier preview
    │   ├── context/
    │   │   └── AuthContext.jsx      # Global auth state
    │   ├── pages/
    │   │   ├── auth/
    │   │   │   ├── AdminLoginPage.jsx
    │   │   │   ├── LoginPage.jsx    # Password + OTP login modes
    │   │   │   └── RegisterPage.jsx # Register + OTP verify
    │   │   ├── admin/
    │   │   │   ├── AdminDashboard.jsx
    │   │   │   ├── AdminCampaigns.jsx  # Approve/Reject/Feature
    │   │   │   ├── AdminDonations.jsx  # CSV export
    │   │   │   └── AdminUsers.jsx      # Activate/Deactivate
    │   │   ├── user/
    │   │   │   ├── CampaignsPage.jsx   # Browse + filter + search
    │   │   │   ├── CampaignDetailPage.jsx
    │   │   │   ├── CreateCampaignPage.jsx  # 4-step wizard
    │   │   │   ├── DashboardPage.jsx
    │   │   │   └── RewardsPage.jsx     # Gift cards display
    │   │   └── HomePage.jsx            # Landing page
    │   ├── utils/
    │   │   ├── api.js                  # Axios instance with JWT
    │   │   └── helpers.js              # Formatters, constants, demo data
    │   ├── App.jsx                     # Routes + protected routes
    │   ├── index.css                   # Tailwind + custom styles
    │   └── main.jsx
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    └── vite.config.js
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or MongoDB Atlas)
- (Optional) Razorpay account for live payments
- (Optional) Gmail App Password for email OTPs

---

### 1. Clone & Install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

---

### 2. Configure Backend `.env`

Edit `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/crowdfund

# Generate a strong random string:
JWT_SECRET=your_super_secret_key_change_this

# Razorpay (from razorpay.com → Settings → API Keys)
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxx

# Gmail App Password (Google Account → Security → App Passwords)
EMAIL_USER=your@gmail.com
EMAIL_PASS=xxxx xxxx xxxx xxxx

FRONTEND_URL=http://localhost:5173
```

> **Without Razorpay/Email configured**, the app runs in **demo mode**:
> - OTPs are printed to the backend console
> - Payments are simulated (no real money)
> - Gift cards are still issued normally

---

### 3. Start the App

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
# Server starts on http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
# App opens at http://localhost:5173
```

---

### 4. Create Demo Admin Account

Visit in your browser:
```
http://localhost:5173/admin/login
```

Click **"🌱 Seed Demo Admin Account"** button, then login with:
```
Email:    admin@crowdfund.com
Password: Admin@123
```

Or call the API directly:
```bash
curl -X POST http://localhost:5000/api/auth/seed-admin
```

---

## 🎯 User Flows

### Regular User
1. **Register** at `/register` → receive OTP → verify → access dashboard
2. **Browse** campaigns at `/campaigns`
3. **Donate** → Razorpay payment (or demo simulation) → **instant gift card**
4. **Create campaign** at `/create-campaign` → 4-step wizard → pending admin approval
5. **View rewards** at `/rewards` → copy gift card codes

### Admin
1. **Login** at `/admin/login` (separate login page)
2. **Dashboard** → stats overview
3. **Campaigns** → approve / reject / feature / pause campaigns
4. **Users** → view all users, activate/deactivate accounts
5. **Donations** → view all transactions, export CSV

---

## 💰 Reward Tiers

| Tier     | Donation    | Gift Card           |
|----------|-------------|---------------------|
| 🥉 Bronze  | < ₹500      | ₹100 CrowdFund Card |
| 🥈 Silver  | ₹500–₹1,999 | ₹300 Amazon Card    |
| 🥇 Gold    | ₹2,000–₹4,999 | ₹750 Flipkart Card |
| 💎 Platinum | ₹5,000+   | ₹2,000 Premium Voucher |

Gift cards are generated automatically on successful payment and emailed to the user.

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register with email + password |
| POST | `/api/auth/verify-otp` | Verify OTP after registration |
| POST | `/api/auth/login` | Login with password |
| POST | `/api/auth/admin/login` | Admin login |
| POST | `/api/auth/send-otp` | Send OTP to existing user |
| POST | `/api/auth/otp-login` | Login with OTP |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/auth/seed-admin` | Create demo admin |

### Campaigns
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/campaigns` | List approved campaigns |
| GET | `/api/campaigns/featured` | Featured campaigns |
| GET | `/api/campaigns/:id` | Single campaign |
| POST | `/api/campaigns` | Create (auth required) |
| GET | `/api/campaigns/user/my` | My campaigns |

### Payments
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/payments/create-order` | Create Razorpay order |
| POST | `/api/payments/verify` | Verify + issue gift card |

### Admin (admin JWT required)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/stats` | Dashboard stats |
| GET | `/api/admin/campaigns` | All campaigns |
| PATCH | `/api/admin/campaigns/:id/status` | Approve/reject |
| PATCH | `/api/admin/campaigns/:id/feature` | Toggle featured |
| GET | `/api/admin/users` | All users |
| PATCH | `/api/admin/users/:id/status` | Toggle active |
| GET | `/api/admin/donations` | All donations |

---

## 🛠 Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, Vite, Tailwind CSS, React Router v6 |
| Backend | Node.js, Express 4, ES Modules |
| Database | MongoDB + Mongoose |
| Auth | JWT (jsonwebtoken) + bcrypt |
| Payments | Razorpay (demo mode fallback) |
| Email | Nodemailer + Gmail |
| Icons | Lucide React |
| Notifications | React Hot Toast |

---

## 🎨 Pages & Routes

| Route | Access | Description |
|-------|--------|-------------|
| `/` | Public | Home / Landing page |
| `/campaigns` | Public | Browse all campaigns |
| `/campaigns/:id` | Public | Campaign detail + donate |
| `/login` | Guest only | User login (password + OTP) |
| `/register` | Guest only | Registration + OTP verify |
| `/admin/login` | Guest only | Admin-only login |
| `/dashboard` | User | Personal dashboard |
| `/create-campaign` | User | 4-step campaign wizard |
| `/rewards` | User | Gift cards & reward tier |
| `/admin` | Admin | Stats dashboard |
| `/admin/campaigns` | Admin | Approve/reject campaigns |
| `/admin/users` | Admin | User management |
| `/admin/donations` | Admin | All donations + CSV export |

---

## 📝 Demo Credentials

After seeding:
```
Admin Email:    admin@crowdfund.com
Admin Password: Admin@123
Admin URL:      http://localhost:5173/admin/login
```

For demo OTPs, watch the **backend terminal** — OTPs are always logged:
```
📧 OTP for user@example.com: 482910
```
