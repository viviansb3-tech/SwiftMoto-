# SwiftMoto Express (Pty) Ltd — Enterprise Delivery Platform

> **Company:** SwiftMoto Express (Pty) Ltd (Reg. South Africa)  
> **Headquarters:** Bloemfontein, Free State, South Africa  
> **Primary Database:** Firebase Firestore & Firebase Auth (with PostGIS / PostgreSQL schema alternatives)  
> **Security Baseline:** OWASP ASVS 5.0 Level 2 • POPIA Act 4 of 2013 Compliant • PCI-DSS SAQ-A  
> **UI Design System:** Auros Abyssal Terminal (`#012624` → `#003734`, Matter 500 typography, Aurora gradient CTAs)

---

## 🏗 System Architecture & Technology Stack

- **Frontend:** Next.js / React 18 Mobile-First Progressive Web Application (PWA) with Leaflet spatial radar and role-based views.
- **Database & Auth:** Firebase Firestore (with custom claims RBAC, `firestore.rules` document security, and `storage.rules`) + Supabase PostgreSQL migrations.
- **Backend API:** NestJS modular monolith with OpenAPI / Swagger documentation, class-validator DTOs, and global POPIA exception filters.
- **Order State Machine:** Strict server-enforced state machine (`DRAFT → QUOTED → PAYMENT_PENDING → PAID → DRIVER_ASSIGNED → EN_ROUTE_TO_PICKUP → COLLECTED → IN_TRANSIT → DELIVERED`).
- **Driver Recommendation Engine:** Deterministic, explainable multi-factor scoring algorithm.
- **Spatial Features:** Geohashes & PostGIS polygons for Bloemfontein service zones (`BFN-CBD`, `BFN-UNIV`, `BFN-NORTH`, `BFN-WEST`).

---

## 🚀 Quick Start & Installation

### 1. Prerequisites
- Node.js v20+ & npm
- Firebase CLI (`npm install -g firebase-tools`) or Supabase CLI

### 2. Environment Configuration
```bash
cp .env.example .env
# Fill in your Firebase Project ID and credentials
```

### 3. Deploy Firebase Rules & Seed Data
```bash
# Login to Firebase
firebase login

# Deploy Security Rules & Compound Indexes
firebase deploy --only firestore:rules,firestore:indexes,storage

# Seed Bloemfontein Hubs & Fleet Registry into Firestore
node scripts/seed-firestore.mjs
```

### 4. Install Dependencies & Launch Platform
```bash
npm install
npm run dev
# Web application live on http://127.0.0.1:5173/
```

### 5. Execute Enterprise Automated Test Suite
```bash
node tests/run-tests.mjs
# Expected output: 100% Pass Rate across all 5 phases & Firebase rules
```

---

## 🔐 Security & Role-Based Access Control (RBAC)

1. **Customer (`customer`):** Profile, saved addresses, instant quotes, active order tracking, and loyalty vault.
2. **Driver (`driver`):** Mobile HUD, pre-trip motorcycle roadworthiness checklist, trip navigation, OTP / Photo POD upload, and 75% fee earnings ledger.
3. **Business Merchant (`business_staff` / `business_manager`):** Multi-branch order dispatch, consolidated 30-day tax billing, and bulk scheduling.
4. **Dispatcher (`dispatcher` / `operations_manager`):** Bloemfontein operational radar, live order queue, driver recommendation overrides, and incident handling.
5. **Super Administrator (`super_administrator`):** Immutable audit logs, system rate card configuration, and user role provisioning.

---

## ⚖️ POPIA & Compliance Documentation
- **Consent Tracking:** Every user consent is recorded in `privacy_consents` with timestamp and IP.
- **GPS Privacy:** Precise telemetry is streamed only during active delivery assignments and masked when offline.
- **Audit Immutability:** Sensitive document modifications are locked into `audit_logs` without client deletion capability.
