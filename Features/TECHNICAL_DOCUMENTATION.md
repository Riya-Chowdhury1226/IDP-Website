# EduBridge BD — Comprehensive Technical Documentation

> **Version:** 1.0  
> **Last Updated:** February 18, 2026  
> **Scope:** Full-stack analysis of the EduBridge BD (IDP Education Platform)  
> **Stack:** PHP 7+/8+ · MySQL · Vanilla JS · XAMPP · PDO · PHPMailer (optional)

---

## Table of Contents

1. [Database Responsibility](#1-database-responsibility)
2. [Authentication & Authorization](#2-authentication--authorization)
3. [Payment Data Handling](#3-payment-data-handling)
4. [Current Data Saving & Update Mechanism](#4-current-data-saving--update-mechanism)
5. [Real-Time Update Validation](#5-real-time-update-validation)
6. [Data Update Flow](#6-data-update-flow)
7. [Issues, Anomalies & Gaps](#7-issues-anomalies--gaps)
8. [Required Corrections & Improvements](#8-required-corrections--improvements)
9. [Recommended Architecture & Fix Plan](#9-recommended-architecture--fix-plan)

---

## 1. Database Responsibility

### 1.1 Files That Directly Interact With the Database

| File | Database Access Method | Tables Accessed |
|------|------------------------|-----------------|
| `includes/auth.php` — `Database` class | PDO Singleton | Provides the connection; does not query directly |
| `includes/auth.php` — `Auth` class | PDO prepared statements | `users`, `user_sessions`, `email_verification_tokens`, `password_reset_tokens`, `activity_logs` |
| `includes/auth.php` — `FormHandler` class | PDO prepared statements | `consultation_requests`, `course_inquiries`, `contact_submissions`, `newsletter_subscribers` |
| `includes/payment.php` — `Payment` class | PDO prepared statements | `payment_records`, `course_enrollments`, `courses`, `users` |
| `api/api.php` | PDO prepared statements | `consultation_requests`, `newsletter_subscribers` |
| `api/applications.php` | PDO prepared statements | `applications` |
| `api/auth_api.php` | Via `Auth` + `FormHandler` | (delegates — see above) |
| `api/course_actions.php` | PDO prepared statements | `course_enrollments`, `user_wishlist` |
| `api/courses.php` | PDO prepared statements | `universities`, `university_courses` |
| `api/dashboard.php` | PDO prepared statements | `applications`, `course_enrollments`, `users` |
| `api/get_wishlist.php` | PDO prepared statements | `user_wishlist` |
| `api/ielts.php` | PDO prepared statements | `ielts_test_centers`, `ielts_test_dates` |
| `api/payment_api.php` | PDO prepared statements + DDL | `courses`, `payment_records`, `course_enrollments`, `user_wishlist` |
| `api/payment.php` | Via `Payment` class | (delegates — see above) |
| `api/profile.php` | PDO prepared statements | `users`, `applications`, `course_enrollments`, `education_history`, `study_preferences`, `user_documents`, `activity_logs` |
| `api/seed_courses.php` | PDO prepared statements | `courses` |
| `api/setup.php` | Raw PDO exec (DDL) | All tables (creation from `schema.sql`) |
| `api/universities.php` | PDO prepared statements | `universities`, `university_courses` |
| `api/check_users.php` | PDO query (no params) | `users` |
| `api/check_auth_status.php` | Via `Auth` class | `users`, `user_sessions` |
| `api/test_db.php` | PDO + DDL | `users`, `payment_records`, `course_enrollments` |
| `api/update_users_verification.php` | PDO prepared statements | `users` |

### 1.2 CRUD Operations by Table

| Table | Create | Read | Update | Delete | Primary Files |
|-------|--------|------|--------|--------|---------------|
| `users` | `Auth::register` | `Auth::login`, `Auth::getCurrentUser`, `profile.php`, `dashboard.php`, `check_users.php` | `Auth::resetPassword`, `Auth::verifyEmail`, `profile.php` | — | `includes/auth.php`, `api/profile.php` |
| `user_sessions` | `Auth::createSession` | `Auth::getCurrentUser` | — | `Auth::logout` | `includes/auth.php` |
| `email_verification_tokens` | `Auth::register` | `Auth::verifyEmail` | — | `Auth::verifyEmail` | `includes/auth.php` |
| `password_reset_tokens` | `Auth::requestPasswordReset` | `Auth::resetPassword` | — | `Auth::resetPassword` | `includes/auth.php` |
| `applications` | `applications.php` (POST) | `applications.php` (GET), `dashboard.php`, `profile.php` | `applications.php` (PUT) | `applications.php` (DELETE) | `api/applications.php` |
| `course_enrollments` | `payment_api.php`, `Payment::createPayment` | `course_actions.php`, `payment_api.php`, `dashboard.php` | `Payment::updatePaymentStatus` | `payment_api.php` (unenroll), `course_actions.php` | `api/payment_api.php`, `includes/payment.php` |
| `payment_records` | `Payment::createPayment`, `payment_api.php` | `Payment::getPayment`, `Payment::getUserPayments`, `test_db.php` | `Payment::updatePaymentStatus` | `payment_api.php` (removeEnrollment) | `includes/payment.php`, `api/payment_api.php` |
| `user_wishlist` | `course_actions.php` | `get_wishlist.php`, `course_actions.php` | `payment_api.php` (mark purchased) | `course_actions.php` | `api/course_actions.php` |
| `courses` | `seed_courses.php`, `payment_api.php` (DDL) | `payment_api.php`, `Payment` class (JOIN) | — | — | `api/seed_courses.php`, `api/payment_api.php` |
| `universities` | `sample_data.sql` | `courses.php`, `universities.php` | — | — | `api/courses.php`, `api/universities.php` |
| `university_courses` | `sample_data.sql` | `courses.php`, `universities.php` | — | — | `api/courses.php`, `api/universities.php` |
| `consultation_requests` | `FormHandler`, `api.php` | `setup.php` (count) | — | — | `includes/auth.php`, `api/api.php` |
| `newsletter_subscribers` | `FormHandler`, `api.php` | — | `api.php` (upsert) | — | `includes/auth.php`, `api/api.php` |
| `course_inquiries` | `FormHandler` | — | — | — | `includes/auth.php` |
| `contact_submissions` | `FormHandler` | — | — | — | `includes/auth.php` |
| `education_history` | `profile.php` | `profile.php` | `profile.php` | `profile.php` | `api/profile.php` |
| `study_preferences` | `profile.php` | `profile.php` | `profile.php` | — | `api/profile.php` |
| `user_documents` | `profile.php` | `profile.php` | — | `profile.php` | `api/profile.php` |
| `activity_logs` | `Auth::logActivity`, `profile.php` | — | — | — | `includes/auth.php`, `api/profile.php` |
| `ielts_test_centers` | `sample_data.sql` | `ielts.php` | — | — | `api/ielts.php` |
| `ielts_test_dates` | `sample_data.sql` | `ielts.php` | — | — | `api/ielts.php` |
| `cost_calculations` | — (schema only) | — | — | — | Not used in current code |
| `testimonials` | `sample_data.sql` | — | — | — | Not used in PHP code |
| `blog_posts` | `sample_data.sql` (schema only) | — | — | — | Not used in PHP code |

### 1.3 Data Storage Architecture

```
┌─────────────┐       ┌──────────────────┐       ┌──────────────┐
│  Frontend   │──────▶│   PHP API Layer  │──────▶│  MySQL (PDO) │
│  (HTML/JS)  │ fetch │  api/*.php       │ query │  via Database│
│             │◀──────│  includes/*.php   │◀──────│  Singleton   │
└─────────────┘  JSON └──────────────────┘result └──────────────┘
```

**Connection details (hardcoded in `includes/auth.php`):**
- Host: `localhost`
- Port: `3306`
- Database: `idp_database`
- User: `root`
- Password: (empty)
- Charset: `utf8mb4`
- Driver: PDO with `ERRMODE_EXCEPTION`, `ATTR_EMULATE_PREPARES = false`

### 1.4 Tight Coupling & Improper Access Patterns

| Issue | Description | Severity |
|-------|-------------|----------|
| **Database class embedded in auth.php** | The `Database` singleton is defined inside `includes/auth.php` alongside `Auth` and `FormHandler`. Every file needing DB access must `require auth.php`, pulling in unrelated auth logic. | Medium |
| **Inconsistent DB inclusion** | Some files include `../includes/auth.php`, others `../includes/db.php` (may not exist), creating fragile cross-dependencies. | High |
| **DDL in API runtime** | `api/payment_api.php` runs `CREATE TABLE IF NOT EXISTS` on every request to ensure tables exist, coupling schema management to request processing. | High |
| **Global state** | `api/api.php` uses `global $db_config` for connection parameters instead of the `Database` singleton, creating a parallel DB access path. | Medium |
| **Two unlinked course systems** | `courses` table (used by payments) and `university_courses` table (used by course catalog) are completely separate entities with no FK or data relationship, despite representing the same concept. | Critical |
| **Duplicate Payment APIs** | `api/payment.php` (delegates to `Payment` class) and `api/payment_api.php` (standalone logic) both handle payments with different implementations, different table schemas, and different validation rules. Frontend calls both. | Critical |

---

## 2. Authentication & Authorization

### 2.1 Authentication Method

The system uses **cookie-based session token authentication** (not PHP native sessions, not JWT):

```
┌──────────┐  POST /auth_api.php?action=login   ┌──────────┐
│  Browser │ ──────────────────────────────────▶  │  Server  │
│          │  {email, password, remember_me}      │          │
│          │                                      │ 1. Verify│
│          │  Set-Cookie: session_token=<64hex>   │    creds │
│          │ ◀──────────────────────────────────  │ 2. Create│
│          │  + JSON {user data}                  │    token │
│          │                                      │ 3. Store │
│          │                                      │    in DB │
└──────────┘                                      └──────────┘
```

**Token generation:** `bin2hex(random_bytes(32))` → 64-character hex string  
**Storage:** `user_sessions` table with `user_id`, `session_token`, `expires_at`  
**Cookie parameters:**
- `httponly: true` (prevents JavaScript access)
- `samesite: Lax` (allows top-level navigation)
- `secure: isset($_SERVER['HTTPS'])` (conditional — HTTP in dev)
- `path: /`
- Expiry: 24 hours default, 30 days with "remember me"

**Session validation flow (on each authenticated request):**
1. Read `session_token` cookie from `$_COOKIE`
2. Query `user_sessions` JOIN `users` WHERE `token = ? AND expires_at > NOW()`
3. If valid → return user data (minus `password_hash`)
4. If invalid → return `null` (caller decides HTTP status)

### 2.2 Endpoints Requiring Authentication

| Endpoint | Auth Required | Auth Check Method |
|----------|---------------|-------------------|
| `auth_api.php?action=login` | No | — |
| `auth_api.php?action=register` | No | — |
| `auth_api.php?action=current_user` | Yes (soft) | `Auth::getCurrentUser()` — returns error status but HTTP 200 |
| `auth_api.php?action=logout` | Yes | `Auth::logout()` — clears session if token exists |
| `auth_api.php?action=forgot_password` | No | — |
| `auth_api.php?action=reset_password` | No | Token-based |
| `applications.php` (all methods) | **Yes** | `Auth::getCurrentUser()` → 401 |
| `course_actions.php` (all actions) | **Yes** | `Auth::getCurrentUser()` → error (HTTP 200) |
| `dashboard.php` | **Yes** | `Auth::getCurrentUser()` → 401 |
| `get_wishlist.php` | **Yes** | `Auth::getCurrentUser()` → error (HTTP 200) |
| `payment.php` (POST) | **Yes** | `Auth::getCurrentUser()` → 401 |
| `payment_api.php` (mutations) | **Yes** | `Auth::getCurrentUser()` → 401 |
| `profile.php` (all actions) | **Yes** | `Auth::getCurrentUser()` → 401 |
| `api.php` (all endpoints) | **No** | None — all public |
| `courses.php` | **No** | None — public catalog |
| `universities.php` | **No** | None — public catalog |
| `ielts.php` | **No** | None — public data |
| `check_users.php` | **No** | ⚠ None — dumps user PII |
| `check_auth_status.php` | **No** | ⚠ None — leaks session tokens |
| `seed_courses.php` | **No** | ⚠ None — runs DDL |
| `setup.php` | **No** | ⚠ None — recreates database |
| `test_db.php` | **No** | ⚠ None — dumps payment/enrollment data |
| `update_users_verification.php` | **No** | ⚠ None — mass-updates all users |

### 2.3 Role-Based Access Control

**There is NO role-based access control.** The `users` table has no `role` column. There is no distinction between:
- Student accounts
- Admin accounts
- Counselor accounts

All authenticated users have identical permissions. There are no admin panels, moderator views, or privilege escalation checks anywhere in the codebase.

### 2.4 Missing / Inconsistent Authorization

| Gap | Description | Risk |
|-----|-------------|------|
| **No CSRF protection** | No CSRF tokens in any form or API call. All mutations rely solely on session cookies. | High — CSRF attacks can perform actions on behalf of logged-in users |
| **No brute-force protection** | No login attempt limiting, no account lockout, no CAPTCHA | High — credential stuffing attacks possible |
| **Admin scripts unprotected** | `setup.php`, `check_users.php`, `test_db.php`, `seed_courses.php`, `update_users_verification.php` have zero access control | Critical — anyone can recreate DB, dump PII, or elevate accounts |
| **Inconsistent HTTP status on auth failure** | `course_actions.php` and `get_wishlist.php` return HTTP 200 with `status: 'error'` on auth failure instead of 401 | Medium — clients must parse body, not status code |
| **`current_user` returns 200 on failure** | `handleCurrentUser()` returns HTTP 200 with `status='error'` when not authenticated | Medium — frontend relies on body parsing |
| **Session token leakage** | `check_auth_status.php` includes `$_COOKIE['session_token']` in its JSON response body | High — XSS can read tokens from API response |
| **Email verification disabled** | `Auth::login()` has the email verification check commented out, allowing unverified users to log in | Low — depends on business requirement |
| **CORS wildcard with credentials** | `Access-Control-Allow-Origin: *` combined with cookie-based auth (`credentials: 'include'`) across most APIs | High — though browsers block credentials with wildcard, it indicates security model confusion |

### 2.5 Frontend Authentication Handling

**Login flow (client-side):**
1. User submits form → JS collects fields via `FormData` → `Object.fromEntries()`
2. `fetch('../api/auth_api.php?action=login', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(data), credentials:'include'})`
3. On success → `localStorage.setItem('user', JSON.stringify(response.data.user))` → redirect to `dashboard.html`

**Session persistence (client-side):**
- `HeaderManager.checkAuthStatus()` reads `localStorage('user')` for instant UI render (anti-flicker)
- Then validates server-side via `GET auth_api.php?action=current_user`
- If server says invalid → clears localStorage → shows logged-out UI

**Logout problem — 6+ implementations exist:**

| File | Method | Issues |
|------|--------|--------|
| `auth-manager.js` | POST | Clears `user`, `idp-user-progress`, `idp-wishlist` |
| `header-manager.js` | POST | Clears `user`, redirects to `login.html` |
| `logout-manager.js` | **GET** (wrong) | Includes confirm dialog, force-logout |
| `dashboard.js` | POST | Own implementation |
| `profile.js` | POST | Own implementation |
| `applications.js` | POST | Own implementation |

Each clears different localStorage keys with different redirect behavior, creating inconsistent logout states.

---

## 3. Payment Data Handling

### 3.1 Overview of Payment Architecture

The system has **two separate, parallel payment implementations**:

| Component | Backend | Frontend | Tables |
|-----------|---------|----------|--------|
| **System A** | `api/payment.php` → `includes/payment.php` (`Payment` class) | `assets/js/payment-manager.js`, `assets/js/payment.js` | `payment_records` (def 1), `course_enrollments` (def 1) |
| **System B** | `api/payment_api.php` (standalone) | `pages/enrolled-courses.html` (inline JS) | `payment_records` (def 2), `course_enrollments` (def 2), `courses` (def 2) |

These two systems have **different table schema expectations**, **different validation rules**, and **different data formats**. They both write to the same database tables, but with incompatible assumptions about column types, ENUM values, and constraints.

### 3.2 What Sensitive Data Is Stored

| Data Type | Stored? | How | Where |
|-----------|---------|-----|-------|
| **Card number (full)** | ❌ Not stored | Only last 4 digits saved as `cardLast4` in `payment_info` JSON | `payment_records.payment_info` |
| **Card expiry** | ✅ Stored | Stored as `MM/YY` string in `payment_info` JSON | `payment_records.payment_info` |
| **CVV** | ❌ Not stored | Collected on frontend but not sent to server | Client-side only |
| **bKash/Nagad mobile number** | ✅ Stored | 11-digit number in `payment_info` JSON | `payment_records.payment_info` |
| **bKash/Nagad transaction ID** | ✅ Stored | Alphanumeric string in `payment_info` JSON | `payment_records.payment_info` |
| **Bank transaction ID** | ✅ Stored | Transaction reference in `payment_info` JSON | `payment_records.payment_info` |
| **Payment amount** | ✅ Stored | `DECIMAL(10,2)` or `DECIMAL(12,2)` (conflicting schemas) | `payment_records.amount` |
| **Payment method** | ✅ Stored | ENUM (`bkash`, `nagad`, `card`, `cash`/`bank` — conflicting) | `payment_records.method` |
| **Transaction status** | ✅ Stored | ENUM (`pending`, `processing`, `completed`, `failed`, `refunded`) | `payment_records.status` |

### 3.3 Encryption, Masking & Security Measures

| Measure | Status | Details |
|---------|--------|---------|
| **At-rest encryption** | ❌ None | Payment data stored as plaintext JSON in MySQL. No column-level or table-level encryption. |
| **In-transit encryption** | ⚠ Conditional | HTTPS depends on server configuration. Development runs on HTTP (XAMPP localhost). |
| **Card data masking** | ✅ Partial | `payment.php` stores only `cardLast4`. However, `payment-manager.js` sends the full card number over the wire to the server. |
| **Input validation** | ✅ Present | Payment method whitelist, mobile number format validation, amount type casting (`intval`, `floatval`), `htmlspecialchars()` on course names. |
| **Prepared statements** | ✅ Consistent | All payment queries use parameterized PDO prepared statements. No SQL injection risk. |
| **Transaction integrity** | ✅ Partial | `Payment::createPayment` uses `beginTransaction()`/`commit()`/`rollBack()`. But `payment_api.php` has its own transaction logic that may conflict. |

### 3.4 PCI Compliance Risks

| Risk | Severity | Description |
|------|----------|-------------|
| **Full card number transmitted to own server** | 🔴 Critical | `payment-manager.js` sends raw card number, expiry, and CVV to `payment.php`. Even though only last 4 are stored, the full PAN traverses the application server. Under PCI DSS, any system that transmits, processes, or stores cardholder data is in scope. The server is now a cardholder data environment (CDE). |
| **No payment gateway integration** | 🔴 Critical | All payments are **simulated/mock**. Transaction IDs are either client-provided manual references or generated via `md5(uniqid())`. No actual charge occurs. For production, a tokenized payment gateway (e.g., Stripe, SSLCommerz, bKash API) is required. |
| **Payment records can be deleted** | 🟠 High | `payment_api.php::removeEnrollment()` hard-deletes rows from `payment_records`. This destroys the financial audit trail. PCI and financial regulations require payment records to be retained. |
| **Amount determined client-side** | 🟠 High | Payment amount is calculated in JavaScript (`price * (1 - discount/100)`) and sent to the server. A malicious user can modify the amount via DevTools. The server does not verify the amount against the actual course price. |
| **No payment log separation** | 🟡 Medium | Payment activity is logged to general `activity_logs` alongside regular user actions. No dedicated, tamper-proof payment audit log exists. |
| **Card expiry stored** | 🟡 Medium | While not as sensitive as PAN, storing expiry dates in plaintext JSON is unnecessary after the transaction completes. |

### 3.5 Payment Data Flow

```
┌──────────────┐         ┌─────────────────┐         ┌──────────────┐
│   Browser    │         │  PHP API Layer  │         │   Database   │
│              │  POST   │                 │ INSERT  │              │
│ Card Number ─┼────────▶│ payment.php     │────────▶│payment_records│
│ Expiry      ─┼────────▶│ ┌─Validates──┐ │         │(payment_info │
│ CVV         ─┼────────▶│ │ method     │ │         │ as JSON)     │
│ Mobile #   ─┼────────▶│ │ amount     │ │         │              │
│ TrxId      ─┼────────▶│ │ user auth  │ │ INSERT  │              │
│ Amount     ─┼────────▶│ └────────────┘ │────────▶│course_enroll- │
│ (client-    │         │ Stores last4    │         │ ments         │
│  computed)  │         │ only for cards  │         │              │
└──────────────┘         └─────────────────┘         └──────────────┘
```

**Critical observation:** The full card number travels from browser → server → PHP memory → discarded. It is never stored, but it IS processed by application code, which puts the system in PCI scope.

---

## 4. Current Data Saving & Update Mechanism

### 4.1 Data Persistence Model

All data persistence in the system follows a **synchronous request-response pattern**:

```
User Action → JS Event Handler → fetch() POST/PUT → PHP API → PDO → MySQL → JSON Response → UI Update
```

There is no background processing, no message queue, no event bus, and no deferred writes.

### 4.2 How Data Is Created

| Operation | Trigger | API | Persistence |
|-----------|---------|-----|-------------|
| User registration | Signup form submit | `POST auth_api.php?action=register` | `INSERT INTO users` — synchronous, immediate |
| Session creation | Login | `POST auth_api.php?action=login` | `INSERT INTO user_sessions` — synchronous |
| Application creation | "Add Application" button | `POST applications.php` | `INSERT INTO applications` — synchronous |
| Course enrollment | Payment completion | `POST payment_api.php?action=process_payment` | `INSERT INTO payment_records` + `INSERT INTO course_enrollments` — transactional |
| Wishlist add | Heart button click | `POST course_actions.php` | `INSERT INTO user_wishlist` — synchronous |
| Profile education | "Add Education" form | `POST profile.php?action=add_education` | `INSERT INTO education_history` — synchronous |
| Document upload | File upload form | `POST profile.php?action=upload_document` | `INSERT INTO user_documents` + file written to `uploads/documents/` — synchronous |
| Consultation request | Contact form submit | `POST auth_api.php?action=consultation` | `INSERT INTO consultation_requests` — synchronous |

### 4.3 How Data Is Updated

| Operation | Trigger | API | Persistence |
|-----------|---------|-----|-------------|
| Profile update | "Save Changes" button | `POST profile.php?action=update` | `UPDATE users SET ... WHERE id = ?` — synchronous |
| Application status | "Edit Application" modal | `PUT applications.php` | `UPDATE applications SET ... WHERE id = ? AND user_id = ?` — synchronous |
| Payment status | Admin action (not implemented) | `Payment::updatePaymentStatus()` | `UPDATE payment_records SET status = ?` — synchronous, transactional |
| Password reset | Reset form submit | `POST auth_api.php?action=reset_password` | `UPDATE users SET password_hash = ?` — synchronous |
| Email verification | Click email link | `GET auth_api.php?action=verify_email` | `UPDATE users SET email_verified = TRUE` — synchronous |

### 4.4 Update Timing Classification

| Classification | Description | Applies? |
|----------------|-------------|----------|
| **Real-time** | Updates pushed to all connected clients immediately (WebSocket, SSE) | ❌ **No** |
| **Near real-time** | Polling at short intervals (<5 seconds) for changes | ❌ **No** |
| **On-demand** | Data fetched only when the user navigates to a page or triggers an action | ✅ **Yes — this is how the system works** |
| **Batch/scheduled** | Updates processed in bulk at scheduled intervals (cron, queue) | ❌ **No** |

### 4.5 Are Real-Time Updates Actually Happening?

**No.** The system has **zero real-time data synchronization capabilities**:

1. **No WebSocket server** exists anywhere in the codebase.
2. **No Server-Sent Events (SSE)** endpoints exist.
3. **No polling** — no `setInterval` calls to refresh data from the server. The only `setInterval` in `application-tracker.html` is for a cosmetic number counter animation.
4. **Data is fetched once** on `DOMContentLoaded` and **never refreshed** until the user navigates away and back.
5. If User A modifies data, User B will not see the change until they reload the page.

**The "real-time" appearance is simulated through:**
- Optimistic UI updates (e.g., localStorage used for instant rendering before server validation)
- Immediate DOM manipulation after successful `fetch()` responses
- These create the *illusion* of real-time, but are strictly request-response

---

## 5. Real-Time Update Validation

### 5.1 Technologies Used for Data Updates

| Technology | Used? | Details |
|------------|-------|---------|
| **WebSocket** | ❌ No | No WebSocket server or client code exists |
| **Server-Sent Events (SSE)** | ❌ No | No SSE endpoints exist |
| **Long Polling** | ❌ No | No long-lived HTTP connections |
| **Short Polling** | ❌ No | No periodic data refresh calls |
| **Push Notifications** | ❌ No | No service worker or push API |
| **fetch() on page load** | ✅ Yes | Data loaded once per page navigation |
| **localStorage cache** | ✅ Yes | User data cached for instant UI render |

### 5.2 Cross-User Synchronization

**Does data sync in real time across users?** No.

| Scenario | Behavior | Expected | Gap |
|----------|----------|----------|-----|
| User A creates an application | User B sees it on next page load | N/A (user-scoped data) | None — correct |
| Admin updates application status | Student sees old status until page reload | Student should see update | No notification system |
| User submits consultation request | Admin dashboard doesn't exist | Admin should be alerted | No admin panel |
| Payment is completed | Enrollment status updates in same session only | Should update across all tabs | No cross-tab sync |
| User A pays for Course X | Another browser tab of User A shows stale data | Should reflect in all tabs | No `BroadcastChannel` or `StorageEvent` |

### 5.3 Identified Delays, Race Conditions & State Mismatches

| Issue | Category | Description |
|-------|----------|-------------|
| **localStorage / server desync** | State Mismatch | `HeaderManager` reads `localStorage('user')` for instant UI render. If the session has expired server-side, there's a window where the UI shows the user as logged in before the async validation completes. |
| **Duplicate form submissions** | Race Condition | Only some buttons are disabled during loading. Rapid double-clicks can trigger duplicate API calls. No server-side idempotency tokens exist. |
| **Concurrent enrollment and unenrollment** | Race Condition | Two browser tabs could attempt enrollment and unenrollment simultaneously. No database-level locks or version checks prevent inconsistent states. |
| **Optimistic localStorage vs server rejection** | State Mismatch | If `localStorage.setItem('user', ...)` succeeds but the server later rejects the session, the UI shows stale user data until the next validation call. |
| **Two payment systems writing to same tables** | Data Corruption | `payment.php` and `payment_api.php` both write to `payment_records` and `course_enrollments` with different ENUM values and nullable constraints. Data written by one system may be invalid to the other. |
| **Missing `credentials: 'include'`** on some fetch calls | Auth Failure | `applications.php`, `profile.php?action=get`, and `course_actions.php` calls omit `credentials` in some JS files. If cross-origin, cookies won't be sent, causing silent auth failures. |

---

## 6. Data Update Flow

### 6.1 Generic Request Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                        DATA UPDATE FLOW                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────┐    ┌──────────────┐    ┌────────────┐    ┌────────┐ │
│  │    UI    │───▶│   API Layer  │───▶│  Business   │───▶│Database│ │
│  │  (HTML/  │    │  (api/*.php) │    │   Logic     │    │(MySQL) │ │
│  │   JS)    │◀───│              │◀───│(includes/*) │◀───│        │ │
│  └──────────┘    └──────────────┘    └────────────┘    └────────┘ │
│                                                                     │
│  Step 1: User triggers event (click, submit)                        │
│  Step 2: JS collects form data (FormData or JSON)                   │
│  Step 3: fetch() sends HTTP request with credentials                │
│  Step 4: PHP reads JSON body or $_POST                              │
│  Step 5: Auth check via Auth::getCurrentUser()                      │
│  Step 6: Input validation (varies by endpoint)                      │
│  Step 7: PDO prepared statement executes query                      │
│  Step 8: Response JSON sent back                                    │
│  Step 9: JS updates DOM based on response                           │
│  Step 10: Optional localStorage update                              │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### 6.2 Specific Flow: User Registration

```
signup.html (JS)                 auth_api.php              Auth class              Database
     │                               │                        │                      │
     │ 1. Collect form fields        │                        │                      │
     │ 2. Client-side validation     │                        │                      │
     │    (name, email, password,    │                        │                      │
     │     phone format)             │                        │                      │
     │                               │                        │                      │
     │ 3. POST ?action=register ────▶│                        │                      │
     │    {JSON body}                │                        │                      │
     │                               │ 4. Trim + lowercase ──▶│                      │
     │                               │    input               │                      │
     │                               │                        │ 5. Validate fields   │
     │                               │                        │    (name≥2, email,   │
     │                               │                        │     password≥8+upper │
     │                               │                        │     +lower+digit,    │
     │                               │                        │     BD phone regex)  │
     │                               │                        │                      │
     │                               │                        │ 6. Check email ─────▶│ SELECT
     │                               │                        │    exists            │
     │                               │                        │◀────────────────────│ result
     │                               │                        │                      │
     │                               │                        │ 7. Hash password ───▶│ INSERT
     │                               │                        │    INSERT user       │ users
     │                               │                        │◀────────────────────│ user_id
     │                               │                        │                      │
     │                               │                        │ 8. Generate verify  ▶│ INSERT
     │                               │                        │    token (disabled)  │ tokens
     │                               │                        │                      │
     │                               │                        │ 9. Log activity ────▶│ INSERT
     │                               │                        │                      │ logs
     │                               │◀─── return user data ──│                      │
     │◀── JSON {status, user} ──────│                        │                      │
     │                               │                        │                      │
     │ 10. Show success notification │                        │                      │
     │ 11. Redirect to login.html   │                        │                      │
```

### 6.3 Specific Flow: Payment Processing (payment_api.php)

```
Frontend (JS)               payment_api.php            Database
     │                            │                       │
     │ 1. User selects course     │                       │
     │ 2. Picks payment method    │                       │
     │ 3. Enters payment details  │                       │
     │ 4. JS calculates amount    │                       │
     │    (client-side!)          │                       │
     │                            │                       │
     │ POST ?action=process_ ───▶│                       │
     │ payment {JSON}            │                       │
     │                            │ 5. Auth check         │
     │                            │    getCurrentUser()──▶│ SELECT sessions
     │                            │◀─────────────────────│ user data
     │                            │                       │
     │                            │ 6. Validate inputs    │
     │                            │    (course_id, name,  │
     │                            │     amount, method)   │
     │                            │                       │
     │                            │ 7. ensureTablesExist()│
     │                            │    CREATE TABLE IF ──▶│ DDL (every request!)
     │                            │    NOT EXISTS         │
     │                            │                       │
     │                            │ 8. Check duplicate ──▶│ SELECT enrollments
     │                            │    enrollment        │
     │                            │◀─────────────────────│
     │                            │                       │
     │                            │ 9. BEGIN TRANSACTION  │
     │                            │                       │
     │                            │ 10. Generate mock    │
     │                            │     transaction_id    │
     │                            │     md5(uniqid())     │
     │                            │                       │
     │                            │ 11. INSERT payment ──▶│ INSERT payment_records
     │                            │     record            │ (status='completed')
     │                            │                       │
     │                            │ 12. INSERT enrollment▶│ INSERT course_enrollments
     │                            │                       │ (status='active')
     │                            │                       │
     │                            │ 13. COMMIT            │
     │                            │                       │
     │◀── JSON {success, data} ──│                       │
     │                            │                       │
     │ 14. Show success toast     │                       │
     │ 15. Redirect to enrolled   │                       │
     │     courses page           │                       │
```

### 6.4 Where Updates May Fail, Duplicate, or Override Data

| Risk Area | Description | Consequence |
|-----------|-------------|-------------|
| **No idempotency on payments** | Duplicate POST requests create duplicate payment records and enrollments. No unique constraint on `(user_id, course_id)` in `payment_records`. The unique check in `course_enrollments` prevents duplicate enrollments, but orphan payment records persist. | Duplicate financial records |
| **Client-side amount** | Amount is not verified server-side against the actual course price. User can send `amount: 0` and get enrolled. | Revenue loss / data integrity |
| **Race condition on enrollment check** | Step 8 (check duplicate) and Step 12 (insert enrollment) are not atomic. Two concurrent requests can both pass the check and attempt insert. | Duplicate key error or duplicate enrollment |
| **DDL on every request** | Step 7 runs `CREATE TABLE IF NOT EXISTS` on every API call. If the table structure is wrong, it silently does nothing — never repairs schema. | Masking schema issues |
| **Payment always "completed"** | `payment_api.php` sets `status='completed'` immediately (mock). In `Payment` class, status starts as `pending`. These two systems have different status flows. | Inconsistent payment states |
| **Hard-delete of payment records** | `removeEnrollment()` in `payment_api.php` deletes rows from `payment_records`. | Destroyed audit trail — no recovery |
| **Profile update field injection** | `profile.php` uses a whitelist for fields but builds dynamic SQL. If the whitelist is expanded carelessly, arbitrary columns could be updated. | Potential escalation |

### 6.5 Missing Transactions, Locks & Validation

| Missing Element | Where | Impact |
|-----------------|-------|--------|
| **No transaction** on application CRUD | `applications.php` | UPDATE/DELETE with concurrent reads could return stale data |
| **No transaction** on education_history CRUD | `profile.php` | Multiple rapid edits could produce inconsistent state |
| **No row-level locking** | Anywhere | `SELECT ... FOR UPDATE` never used; concurrent modifications race |
| **No optimistic locking** | Anywhere | No `version` column or `updated_at` check before UPDATE; last write wins silently |
| **No server-side price verification** | `payment_api.php` | Amount from client accepted without verification |
| **No unique constraint enforcement** for payments | `payment_api.php` | Multiple payments for same user+course possible |
| **Missing FK in PHP-created tables** | `payment_api.php` `ensureTablesExist()` | Tables created at runtime may lack FKs present in schema.sql |

---

## 7. Issues, Anomalies & Gaps

### 7.1 Critical Issues

| # | Issue | Area | Root Cause | Impact |
|---|-------|------|------------|--------|
| C1 | **6 tables defined twice** with conflicting schemas in `schema.sql` | Database | Incremental development without migration strategy. `CREATE TABLE IF NOT EXISTS` masks conflicts. | Actual running schema is ambiguous; PHP code may assume wrong column types/ENUMs |
| C2 | **Two parallel payment systems** (`payment.php` + `payment_api.php`) | Payment | Independent development without consolidation. Different validation, different table expectations. | Data corruption, inconsistent enrollment states, confusing frontend |
| C3 | **Two unlinked course systems** (`courses` table vs `university_courses`) | Data Model | Payment system and catalog system developed independently | Courses purchased via payment have no connection to the course catalog |
| C4 | **Admin/diagnostic scripts publicly accessible** | Security | Development scripts left in production path | PII exposure, database recreation, mass verification, session token leakage |
| C5 | **Full card numbers transmitted to own server** | PCI Compliance | No payment gateway integration | System is in PCI scope; must use tokenized gateway |
| C6 | **Payment amount accepted from client without verification** | Financial | Missing server-side price lookup | Users can manipulate payment amounts |

### 7.2 High-Severity Issues

| # | Issue | Area | Root Cause | Impact |
|---|-------|------|------------|--------|
| H1 | **No CSRF protection** on any endpoint | Security | Not implemented | Cross-site request forgery attacks possible |
| H2 | **No brute-force protection** on login | Security | Not implemented | Credential stuffing attacks |
| H3 | **Payment records can be hard-deleted** | Audit | `removeEnrollment()` deletes financial records | No audit trail, regulatory non-compliance |
| H4 | **6+ different logout implementations** | Code Quality | No shared utility; each page implements its own | Inconsistent session cleanup, potential session persistence |
| H5 | **Duplicate class definitions** (`AuthManager`, `PaymentManager`) | Code Quality | Multiple JS files define same class name | Silent class overwriting depending on script load order |
| H6 | **File upload MIME validation trusts client** | Security | `$_FILES['type']` is client-controlled | Malicious files could bypass type checks |
| H7 | **CORS wildcard with credentials** | Security | `Access-Control-Allow-Origin: *` on all APIs | Security model confusion; browsers won't send cookies with wildcard CORS |
| H8 | **Hardcoded DB credentials** | Security | `root` with empty password in source code | No environment separation; credentials in version control |

### 7.3 Medium-Severity Issues

| # | Issue | Area | Root Cause | Impact |
|---|-------|------|------------|--------|
| M1 | **DDL in API runtime** (`payment_api.php`) | Performance | `CREATE TABLE IF NOT EXISTS` on every request | Unnecessary DDL overhead per request |
| M2 | **No role-based access control** | Authorization | No `role` column on `users` table | No admin/student distinction |
| M3 | **Email verification disabled** | Authentication | Commented out in `Auth::login()` | Unverified accounts can log in |
| M4 | **Inconsistent HTTP status codes** on auth failure | API Design | Some endpoints return 200 with error status | Clients must parse body instead of status code |
| M5 | **ENUM mismatch** between PHP and SQL | Data Integrity | `cash` in PHP code vs `bank` in SQL definition | INSERT failures on ENUM constraint |
| M6 | **No session garbage collection** | Performance | No cron or cleanup mechanism | `user_sessions` table grows unbounded with expired records |
| M7 | **Missing `credentials: 'include'`** on some fetch calls | Auth | Inconsistent frontend practice | Silent auth failures on certain pages |
| M8 | **`SELECT *` for profile then strip sensitive fields** | Performance | `handleGetProfile()` fetches all columns | Unnecessary data transfer; increases exposure window |
| M9 | **Stored XSS potential** in applications and wishlist | Security | String values inserted without `htmlspecialchars()` in some endpoints | XSS if rendered in HTML without escaping |

### 7.4 Low-Severity / Technical Debt

| # | Issue | Area | Description |
|---|-------|------|-------------|
| L1 | **Dead files** | Maintenance | `auth_api_clean.php`, `auth_api_fixed.php`, `auth_api_backup.php`, `signup_working.php` — unused duplicates |
| L2 | **Hardcoded localhost URLs** in email service | Configuration | Password reset and verification links point to `localhost` |
| L3 | **Hardcoded SMTP credentials** | Configuration | `smtp.example.com` placeholder — will fail silently |
| L4 | **No log rotation** | Operations | `includes/logs/error.log` grows unbounded |
| L5 | **`$isProduction` hardcoded** in error handler | Configuration | No env-based toggle |
| L6 | **Duplicate `logActivity()`** in `Auth` and `FormHandler` | DRY | Identical method defined in two classes |
| L7 | **Hardcoded IELTS courses and static data** in PHP files | Data | Course data duplicated in PHP arrays and database |
| L8 | **Global namespace pollution** | Frontend | All JS classes on `window.*`, no module system |
| L9 | **Overlapping tables** (`education_history` vs `education_background`) | Schema | Two tables for the same concept |
| L10 | **`consultation_requests.assigned_counselor`** has no FK | Schema | INT column with no referential integrity |

### 7.5 Why These Anomalies Occur

1. **No migration strategy** — Schema changes are made by adding new `CREATE TABLE IF NOT EXISTS` blocks, causing duplicate definitions with different constraints. There is no version-controlled migration system (no Flyway, no Laravel migrations, no manual migration files in `database/updates/`).

2. **Incremental independent development** — Features were built separately (payment system, course catalog, authentication) without a unified data model or service layer. This resulted in two course tables, two payment APIs, and six logout implementations.

3. **Development artifacts left in production path** — Diagnostic scripts (`test_db.php`, `check_users.php`, `setup.php`) were created during development and never removed or protected.

4. **No framework enforcing patterns** — The application is vanilla PHP without a routing framework, middleware concept, or dependency injection. Each endpoint re-implements authentication, CORS headers, and error handling independently.

5. **Frontend without module system** — Vanilla JS files loaded via `<script>` tags pollute the global namespace and independently implement the same functionality (auth management, logout, payment processing).

---

## 8. Required Corrections & Improvements

### 8.1 Critical Fixes (Must Do)

#### Fix C1: Consolidate Database Schema
**What:** Resolve all 6 duplicate table definitions into a single canonical schema.
**Why:** The current ambiguous schema causes ENUM mismatches, nullable conflicts, and FK inconsistencies.
**How:**
1. Audit the actual running schema via `SHOW CREATE TABLE` for each table
2. Create a single authoritative `schema.sql` with one definition per table
3. Create an `ALTER TABLE` migration to bring the live database in line
4. Remove duplicate definitions from `schema.sql` and `add_payment_tables.sql`

#### Fix C2: Unify Payment System
**What:** Merge `api/payment.php` + `api/payment_api.php` into a single endpoint.
**Why:** Two parallel systems create data inconsistencies (different statuses, different validation, both writing to same tables).
**How:**
1. Designate `api/payment.php` (with `Payment` class) as the canonical implementation
2. Migrate all frontend calls from `payment_api.php` to `payment.php`
3. Delete `payment_api.php`
4. Ensure all enrollment management goes through `Payment` class

#### Fix C3: Unify Course Data Model
**What:** Link or merge `courses` and `university_courses` tables.
**Why:** Students see courses from `university_courses` in the catalog but pay for entries in `courses` — these are disconnected.
**How:** 
1. Add a FK from `courses.university_course_id → university_courses.id`
2. Or merge tables with proper normalization: `university_courses` becomes the single source of truth, and `course_enrollments` references `university_courses.id`

#### Fix C4: Remove or Protect Administrative Scripts
**What:** Delete or add authentication to: `check_users.php`, `test_db.php`, `setup.php`, `seed_courses.php`, `update_users_verification.php`, `check_auth_status.php`
**Why:** These expose PII, session tokens, and admin operations to anonymous users.
**How:**
1. Delete `check_users.php`, `test_db.php`, `check_auth_status.php` (diagnostic only)
2. Move `setup.php` and `seed_courses.php` to a CLI-only location or add admin auth
3. Delete `update_users_verification.php` (one-time script)
4. Also delete dead backup files: `auth_api_clean.php`, `auth_api_fixed.php`, `auth_api_backup.php`, `signup_working.php`

#### Fix C5: Integrate Payment Gateway
**What:** Replace client-to-server card data flow with a tokenized payment gateway.
**Why:** Full card numbers currently transit through the application server, placing it in PCI scope.
**How:**
1. Integrate SSLCommerz (Bangladesh) or Stripe for card payments
2. Integrate bKash Merchant API / Nagad Merchant API for mobile payments
3. Never send raw card data to own server — use client-side tokenization (Stripe Elements, SSLCommerz hosted page)
4. Store only gateway transaction references in `payment_records`

#### Fix C6: Server-Side Price Verification
**What:** Verify payment amount against actual course price on the server before processing.
**Why:** Client-computed amounts can be manipulated via DevTools.
**How:** In the payment processing endpoint, look up the course price from the database and compare it with the submitted amount (allow for known discounts only).

### 8.2 High-Priority Improvements

#### Fix H1: Add CSRF Protection
**How:**
1. Generate a CSRF token per session: `bin2hex(random_bytes(32))`
2. Store in `$_SESSION['csrf_token']`
3. Include as a hidden field in forms and as a custom header (`X-CSRF-Token`) in AJAX calls
4. Validate on every mutating endpoint (POST, PUT, DELETE)

#### Fix H2: Add Brute-Force Protection
**How:**
1. Add `login_attempts` table: `(email, ip_address, attempted_at)`
2. On failed login, INSERT a record
3. Before login, COUNT recent attempts (last 15 minutes)
4. If count > 5, return 429 Too Many Requests
5. On successful login, DELETE attempts for that email

#### Fix H3: Soft-Delete Payment Records
**How:**
1. Add `deleted_at TIMESTAMP NULL` column to `payment_records`
2. Replace `DELETE FROM payment_records` with `UPDATE payment_records SET deleted_at = NOW()`
3. Add `WHERE deleted_at IS NULL` to all SELECT queries
4. Never physically delete financial records

#### Fix H4: Consolidate Logout
**How:**
1. Create a single `logout()` function in `auth-manager.js`
2. Export it as a module or global utility
3. Remove all other logout implementations
4. Ensure it: POSTs to `auth_api.php?action=logout`, clears ALL relevant localStorage keys (`user`, `idp-user-progress`, `idp-wishlist`, `wishlist`, `userProgress`, `applications`, `studentProfile`), destroys sessionStorage, and redirects to `login.html`

#### Fix H5: Resolve Duplicate JS Classes
**How:**
1. Keep one `AuthManager` (the one in `auth-manager.js`) and rename the other
2. Keep one `PaymentManager` (the full version in `payment-manager.js`) and delete `payment.js`
3. Consider migrating to ES modules (`import/export`) to prevent global namespace conflicts

#### Fix H6: Server-Side File Validation
**How:**
1. Replace `$_FILES['type']` checks with `finfo_file()`:
   ```php
   $finfo = new finfo(FILEINFO_MIME_TYPE);
   $mime = $finfo->file($_FILES['file']['tmp_name']);
   ```
2. For images, additionally use `getimagesize()` to verify the file is a valid image
3. For documents (PDF, DOCX), check magic bytes

#### Fix H7: Configure CORS Properly
**How:**
1. Replace `Access-Control-Allow-Origin: *` with the specific frontend origin
2. For development: `Access-Control-Allow-Origin: http://localhost`
3. For production: `Access-Control-Allow-Origin: https://yourdomain.com`
4. Read the `Origin` header and validate against a whitelist
5. Keep `Access-Control-Allow-Credentials: true` only with specific origins

#### Fix H8: Externalize Configuration
**How:**
1. Create a `.env` file (outside web root or `.htaccess`-protected):
   ```
   DB_HOST=localhost
   DB_PORT=3306
   DB_NAME=idp_database
   DB_USER=root
   DB_PASS=
   SMTP_HOST=smtp.example.com
   SMTP_USER=user@example.com
   SMTP_PASS=secret
   APP_URL=http://localhost/sharmin_idp_january/idp
   APP_ENV=development
   ```
2. Use `vlucas/phpdotenv` (already has Composer) or a simple parser
3. Replace all hardcoded values with `$_ENV['DB_HOST']` etc.

### 8.3 Data Consistency Improvements

| Improvement | Description |
|-------------|-------------|
| **Add optimistic locking** | Add `version INT DEFAULT 1` column to `applications`, `users`, `payment_records`. On UPDATE, check `WHERE version = ?` and increment. Return 409 Conflict if version mismatch. |
| **Add unique constraints** | `UNIQUE (user_id, course_id)` on `payment_records` to prevent duplicate payments for the same course |
| **Add request deduplication** | Generate an idempotency key on the client, pass as header, check before inserting |
| **Fix status ENUMs** | Align all PHP code and SQL definitions on the same ENUM values (`bank` not `cash`, consistent status sets) |
| **Implement proper migrations** | Create numbered migration files in `database/updates/` (e.g., `001_initial.sql`, `002_unify_courses.sql`) with an `applied_migrations` tracking table |

### 8.4 Security Improvements

| Improvement | Description |
|-------------|-------------|
| **Add Content Security Policy** | `Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'` |
| **Set Secure cookie flags** | Ensure `secure: true` in production, `SameSite: Strict` for auth cookies |
| **Add rate limiting** | PHP middleware or Apache/Nginx config: limit by IP to 60 requests/minute for API, 5 requests/minute for login |
| **SQL injection defense in depth** | Already using prepared statements (good); add WAF rules as extra layer |
| **Add password pepper** | Apply `hash_hmac('sha256', $password, $pepper)` before `password_hash()` for defense against DB-leaked hashes |
| **Input length limits** | Add `maxlength` constraints on all VARCHAR inputs both client-side and server-side |
| **Output encoding** | Apply `htmlspecialchars()` on all user-generated data before HTML rendering |

### 8.5 Performance Improvements

| Improvement | Description |
|-------------|-------------|
| **Remove DDL from runtime** | Delete `ensureTablesExist()` from `payment_api.php`; run schema setup once during deployment |
| **Add database connection pooling** | Consider persistent PDO connections (`PDO::ATTR_PERSISTENT`) for high-traffic scenarios |
| **Select only needed columns** | Replace `SELECT *` with explicit column lists in `profile.php` and elsewhere |
| **Add session garbage collection** | Cron job: `DELETE FROM user_sessions WHERE expires_at < NOW()` every hour |
| **Add query result caching** | Cache university/course data with short TTL (APCu or Redis) since catalog data changes infrequently |
| **Implement HTTP caching** | Add `Cache-Control` and `ETag` headers for static catalog endpoints |

### 8.6 Scalability Improvements

| Improvement | Description |
|-------------|-------------|
| **Introduce a routing layer** | Replace individual PHP files with a single `index.php` router (Slim Framework, FastRoute, or custom) |
| **Service layer pattern** | Extract business logic from API files into service classes (`UserService`, `PaymentService`, `CourseService`) |
| **Database abstraction** | Implement a Repository pattern: `UserRepository`, `PaymentRepository`, etc. |
| **Queue for async operations** | Use a job queue (Redis + simple worker) for email sending, activity logging |
| **API versioning** | Prefix endpoints: `/api/v1/auth/login`, `/api/v1/courses` |
| **Connection to framework** | Consider migrating to Laravel or Symfony for built-in auth, CSRF, validation, ORM, migrations, and middleware |

---

## 9. Recommended Architecture & Fix Plan

### 9.1 Target Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                    RECOMMENDED ARCHITECTURE                         │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌───────────┐    ┌───────────────────────────────────────────┐    │
│  │  Frontend  │    │              API Gateway                  │    │
│  │  (SPA or   │───▶│  index.php (Single Entry Point)          │    │
│  │   MPA)     │    │  ┌─ CORS Middleware                      │    │
│  │           │    │  ├─ CSRF Middleware                       │    │
│  │  ┌───────┐│    │  ├─ Rate Limit Middleware                 │    │
│  │  │Auth   ││    │  ├─ Auth Middleware                       │    │
│  │  │Module ││    │  └─ Route Dispatcher                      │    │
│  │  └───────┘│    └──────────────┬────────────────────────────┘    │
│  │  ┌───────┐│                   │                                  │
│  │  │Payment││    ┌──────────────▼────────────────────────────┐    │
│  │  │Module ││    │           Service Layer                    │    │
│  │  └───────┘│    │  ┌──────────────────────────────────────┐ │    │
│  └───────────┘    │  │ AuthService  │ PaymentService        │ │    │
│                    │  │ CourseService│ ApplicationService     │ │    │
│                    │  │ ProfileService│ NotificationService  │ │    │
│                    │  └──────────────────────────────────────┘ │    │
│                    └──────────────┬────────────────────────────┘    │
│                                   │                                  │
│                    ┌──────────────▼────────────────────────────┐    │
│                    │          Repository Layer                  │    │
│                    │  ┌──────────────────────────────────────┐ │    │
│                    │  │ UserRepository │ PaymentRepository    │ │    │
│                    │  │ CourseRepository│ SessionRepository   │ │    │
│                    │  └──────────────────────────────────────┘ │    │
│                    └──────────────┬────────────────────────────┘    │
│                                   │                                  │
│                    ┌──────────────▼────────────────────────────┐    │
│                    │         MySQL Database                     │    │
│                    │  (Single canonical schema + migrations)   │    │
│                    └──────────────────────────────────────────-─┘    │
│                                                                     │
│  External Services:                                                 │
│  ┌───────────────┐  ┌───────────────┐  ┌───────────────────┐      │
│  │ SSLCommerz /   │  │ bKash/Nagad   │  │ SMTP Service     │      │
│  │ Stripe Gateway │  │ Merchant API  │  │ (SendGrid/SES)   │      │
│  └───────────────┘  └───────────────┘  └───────────────────┘      │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### 9.2 How the System Should Handle Data Updates

1. **All mutations must go through a service layer** — API endpoints should not contain business logic or direct DB queries. They should validate input, call a service method, and format the response.

2. **Transactions for multi-table operations** — Any operation touching multiple tables (e.g., payment creation = `payment_records` + `course_enrollments`) must use database transactions with proper rollback.

3. **Optimistic locking for concurrent updates** — Add a `version` column. On update, verify `WHERE version = ?` and increment. Return 409 if stale.

4. **Server-side validation as the single source of truth** — Client-side validation is for UX only. The server must independently validate all inputs (amounts, formats, permissions).

5. **Audit trail for financial operations** — Payment records must never be deleted (soft-delete only). All status transitions must be logged with timestamp, actor, and reason.

6. **Idempotent mutation endpoints** — Accept an `Idempotency-Key` header. Store the key with its response. If the same key is resubmitted, return the stored response instead of processing again.

### 9.3 Recommended Tools & Patterns

| Category | Recommendation | Rationale |
|----------|---------------|-----------|
| **Framework** | Slim Framework 4 (minimal migration) or Laravel (full rewrite) | Provides routing, middleware, DI container, and PSR-7 compliance |
| **Database Migrations** | Phinx or Laravel Migrations | Version-controlled, reversible schema changes |
| **Payment Gateway** | SSLCommerz (local Bangladesh support) + Stripe (international) | Tokenized payments; PCI compliance handled by gateway |
| **Email Service** | SendGrid or Amazon SES | Reliable delivery, template support, no SMTP config headaches |
| **Environment Config** | `vlucas/phpdotenv` | Already has Composer; reads `.env` files |
| **Validation** | `respect/validation` or built-in framework validator | Declarative validation rules, consistent error messages |
| **Logging** | Monolog (PSR-3) | Structured logging, log rotation, multiple handlers |
| **CSRF** | Framework-provided or `paragonie/anti-csrf` | Battle-tested CSRF token generation and validation |
| **Rate Limiting** | `nikolaposa/rate-limit` or Apache/Nginx | Prevents brute-force and DDoS |
| **Frontend Modules** | ES Modules (`import`/`export`) or Vite bundler | Eliminates global namespace pollution and duplicate class definitions |

### 9.4 Step-by-Step Fix Plan

#### Phase 1: Critical Security (Week 1)
| Step | Action | Priority |
|------|--------|----------|
| 1.1 | Delete/protect admin scripts (`check_users.php`, `test_db.php`, `setup.php`, `seed_courses.php`, `update_users_verification.php`, `check_auth_status.php`) | 🔴 Critical |
| 1.2 | Delete dead files (`auth_api_clean.php`, `auth_api_fixed.php`, `auth_api_backup.php`, `signup_working.php`) | 🟡 Low effort |
| 1.3 | Fix CORS: replace `*` with specific origins | 🔴 Critical |
| 1.4 | Move credentials to `.env` file | 🟠 High |
| 1.5 | Add server-side file validation (`finfo_file`) | 🟠 High |
| 1.6 | Add `htmlspecialchars()` to all user inputs in `applications.php` and `course_actions.php` | 🟠 High |

#### Phase 2: Data Integrity (Week 2)
| Step | Action | Priority |
|------|--------|----------|
| 2.1 | Audit live schema via `SHOW CREATE TABLE` and document actual state | 🔴 Critical |
| 2.2 | Create canonical `schema_v2.sql` with one definition per table | 🔴 Critical |
| 2.3 | Write and apply `ALTER TABLE` migration to bring live DB in line | 🔴 Critical |
| 2.4 | Fix ENUM mismatches (`cash` → `bank` or vice versa) | 🟠 High |
| 2.5 | Add `UNIQUE(user_id, course_id)` to `payment_records` | 🟠 High |
| 2.6 | Soft-delete for payment records (`deleted_at` column) | 🟠 High |
| 2.7 | Link `courses` and `university_courses` tables | 🟠 High |

#### Phase 3: Payment System (Week 3)
| Step | Action | Priority |
|------|--------|----------|
| 3.1 | Merge `payment_api.php` into `payment.php` (single endpoint) | 🔴 Critical |
| 3.2 | Add server-side price verification in payment processing | 🔴 Critical |
| 3.3 | Remove `ensureTablesExist()` DDL from API runtime | 🟠 High |
| 3.4 | Implement idempotency for payment requests | 🟠 High |
| 3.5 | Integrate payment gateway (SSLCommerz/bKash API) — remove raw card handling | 🔴 Critical |
| 3.6 | Add payment audit logging (dedicated `payment_audit_log` table) | 🟠 High |

#### Phase 4: Auth & Security Hardening (Week 4)
| Step | Action | Priority |
|------|--------|----------|
| 4.1 | Implement CSRF tokens | 🟠 High |
| 4.2 | Add brute-force protection (login attempt tracking) | 🟠 High |
| 4.3 | Add `role` column to `users` table | 🟠 High |
| 4.4 | Implement role-based middleware (admin vs student) | 🟠 High |
| 4.5 | Fix inconsistent HTTP status codes (200 → 401 on auth failure) | 🟡 Medium |
| 4.6 | Session garbage collection (cron job or on-login cleanup) | 🟡 Medium |
| 4.7 | Re-enable email verification | 🟡 Medium |
| 4.8 | Consolidate 6 logout implementations into one | 🟡 Medium |

#### Phase 5: Architecture Improvement (Week 5-6)
| Step | Action | Priority |
|------|--------|----------|
| 5.1 | Extract `Database` class to its own file (`includes/database.php`) | 🟡 Medium |
| 5.2 | Create service layer (`services/AuthService.php`, `services/PaymentService.php`, etc.) | 🟡 Medium |
| 5.3 | Introduce Slim Framework or single-entry router | 🟡 Medium |
| 5.4 | Add middleware pipeline (CORS → CSRF → RateLimit → Auth → Route) | 🟡 Medium |
| 5.5 | Implement structured logging with Monolog | 🟡 Medium |
| 5.6 | Migrate frontend JS to ES modules | 🟡 Medium |
| 5.7 | Add database migration system (Phinx) | 🟡 Medium |
| 5.8 | Add automated tests for critical paths (auth, payment) | 🟡 Medium |

#### Phase 6: Production Readiness (Week 7-8)
| Step | Action | Priority |
|------|--------|----------|
| 6.1 | Configure HTTPS enforcement | 🟠 High |
| 6.2 | Set up proper SMTP (SendGrid/SES) | 🟡 Medium |
| 6.3 | Add monitoring and alerting | 🟡 Medium |
| 6.4 | Load testing and performance optimization | 🟡 Medium |
| 6.5 | Security audit (OWASP Top 10 checklist) | 🟠 High |
| 6.6 | Documentation update and handoff | 🟡 Medium |

---

## Appendix A: File Responsibility Matrix

| File | DB | Auth | Payment | Validation | Should Keep? |
|------|:--:|:----:|:-------:|:----------:|:------------:|
| `api/api.php` | ✅ | ❌ | ❌ | Partial | ✅ Refactor |
| `api/applications.php` | ✅ | ✅ | ❌ | Minimal | ✅ Keep |
| `api/auth_api.php` | Via Auth | ✅ | ❌ | Via Auth | ✅ Keep (primary) |
| `api/auth_api_backup.php` | Via Auth | ✅ | ❌ | Via Auth | ❌ Delete |
| `api/auth_api_clean.php` | ❌ Mock | ❌ | ❌ | Basic | ❌ Delete |
| `api/auth_api_fixed.php` | Via Auth | ✅ | ❌ | Via Auth | ❌ Delete |
| `api/check_auth_status.php` | ✅ | Yes (leaks) | ❌ | ❌ | ❌ Delete |
| `api/check_users.php` | ✅ | ❌ | ❌ | ❌ | ❌ Delete |
| `api/course_actions.php` | ✅ | ✅ | ❌ | Minimal | ✅ Keep |
| `api/courses.php` | ✅ | ❌ | ❌ | Basic | ✅ Keep |
| `api/dashboard.php` | ✅ | ✅ | ❌ | ❌ | ✅ Keep |
| `api/get_wishlist.php` | ✅ | ✅ | ❌ | ❌ | ✅ Keep |
| `api/ielts.php` | ✅ | ❌ | ❌ | Basic | ✅ Keep |
| `api/payment_api.php` | ✅ DDL | ✅ | ✅ Mock | Partial | ❌ Merge → payment.php |
| `api/payment.php` | Via Payment | ✅ | ✅ | Via Payment | ✅ Keep (primary) |
| `api/profile.php` | ✅ | ✅ | ❌ | Thorough | ✅ Keep |
| `api/seed_courses.php` | ✅ DDL | ❌ | ❌ | ❌ | ⚠ CLI only |
| `api/setup.php` | ✅ DDL | ❌ | ❌ | ❌ | ⚠ Delete/CLI |
| `api/signup_working.php` | ❌ | ❌ | ❌ | Basic | ❌ Delete |
| `api/test_db.php` | ✅ Dump | ❌ | ✅ Dump | ❌ | ❌ Delete |
| `api/universities.php` | ✅ | ❌ | ❌ | Basic | ✅ Keep |
| `api/update_users_verification.php` | ✅ | ❌ | ❌ | ❌ | ❌ Delete |
| `includes/auth.php` | ✅ | ✅ | ❌ | ✅ | ✅ Refactor |
| `includes/email_service.php` | ❌ | ❌ | ❌ | ❌ | ✅ Configure |
| `includes/error-handler.php` | ❌ | ❌ | ❌ | ❌ | ✅ Improve |
| `includes/payment.php` | ✅ | ❌ Auth gap! | ✅ | ✅ | ✅ Keep |

## Appendix B: Database Table Relationship Diagram

```
                        ┌──────────────┐
                        │    users     │
                        │──────────────│
                        │ id (PK)      │
                        │ email        │
                        │ password_hash│
                        │ first_name   │
                        │ last_name    │
                        │ ...          │
                        └──────┬───────┘
                               │
          ┌────────────────────┼──────────────────────────┐
          │                    │                           │
          ▼                    ▼                           ▼
┌─────────────────┐  ┌─────────────────┐       ┌─────────────────┐
│  user_sessions  │  │  applications   │       │ payment_records  │
│─────────────────│  │─────────────────│       │─────────────────│
│ user_id (FK)    │  │ user_id (FK)    │       │ user_id (FK)    │
│ session_token   │  │ university      │       │ course_id (FK)──┼──▶ courses
│ expires_at      │  │ course          │       │ amount          │
└─────────────────┘  │ status          │       │ method          │
                     └─────────────────┘       │ payment_info    │
          │                                     │ status          │
          │                                     └────────┬────────┘
          ▼                                              │
┌─────────────────┐                            ┌─────────▼────────┐
│  user_wishlist  │                            │course_enrollments │
│─────────────────│                            │──────────────────│
│ user_id (FK)    │                            │ user_id (FK)     │
│ course_name     │                            │ course_id (FK)   │
│ university      │                            │ payment_id (FK)  │
└─────────────────┘                            │ status           │
                                                └──────────────────┘
          │
          ▼
┌─────────────────┐  ┌──────────────────┐   ┌──────────────────┐
│education_history│  │study_preferences │   │  user_documents  │
│─────────────────│  │──────────────────│   │──────────────────│
│ user_id (FK)    │  │ user_id (FK)     │   │ user_id (FK)     │
│ institution     │  │ preferred_country│   │ document_type    │
│ degree          │  │ fields_of_interest│  │ file_path        │
└─────────────────┘  └──────────────────┘   └──────────────────┘

SEPARATE SYSTEMS (NOT LINKED):
┌──────────────────┐     ┌──────────────────┐
│  universities    │────▶│university_courses│
│──────────────────│     │──────────────────│
│ name, country    │     │ course_name      │  ← NO FK to courses or
│ tuition range    │     │ tuition          │     payment_records
│ ielts_min        │     │ ielts_requirement│
└──────────────────┘     └──────────────────┘
```

## Appendix C: API Endpoint Quick Reference

| Endpoint | Method | Auth | Input | Response |
|----------|--------|------|-------|----------|
| `auth_api.php?action=register` | POST | No | JSON: first_name, last_name, email, password, phone | `{status, message, data: {user}}` |
| `auth_api.php?action=login` | POST | No | JSON: email, password, remember_me | `{status, message, data: {user}}` + Set-Cookie |
| `auth_api.php?action=current_user` | GET | Cookie | — | `{status, data: {user}}` |
| `auth_api.php?action=logout` | POST | Cookie | — | `{status, message}` |
| `auth_api.php?action=forgot_password` | POST | No | JSON: email | `{status, message}` |
| `auth_api.php?action=reset_password` | POST | No | JSON: token, password, confirm_password | `{status, message}` |
| `applications.php` | GET | Cookie | — | `{status, data: [applications]}` |
| `applications.php` | POST | Cookie | JSON: university, course, country, status | `{status, message, data: {id}}` |
| `applications.php` | PUT | Cookie | JSON: id, fields... | `{status, message}` |
| `applications.php` | DELETE | Cookie | JSON: id | `{status, message}` |
| `courses.php?action=search&q=...` | GET | No | Query: q, country, level | `{status, data: [courses]}` |
| `courses.php?action=details&id=...` | GET | No | Query: id | `{status, data: {course}}` |
| `dashboard.php` | GET | Cookie | — | `{status, data: {stats, profile}}` |
| `payment.php` | POST | Cookie | JSON/FormData: courseId, amount, method, details | `{status, message, data: {payment}}` |
| `payment_api.php?action=process_payment` | POST | Cookie | JSON: course_id, course_name, amount, payment_method | `{success, data}` |
| `payment_api.php?action=get_enrollments` | GET | Cookie | — | `{success, data: [enrollments]}` |
| `profile.php?action=get` | GET | Cookie | — | `{status, data: {user, education, preferences, documents}}` |
| `profile.php?action=update` | POST | Cookie | JSON: fields (whitelist) | `{status, message}` |
| `universities.php?action=search&q=...` | GET | No | Query: q, country | `{status, data: [universities]}` |

---

*This documentation reflects the state of the codebase as of February 2026. It should be updated as improvements from Section 9 are implemented.*
