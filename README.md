# ROXILER STORE RATING SYSTEM

A complete full-stack web application built for a campus coding challenge that allows users to browse registered stores, submit and modify 1-to-5 star ratings, and view role-specific analytics across **ADMIN**, **USER**, and **STORE_OWNER** roles.

---

## 🌟 Project Overview

The **Roxiler Store Rating System** provides a unified platform where:
- **Normal Users** can register, search for stores by name or address, submit a 1-5 star rating for any store, and modify their existing rating.
- **Store Owners** can log in, view their store's overall performance metrics (average rating, total ratings count), and inspect a detailed breakdown of users who rated their store.
- **System Administrators** can access a central dashboard displaying system metrics (total users, total stores, total ratings), register new users/admins/store owners, create stores, filter and sort listings by multiple parameters, and view detailed user profiles.

---

## 🚀 Tech Stack

- **Frontend**: React.js (v18), Vite, Tailwind CSS, JavaScript, Axios, Lucide React icons
- **Backend**: Node.js, Express.js, JavaScript
- **Database**: PostgreSQL
- **ORM**: Prisma ORM (`@prisma/client`)
- **Authentication**: JWT (JSON Web Tokens), bcryptjs

---

## 🔐 Key Constraints & Rules

1. **Unified Authentication**: Single login endpoint (`/api/auth/login`) for all roles (**ADMIN**, **USER**, **STORE_OWNER**).
2. **One Rating Per Store**: A user can submit only **ONE** rating per store (enforced by database constraint `@@unique([userId, storeId])`).
3. **Rating Range**: Ratings must be integers between **1 and 5**.
4. **Rating Modification**: Users can modify their existing rating at any time.
5. **One Store Per Owner**: One `STORE_OWNER` user can own exactly **one** `Store` (`ownerId` unique constraint).
6. **Password Security**: Passwords are never stored in plain text (hashed using bcrypt with 10 salt rounds) and never exposed in API responses.

---

## 📋 Strict Validation Rules (Frontend & Backend)

| Field | Validation Requirement |
| :--- | :--- |
| **Name** | Minimum **20 characters**, Maximum **60 characters** |
| **Email** | Standard valid email format (e.g. `user@example.com`) |
| **Password** | **8 to 16 characters**, at least 1 **uppercase letter** (`A-Z`), at least 1 **special character** (`!@#$%^&*` etc.) |
| **Address** | Maximum **400 characters** |
| **Rating** | Integer strictly between **1 and 5** |

---

## 👥 Roles & Permissions Matrix

| Feature / Action | Normal User (`USER`) | Store Owner (`STORE_OWNER`) | Admin (`ADMIN`) |
| :--- | :---: | :---: | :---: |
| Register Account | ✅ | ❌ (Created by Admin) | ❌ (Created by Admin) |
| Login / Logout | ✅ | ✅ | ✅ |
| Change Password | ✅ | ✅ | ✅ |
| Browse / Search Stores | ✅ | ❌ | ✅ |
| Submit / Modify Rating (1-5★) | ✅ | ❌ | ❌ |
| View Own Store Average Rating | ❌ | ✅ | ✅ |
| View List of Raters for Store | ❌ | ✅ | ❌ |
| System Stats Dashboard | ❌ | ❌ | ✅ |
| Filter / Sort Users & Stores | ❌ | ❌ | ✅ |
| Create Store / Add Users | ❌ | ❌ | ✅ |

---

## 📁 Folder Structure

```
roxiler-store-rating/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── prisma.js             # Prisma client instance
│   │   ├── controllers/
│   │   │   ├── adminController.js    # Dashboard stats, user & store management
│   │   │   ├── authController.js     # Register, login, change-password, logout
│   │   │   ├── ownerController.js    # Store owner metrics & raters list
│   │   │   ├── ratingController.js   # Submit & modify ratings
│   │   │   └── storeController.js    # Store listings & search
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js     # JWT Bearer token verification
│   │   │   ├── roleMiddleware.js     # Role-based authorization
│   │   │   └── validationMiddleware.js # Input validation middlewares
│   │   ├── routes/
│   │   │   ├── adminRoutes.js
│   │   │   ├── authRoutes.js
│   │   │   ├── ownerRoutes.js
│   │   │   ├── ratingRoutes.js
│   │   │   └── storeRoutes.js
│   │   ├── utils/
│   │   │   └── validators.js         # Centralized validation rules
│   │   └── server.js                 # Express app & central error handler
│   ├── prisma/
│   │   ├── schema.prisma             # PostgreSQL data model schema
│   │   └── seed.js                   # Database seed script
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Alert.jsx             # Status alert messages
│   │   │   ├── LoadingSpinner.jsx    # Loading indicators
│   │   │   ├── Navbar.jsx            # Role-aware top navigation header
│   │   │   ├── ProtectedRoute.jsx    # Route authorization guard
│   │   │   └── StarRating.jsx        # 1-5 clickable/static star rating UI
│   │   ├── context/
│   │   │   └── AuthContext.jsx       # Global Auth state management
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   │   ├── AddStore.jsx
│   │   │   │   ├── AddUser.jsx
│   │   │   │   ├── AdminDashboard.jsx
│   │   │   │   ├── ManageStores.jsx
│   │   │   │   ├── ManageUsers.jsx
│   │   │   │   └── UserDetails.jsx
│   │   │   ├── owner/
│   │   │   │   └── OwnerDashboard.jsx
│   │   │   ├── user/
│   │   │   │   └── UserDashboard.jsx
│   │   │   ├── ChangePassword.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   ├── services/
│   │   │   └── api.js                # Axios HTTP client
│   │   ├── App.jsx
│   │   ├── index.css                 # Tailwind CSS directives
│   │   └── main.jsx
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
├── package.json                      # Root workspace scripts
└── README.md
```

---

## 🛠️ Installation & Setup Guide

### 1. Prerequisites
- **Node.js**: v18.x or higher (`node -v`)
- **NPM**: v9.x or higher (`npm -v`)
- **PostgreSQL**: Running locally on port `5432`

---

### 2. Environment Variables Setup

#### Backend (`backend/.env`)
Create `backend/.env` (or copy from `backend/.env.example`):
```env
DATABASE_URL="postgresql://postgres:YOUR_POSTGRES_PASSWORD@localhost:5432/roxiler_store_rating?schema=public"
JWT_SECRET="YOUR_JWT_SECRET"
```

#### Frontend (`frontend/.env`)
Create `frontend/.env` (or copy from `frontend/.env.example`):
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

### 3. Database Creation & Seeding

1. **Install Backend Dependencies**:
   ```bash
   cd backend
   npm install
   ```

2. **Push Prisma Schema to PostgreSQL**:
   ```bash
   npx prisma db push
   ```

3. **Run Prisma Seed Command**:
   ```bash
   npm run seed
   ```

---

### 4. Running the Application

#### Option A: Start Backend and Frontend in separate terminals

**Terminal 1 (Backend)**:
```bash
cd backend
npm run dev
```
*Backend runs on: `http://localhost:5000`*

**Terminal 2 (Frontend)**:
```bash
cd frontend
npm run dev
```
*Frontend runs on: `http://localhost:5173`*

#### Option B: From Root Directory
```bash
npm run dev:backend   # In terminal 1
npm run dev:frontend  # In terminal 2
```

---

## 🔑 Demo Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **ADMIN** | `admin@roxiler.com` | `Admin@123456` |
| **NORMAL USER 1** | `user1@roxiler.com` | `User@123456` |
| **NORMAL USER 2** | `user2@roxiler.com` | `User@123456` |
| **STORE OWNER** | `owner@roxiler.com` | `Owner@123456` |

*Note: You can click the **Quick Fill Demo Credentials** buttons directly on the Login page to instantly test all 3 roles!*

---

## 🔌 API Endpoints Dictionary

### AUTH
- `POST /api/auth/register` - Register a new normal user
- `POST /api/auth/login` - Login endpoint for all user roles
- `POST /api/auth/change-password` - Change account password (Protected)
- `POST /api/auth/logout` - Logout user (Protected)

### ADMIN
- `GET /api/admin/dashboard` - Get total users, total stores, and total ratings count
- `GET /api/admin/users?search=...&role=...&sortBy=...&sortOrder=...` - List users with filtering & sorting
- `POST /api/admin/users` - Add new user, admin, or store owner
- `GET /api/admin/users/:id` - View user profile details (+ store rating if store owner)
- `GET /api/admin/stores?search=...&sortBy=...&sortOrder=...` - List stores with overall rating
- `POST /api/admin/stores` - Register new store & assign store owner

### STORES (USER)
- `GET /api/stores?search=...&sortBy=...&sortOrder=...` - View registered stores with overall rating & user rating
- `GET /api/stores/:id` - Get store details

### RATINGS (USER)
- `POST /api/stores/:storeId/ratings` - Submit 1-5 star rating for store
- `PUT /api/stores/:storeId/ratings` - Modify existing rating for store

### STORE OWNER
- `GET /api/owner/dashboard` - View owned store details & overall average rating
- `GET /api/owner/ratings` - View list of users who submitted ratings for owner's store

---

## 🖼️ Screenshots Placeholder

- **Login Page**: Features single login form with Quick Fill buttons for Admin, User, and Store Owner.
- **Admin Dashboard**: System cards for Total Users (4), Total Stores (2), Total Ratings (3), with filterable user management tables.
- **Normal User Dashboard**: Store cards with live search, overall average rating display, user rating badge, and interactive star rating modal.
- **Store Owner Dashboard**: Store metric header card and table detailing raters' name, email, address, and submitted rating.

---
## 📸 Application Screenshots

### 👨‍💼 Admin Dashboard

![Admin Dashboard](./screenshots/admin-dashboard.png)

### 👤 Normal User — Store Listings

![Normal User Store Listings](./screenshots/user-store-listings.png)

### 🏪 Store Owner Dashboard

![Store Owner Dashboard](./screenshots/owner-dashboard.png)

---

## 🔮 Future Improvements

1. Real-time rating updates using WebSockets or Server-Sent Events (SSE).
2. Pagination for large user and store listings.
3. User profile avatar image uploads.
4. Export ratings and stores summary reports to CSV/PDF formats.
