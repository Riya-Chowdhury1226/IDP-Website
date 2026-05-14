# 🎓 EduBridge BD (IDP Education Platform) — Complete Feature Analysis

---

## 📋 Currently Available Features

### 1. 🔐 Authentication & User Management

| Feature                      | Description                                                                                                        | Files Involved                                                            |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| **User Registration**  | Full signup with name, email, phone, DOB, gender, nationality. Includes email verification via tokens.             | `pages/signup.html`, `api/auth_api.php`, `includes/auth.php`        |
| **Login**              | Secure login with remember-me toggle and session management                                                        | `pages/login.html`, `api/auth_api.php`                                |
| **Password Reset**     | Two-step flow: request reset email → enter new password via token link                                            | `pages/password-reset.html`, `api/auth_api.php`                       |
| **Email Verification** | Token-based email verification system with dedicated DB table                                                      | `includes/email_service.php`, `api/auth_api.php`                      |
| **Session Management** | Persistent sessions stored in `user_sessions` table with expiry                                                  | `api/check_auth_status.php`, `includes/auth.php`                      |
| **Profile Management** | Full profile page with avatar upload, personal info, education background, study preferences, and document uploads | `pages/profile.html`, `pages/profile-setup.html`, `api/profile.php` |
| **Logout**             | Comprehensive logout system with session cleanup                                                                   | `assets/js/logout-manager.js`                                           |

---

### 2. 🎯 Course Discovery & Management

| Feature                     | Description                                                                                                                                   | Files Involved                                          |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| **Find Courses**      | Advanced course search with filters (country, level, field), 3D globe hero, course cards with university info, fees, duration, and tags       | `pages/find-courses.html`, `api/courses.php`        |
| **Course Details**    | Detailed course information pages                                                                                                             | `pages/course-details.html`                           |
| **Course Wishlist**   | Save/unsave courses with heart button, wishlist counter in navbar, persisted in DB                                                            | `api/get_wishlist.php`, `api/course_actions.php`    |
| **Enrolled Courses**  | Dashboard showing enrolled courses with progress bars, action menus (view, remove, certificate), confirmation modals, and toast notifications | `pages/enrolled-courses.html`                         |
| **Course Categories** | Browse courses by field of study (Engineering, Business, Medicine, etc.)                                                                      | `pages/find-courses.html`, `pages/all-courses.html` |

---

### 3. 🏛️ University Matcher

| Feature                               | Description                                                                                                                                                                                                      | Files Involved                    |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| **AI-Powered Matching**         | Interactive university matcher with filter by country, acceptance rate range, and tuition budget. Features 8 top universities (Toronto, Harvard, Oxford, Melbourne, MIT, Cambridge, etc.) with detailed profiles | `pages/university-matcher.html` |
| **University Comparison**       | Side-by-side comparison cards showing ranking, tuition, acceptance rate, programs offered, and key highlights                                                                                                    | `pages/university-matcher.html` |
| **3D Comparison Visualization** | Three.js-powered visual comparison tools                                                                                                                                                                         | `assets/js/3d-comparison.js`    |

---

### 4. 🎓 Scholarship Finder

| Feature                      | Description                                                                           | Files Involved                                                 |
| ---------------------------- | ------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| **Scholarship Search** | Filter scholarships by country, study level, and amount with real-time results        | `pages/scholarship-finder.html`, `pages/scholarships.html` |
| **Scholarship Cards**  | Detailed cards with amount, deadline, eligibility requirements, and application links | `pages/scholarship-finder.html`                              |
| **Saved Scholarships** | Sidebar widget to save and track favorite scholarships                                | `pages/scholarship-finder.html`                              |

---

### 5. 📊 Application Tracker

| Feature                         | Description                                                                                                | Files Involved                                               |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| **Application Dashboard** | Track all university applications with stats grid (total, pending, accepted, rejected)                     | `pages/application-tracker.html`, `api/applications.php` |
| **Status Tracking**       | Application cards with status badges (Draft, In Progress, Submitted, Accepted, Rejected) and progress bars | `pages/application-tracker.html`                           |
| **Deadline Management**   | Sidebar with upcoming deadlines (sorted urgent → normal) and reminder buttons                             | `pages/application-tracker.html`                           |
| **Document Upload**       | Upload and manage application documents with verification status                                           | `pages/profile.html`                                       |

---

### 6. 📝 IELTS Preparation Suite

| Feature                     | Description                                                                                                                                                                                                   | Files Involved                                                                                 |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| **IELTS Information** | Comprehensive pages about what IELTS is and why choose EduBridge                                                                                                                                              | `pages/what-is-ielts.html`, `pages/why-edubridge-ielts.html`, `pages/why-idp-ielts.html` |
| **IELTS Preparation** | Full preparation courses with study plan generator (by current band, target band, test date) including weekly timeline                                                                                        | `pages/ielts-preparation.html`                                                               |
| **IELTS Mock Test**   | Interactive 15-question timed (20 min) mock test with difficulty selection (Easy/Medium/Hard), randomized questions covering Reading, Vocabulary, Grammar, and Logic. Shows estimated band score and feedback | `pages/ielts-mock-test.html`                                                                 |
| **Book IELTS Test**   | Test booking interface                                                                                                                                                                                        | `pages/book-ielts-test.html`, `api/ielts.php`                                              |
| **IELTS Resources**   | Tips organized in tabs (Reading, Writing, Listening, Speaking) with downloadable resources                                                                                                                    | `pages/ielts-preparation.html`                                                               |

---

### 7. 💳 Payment System

| Feature                            | Description                                                                  | Files Involved                                                         |
| ---------------------------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| **Multiple Payment Methods** | bKash, Nagad, Card, and Cash payments supported                              | `api/payment.php`, `api/payment_api.php`, `includes/payment.php` |
| **Payment Processing**       | Simulated payment processing with status tracking (pending, success, failed) | `api/payment_api.php`                                                |
| **Payment History**          | Track all past payments with transaction IDs                                 | `api/payment.php`                                                    |
| **Payment Modal**            | Beautiful payment modal with CSS animations                                  | `assets/css/payment-modal.css`, `assets/js/payment-manager.js`     |

---

### 8. 📊 Student Dashboard

| Feature                      | Description                                                                                          | Files Involved           |
| ---------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------ |
| **Bento Grid Layout**  | Modern dashboard with stat cards (applications, enrolled courses, profile completion, consultations) | `pages/dashboard.html` |
| **Learning Roadmap**   | Visual timeline of enrolled courses with progress indicators and completion status                   | `pages/dashboard.html` |
| **Smart Hero Section** | "Next Best Action" hero banner suggesting personalized actions like university matches               | `pages/dashboard.html` |
| **Quick Navigation**   | Sidebar with links to all tools (courses, applications, scholarships, IELTS mock test)               | `pages/dashboard.html` |

---

### 9. 🌍 Study Abroad Guide

| Feature                         | Description                                                                                                                            | Files Involved                                                                                           |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| **Why Study Abroad**      | Animated benefits page with floating shapes, stat showcase, success stories carousel, and journey timeline                             | `pages/why-study-abroad.html`                                                                          |
| **Where & What to Study** | Interactive country cards (USA, UK, Canada, Australia + more) with glassmorphism design, field-of-study grid, animated hero with globe | `pages/where-what-to-study.html`                                                                       |
| **How to Apply**          | Step-by-step application timeline (12-18 months), document checklists, expert tips, and common mistakes section                        | `pages/how-do-i-apply.html`                                                                            |
| **Study Destinations**    | Dedicated pages for USA, UK, Canada, and Australia with country-specific info, top universities, visa requirements                     | `pages/study-in-usa.html`, `study-in-uk.html`, `study-in-canada.html`, `study-in-australia.html` |
| **All Destinations**      | Comprehensive destinations overview page                                                                                               | `pages/destinations.html`                                                                              |

---

### 10. 📞 Contact & Consultation

| Feature                      | Description                                                                                                  | Files Involved                                |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------- |
| **Contact Form**       | Full contact form with validation (name, email, phone, subject, message) and submission notification         | `pages/contact.html`                        |
| **Live Chat**          | Live chat option (placeholder with phone fallback)                                                           | `pages/contact.html`                        |
| **Book Consultation**  | Consultation scheduling with counselor assignment                                                            | `api/api.php` (consultation_requests table) |
| **Office Locations**   | 3 office cards (Dhaka, Chittagong, Sylhet) with real-time open/closed status, get directions via Google Maps | `pages/contact.html`                        |
| **Social Media Links** | Facebook, Instagram, LinkedIn, YouTube, Twitter, WhatsApp follow buttons                                     | `pages/contact.html`                        |

---

### 11. 🔔 Notifications & UI

| Feature                           | Description                                                                  | Files Involved                                             |
| --------------------------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------- |
| **Toast Notifications**     | Animated toast notifications for success/error actions                       | `assets/js/professional-notifications.js`                |
| **3D Globe Heroes**         | Interactive Three.js wireframe globes on hero sections across multiple pages | `assets/js/globe-hero.js`, `assets/css/globe-hero.css` |
| **Animated Statistics**     | Counter animations for stats (students helped, success rate, partners)       | Multiple pages                                             |
| **Newsletter Subscription** | Email subscription form with preference management                           | DB:`newsletter_subscribers`                              |
| **Activity Logging**        | System-wide action logging with IP and user agent tracking                   | DB:`activity_logs`                                       |

---

### 12. ℹ️ About & Information

| Feature                                | Description                                                                                                          | Files Involved                               |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| **About Page**                   | Company info with 3D globe hero, intro section with stats, 6 service cards, and CTA                                  | `pages/about.html`                         |
| **Mobile-Responsive Navigation** | Full mobile menu with hamburger toggle, overlay, and slide-in panel                                                  | `index.html`, `assets/css/idp-style.css` |
| **Cost Calculator**              | Study abroad cost calculator with country, duration, and living style options (saved in `cost_calculations` table) | DB table exists, referenced in nav           |

---

### 13. 🛠️ Backend & Infrastructure

| Feature                  | Description                                                                                                                                                                                                                    | Files Involved                       |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------ |
| **RESTful API**    | PHP API endpoints for auth, courses, universities, payments, profiles, IELTS, applications                                                                                                                                     | `api/` directory (22 files)        |
| **MySQL Database** | 11 tables: users, user_sessions, password_reset_tokens, email_verification_tokens, applications, user_wishlist, payments, consultation_requests, contact_submissions, newsletter_subscribers, cost_calculations, activity_logs | `database/schema.sql`              |
| **Error Handling** | Centralized error handler with logging                                                                                                                                                                                         | `includes/error-handler.php`       |
| **Email Service**  | SMTP email service using PHPMailer                                                                                                                                                                                             | `includes/email_service.php`       |
| **Security**       | Input sanitization, prepared statements, password hashing, CSRF protection, .htaccess rules                                                                                                                                    | `includes/auth.php`, `.htaccess` |

---

---

## 💡 Suggested New & Innovative Features

### 🟢 High Impact / Easy to Add

| # | Feature                                   | Description                                                                                                                        | Impact Area         |
| - | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| 1 | **🤖 AI Study Abroad Chatbot**      | A conversational AI assistant on every page that answers FAQs about admissions, visa, IELTS, and deadlines using a knowledge base  | UX, Personalization |
| 2 | **📊 IELTS Progress Dashboard**     | Track mock test scores over time with charts showing improvement trends per skill area                                             | UX, Interactivity   |
| 3 | **📅 Intake Calendar**              | Visual calendar showing application deadlines for all universities/countries, filterable by intake season (Fall/Spring/Summer)     | UX, Performance     |
| 4 | **🔔 Smart Notification Center**    | Real-time push notifications for deadline reminders, application status updates, new scholarship matches, and IELTS prep reminders | UX, Personalization |
| 5 | **📄 Document Checklist Generator** | Auto-generate a personalized document checklist based on selected country + university + program                                   | UX, Accessibility   |

---

### 🟡 Medium Effort / High Value

| #  | Feature                                       | Description                                                                                                                                                  | Impact Area         |
| -- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------- |
| 6  |                                               |                                                                                                                                                              |                     |
| 7  | **📝 SOP/Personal Statement Builder**   | Guided wizard to help students write their Statement of Purpose with templates, tips, and AI-powered review                                                  | UX, Personalization |
| 8  | **💰 Study Abroad Cost Calculator 2.0** | Enhanced interactive calculator with currency conversion, breakdown by category (tuition, rent, food, transport, insurance), and comparison across countries | UX, Performance     |
|    |                                               |                                                                                                                                                              |                     |
| 10 | **📱 Student Community Forum**          | Discussion board where students can share experiences, ask questions, and connect by destination country                                                     | Interactivity, UX   |

---

### 🔵 Advanced / Differentiating

| #  | Feature                                      | Description                                                                                                                                                             | Impact Area                    |
| -- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| 11 |                                              |                                                                                                                                                                         |                                |
| 12 | **📊 Compare Universities Tool**       | Interactive side-by-side comparison of up to 3 universities on criteria like ranking, tuition, living cost, scholarship availability, and post-study work opportunities | UX, Design                     |
| 13 |                                              |                                                                                                                                                                         |                                |
| 14 | **👨‍🎓 Alumni Network**              | Connect with EduBridge alumni studying abroad for mentorship, country-specific advice, and networking                                                                   | Interactivity, Personalization |
| 15 |                                              |                                                                                                                                                                         |                                |
| 16 | **🔗 Visa Application Tracker**        | Separate tracker for the visa process (document collection → biometrics → interview → decision) with automated reminders                                             | UX, Reliability                |
| 17 | **📹 Live Webinar Integration**        | Scheduled webinars with university representatives, IELTS experts, and alumni, with in-app registration and reminders                                                   | Interactivity, UX              |
| 18 | **🧮 Loan / Financial Aid Calculator** | Help students plan finances with education loan calculators, EMI estimators, and bank partner comparisons                                                               | UX, Personalization            |

---

## 📈 Feature Summary

| Category                              | Count |
| ------------------------------------- | ----- |
| **Existing Feature Categories** | 13    |
| **Total Existing Sub-Features** | 50+   |
| **Suggested New Features**      | 18    |
| **High Impact / Easy to Add**   | 5     |
| **Medium Effort / High Value**  | 5     |
| **Advanced / Differentiating**  | 8     |

---

> **Last Updated:** February 13, 2026
