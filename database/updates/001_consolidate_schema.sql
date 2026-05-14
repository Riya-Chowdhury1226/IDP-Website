-- Migration: Schema Consolidation
-- Applies schema changes to existing databases
-- Run this AFTER backing up your data

USE idp_website;

-- 1. Add 'role' column to users table if it doesn't exist
ALTER TABLE users ADD COLUMN IF NOT EXISTS role ENUM('student', 'admin', 'counselor') DEFAULT 'student' AFTER email_verified;

-- 2. Add expires_at index to user_sessions for cleanup queries
ALTER TABLE user_sessions ADD INDEX IF NOT EXISTS idx_expires_at (expires_at);

-- 3. Add soft-delete to payment_records
ALTER TABLE payment_records ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP NULL AFTER status;

-- 4. Fix payment method ENUM: change 'cash' to 'bank' if applicable
-- NOTE: Only run this if your payment_records uses 'cash' instead of 'bank'
-- ALTER TABLE payment_records MODIFY COLUMN method ENUM('bkash', 'nagad', 'card', 'bank') NOT NULL;

-- 5. Add 'pending' to applications status enum
ALTER TABLE applications MODIFY COLUMN status ENUM('draft', 'pending', 'submitted', 'under_review', 'interview', 'offer', 'rejected', 'accepted') DEFAULT 'draft';

-- 6. Add missing columns to education_history (merged from education_background)
ALTER TABLE education_history ADD COLUMN IF NOT EXISTS grade_scale VARCHAR(20) AFTER grade;
ALTER TABLE education_history ADD COLUMN IF NOT EXISTS country VARCHAR(50) AFTER grade_scale;
ALTER TABLE education_history ADD COLUMN IF NOT EXISTS status ENUM('completed', 'ongoing', 'discontinued') DEFAULT 'completed' AFTER country;

-- 7. Add missing columns to courses (merged from both definitions)
ALTER TABLE courses ADD COLUMN IF NOT EXISTS university_id INT AFTER university;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS max_students INT DEFAULT 0 AFTER intake;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS current_students INT DEFAULT 0 AFTER max_students;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS discount INT DEFAULT 0 AFTER current_students;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS schedule VARCHAR(100) AFTER discount;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS tags VARCHAR(255) AFTER schedule;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE AFTER tags;

-- 8. Make payment_id optional in course_enrollments (for free courses)
ALTER TABLE course_enrollments MODIFY COLUMN payment_id INT NULL;

-- 9. Update admin user to have admin role
UPDATE users SET role = 'admin' WHERE email = 'admin@idp.com';
