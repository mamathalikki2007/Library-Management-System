# AuraLib | SaaS-Grade Library Management System (LMS)

[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.4-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![Java](https://img.shields.io/badge/Java-21%20LTS-orange.svg)](https://www.oracle.com/java/)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://react.dev/)
[![Security](https://img.shields.io/badge/Spring%20Security-JWT-red.svg)](https://spring.io/projects/spring-security)

AuraLib is a production-grade, SaaS-quality Library Management System built with a Spring Boot 3 backend, Java 21, Spring Security (JWT), Spring Data JPA, and a React.js frontend styled with a custom Glassmorphism design system, dark/light theme engine, and interactive Chart.js analytics.

---

## 🌟 Key Signature Features

| # | Feature | Technical Implementation |
|---|---|---|
| 1 | **Server QR Code per Book** | ZXing engine streams PNG QR passes containing book metadata and ISBN checkouts. |
| 2 | **Barcode Generation** | ZXing Code128 barcoding for physical shelf tagging and circulation desk scanning. |
| 3 | **AI Recommendation Engine** | Hybrid collaborative filtering algorithm based on student category affinity & co-borrowing history. |
| 4 | **Smart Unified Search** | Multi-field search across Title, Author, ISBN, Publisher, and Category with instant live results. |
| 5 | **Live Availability Indicator** | Dynamic stock badges: 🟢 Available · 🟡 Few Left (&le;2 copies) · 🔴 Out of Stock. |
| 6 | **Reading Progress Tracker** | Interactive slider per active loan tracking page percentage (0% to 100%). |
| 7 | **Wishlist & Favorites** | Optimistic UI toggling with persistent user reading bookmarks. |
| 8 | **Automated Fine Calculator** | Per-day rate calculation ($0.50/day) automatically calculated on return/renew operations. |
| 9 | **Dashboard Analytics** | Chart.js visualizations for monthly circulation trends, category breakdown, and fine metrics. |
| 10 | **Exportable Audit Reports** | Downloadable CSV/Excel reports for borrowing histories and fine revenue statements. |
| 11 | **Dark / Light Glassmorphism Mode** | Translucent blurred cards (`backdrop-filter: blur(16px)`) with persistent theme settings. |
| 12 | **OTP Password Reset** | 6-digit OTP verification workflow for forgot password recovery. |
| 13 | **Library Broadcast Announcements** | Admin-authored announcements dismissible across student dashboards. |
| 14 | **Audit Security Logs** | Full immutable activity trail recording user authentication and book operations. |

---

## 🏗️ System Architecture

```
library-management-system/
├── backend/                  # Spring Boot 3 Maven Application (Java 21)
│   ├── src/main/java/com/smartlibrary/
│   │   ├── config/           # Security, Web/CORS, DataInitializer
│   │   ├── controller/       # REST APIs (/api/v1/...)
│   │   ├── dto/              # Request / Response DTO Envelopes
│   │   ├── entity/           # JPA Entities (User, Book, BorrowRecord, Fine, etc.)
│   │   ├── exception/        # Centralized @RestControllerAdvice Global Handler
│   │   ├── repository/       # Spring Data JPA Repositories
│   │   ├── security/         # JWT Utils, Filter, CustomUserDetails
│   │   ├── service/          # Core Logic, AI Engine, Fine Calculator
│   │   └── util/             # ZXing QR & Barcode Generator
│   ├── src/main/resources/
│   │   ├── application.yml   # H2 / MySQL Configuration
│   │   └── schema-mysql.sql  # Production MySQL 8 Schema Script
│   └── pom.xml
└── frontend/                 # React 18+ Vite Web Application
    ├── src/
    │   ├── assets/styles/    # Glassmorphism Design System CSS
    │   ├── components/       # Reusable UI (Navbar, Sidebar, BookCard, QrModal)
    │   ├── context/          # AuthContext, ThemeContext, ToastContext
    │   ├── pages/            # 17 Responsive Views
    │   └── services/         # Axios API Services with JWT Interceptor
    ├── package.json
    └── vite.config.js
```

---

## 🔑 Pre-Seeded Demo Credentials

The system automatically initializes default accounts and catalog data on launch for instant testing:

| Role | Email | Password | Access Level |
|---|---|---|---|
| **Admin** | `admin@library.com` | `Admin@123` | Statistics Dashboard, Issue/Return Desk, Inventory CRUD, User Approvals, Reports, Announcements |
| **Student** | `student@library.com` | `Student@123` | Catalog Search, Active Loans, Reading Progress Tracker, Wishlist, QR Code Pass |

---

## 🚀 Quick Local Setup Guide

### Prerequisites
- **Java 21 LTS** (or Java 17+)
- **Node.js** (v18+) & **npm**

### Step 1: Start the Backend (Spring Boot 3)
Navigate to the `backend` directory and run:

```bash
cd backend
mvn spring-boot:run
```
> The backend server will start on `http://localhost:8080`.
> - **Swagger OpenAPI UI**: `http://localhost:8080/swagger-ui.html`
> - **H2 Database Console**: `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:mem:librarydb`, User: `sa`, Password: empty)

### Step 2: Start the Frontend (React.js)
Open a separate terminal, navigate to the `frontend` directory and run:

```bash
cd frontend
npm install
npm run dev
```
> The React Vite dev server will start on `http://localhost:3000`.

---

## 📄 License & Documentation
Built for SaaS Library Management System demonstration. All rights reserved.
