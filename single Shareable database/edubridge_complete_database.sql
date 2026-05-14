-- =============================================================================
-- EDUBRIDGE BD - COMPLETE DATABASE SETUP
-- =============================================================================
-- Single import file for full database setup
-- Just import this file in phpMyAdmin or run: mysql -u root < edubridge_complete_database.sql
-- 
-- This creates:
--   - The database (idp_website)
--   - All 22 tables with proper foreign keys
--   - Sample data (universities, courses, IELTS centers, testimonials, etc.)
--   - Admin user (admin@idp.com / admin123)
--
-- Generated: February 2026
-- =============================================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET AUTOCOMMIT = 0;
START TRANSACTION;
SET time_zone = "+06:00";
SET NAMES utf8mb4;

-- =============================================================================
-- DATABASE
-- =============================================================================

CREATE DATABASE IF NOT EXISTS `idp_website` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `idp_website`;

-- =============================================================================
-- TABLE 1: users (core - no dependencies)
-- =============================================================================

CREATE TABLE IF NOT EXISTS `users` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `first_name` VARCHAR(50) NOT NULL,
    `last_name` VARCHAR(50) NOT NULL,
    `email` VARCHAR(100) UNIQUE NOT NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(20),
    `date_of_birth` DATE,
    `gender` ENUM('Male', 'Female', 'Other'),
    `nationality` VARCHAR(50),
    `profile_image` VARCHAR(255),
    `email_verified` BOOLEAN DEFAULT FALSE,
    `role` ENUM('student', 'admin', 'counselor') DEFAULT 'student',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 2: user_sessions (depends on: users)
-- =============================================================================

CREATE TABLE IF NOT EXISTS `user_sessions` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `session_token` VARCHAR(255) UNIQUE NOT NULL,
    `expires_at` DATETIME NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    INDEX `idx_session_token` (`session_token`),
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_expires_at` (`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 3: password_reset_tokens (depends on: users)
-- =============================================================================

CREATE TABLE IF NOT EXISTS `password_reset_tokens` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `token` VARCHAR(255) UNIQUE NOT NULL,
    `expires_at` DATETIME NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    INDEX `idx_token` (`token`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 4: email_verification_tokens (depends on: users)
-- =============================================================================

CREATE TABLE IF NOT EXISTS `email_verification_tokens` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `token` VARCHAR(255) UNIQUE NOT NULL,
    `expires_at` DATETIME NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    INDEX `idx_token` (`token`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 5: education_history (depends on: users)
-- =============================================================================

CREATE TABLE IF NOT EXISTS `education_history` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `institution` VARCHAR(200) NOT NULL,
    `degree` VARCHAR(100) NOT NULL,
    `field_of_study` VARCHAR(100) NOT NULL,
    `start_date` DATE NOT NULL,
    `end_date` DATE,
    `grade` VARCHAR(20),
    `grade_scale` VARCHAR(20),
    `country` VARCHAR(50),
    `status` ENUM('completed', 'ongoing', 'discontinued') DEFAULT 'completed',
    `activities` TEXT,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    INDEX `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 6: study_preferences (depends on: users)
-- =============================================================================

CREATE TABLE IF NOT EXISTS `study_preferences` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `preferred_countries` JSON,
    `preferred_study_levels` JSON,
    `fields_of_interest` JSON,
    `budget_range` VARCHAR(50),
    `preferred_intakes` JSON,
    `accommodation_preference` ENUM('on-campus', 'off-campus', 'any') DEFAULT 'any',
    `work_study` BOOLEAN DEFAULT FALSE,
    `scholarship_required` BOOLEAN DEFAULT FALSE,
    `additional_info` TEXT,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    UNIQUE KEY `unique_user_preferences` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 7: user_documents (depends on: users)
-- =============================================================================

CREATE TABLE IF NOT EXISTS `user_documents` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `document_type` VARCHAR(50) NOT NULL,
    `file_name` VARCHAR(255) NOT NULL,
    `original_name` VARCHAR(255) NOT NULL,
    `file_size` INT NOT NULL,
    `mime_type` VARCHAR(100) NOT NULL,
    `status` ENUM('pending', 'verified', 'rejected') DEFAULT 'pending',
    `verification_notes` TEXT,
    `verified_at` TIMESTAMP NULL,
    `verified_by` INT,
    `rejection_reason` TEXT,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`verified_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_document_type` (`document_type`),
    INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 8: universities (no dependencies)
-- =============================================================================

CREATE TABLE IF NOT EXISTS `universities` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL,
    `country` VARCHAR(100) NOT NULL,
    `city` VARCHAR(100),
    `website` VARCHAR(255),
    `ranking_world` INT,
    `ranking_national` INT,
    `is_partner` BOOLEAN DEFAULT FALSE,
    `description` TEXT,
    `logo_url` VARCHAR(255),
    `acceptance_rate` DECIMAL(5,2),
    `student_population` INT,
    `international_students_pct` DECIMAL(4,1),
    `tuition_range` VARCHAR(100),
    `tuition_min` DECIMAL(10,2),
    `tuition_max` DECIMAL(10,2),
    `currency` VARCHAR(3) DEFAULT 'USD',
    `ielts_min` DECIMAL(2,1),
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_country` (`country`),
    INDEX `idx_ranking` (`ranking_world`),
    INDEX `idx_partner` (`is_partner`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 9: courses (depends on: universities)
-- =============================================================================

CREATE TABLE IF NOT EXISTS `courses` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL,
    `description` TEXT,
    `university` VARCHAR(255),
    `university_id` INT,
    `country` VARCHAR(100),
    `duration` VARCHAR(50),
    `level` ENUM('undergraduate', 'graduate', 'postgraduate', 'phd') DEFAULT 'graduate',
    `instructor` VARCHAR(100),
    `fee` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    `category` VARCHAR(100),
    `intake` VARCHAR(50),
    `max_students` INT DEFAULT 0,
    `current_students` INT DEFAULT 0,
    `discount` INT DEFAULT 0,
    `schedule` VARCHAR(100),
    `tags` VARCHAR(255),
    `is_active` BOOLEAN DEFAULT TRUE,
    `status` ENUM('active', 'inactive', 'draft', 'archived') DEFAULT 'active',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`university_id`) REFERENCES `universities`(`id`) ON DELETE SET NULL,
    INDEX `idx_country` (`country`),
    INDEX `idx_level` (`level`),
    INDEX `idx_status` (`status`),
    INDEX `idx_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 10: university_courses (depends on: universities)
-- =============================================================================

CREATE TABLE IF NOT EXISTS `university_courses` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `university_id` INT NOT NULL,
    `name` VARCHAR(200) NOT NULL,
    `level` ENUM('Foundation', 'Undergraduate', 'Postgraduate', 'PhD') NOT NULL,
    `duration_months` INT NOT NULL,
    `tuition_annual` DECIMAL(10,2),
    `currency` VARCHAR(3) DEFAULT 'USD',
    `ielts_requirement` DECIMAL(2,1),
    `intake_months` VARCHAR(100),
    `application_deadline` VARCHAR(100),
    `description` TEXT,
    `career_outcomes` TEXT,
    `is_popular` BOOLEAN DEFAULT FALSE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`university_id`) REFERENCES `universities`(`id`) ON DELETE CASCADE,
    INDEX `idx_university` (`university_id`),
    INDEX `idx_level` (`level`),
    INDEX `idx_popular` (`is_popular`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 11: user_wishlist (depends on: users)
-- =============================================================================

CREATE TABLE IF NOT EXISTS `user_wishlist` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `course_name` VARCHAR(100) NOT NULL,
    `university` VARCHAR(100) NOT NULL,
    `country` VARCHAR(50) NOT NULL,
    `course_url` VARCHAR(255),
    `notes` TEXT,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    UNIQUE KEY `unique_user_course` (`user_id`, `course_name`, `university`),
    INDEX `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 12: payment_records (depends on: users, courses)
-- =============================================================================

CREATE TABLE IF NOT EXISTS `payment_records` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `course_id` INT NOT NULL,
    `amount` DECIMAL(12, 2) NOT NULL,
    `method` ENUM('bkash', 'nagad', 'card', 'bank') NOT NULL,
    `transaction_id` VARCHAR(50) UNIQUE,
    `payment_info` JSON,
    `transaction_info` JSON,
    `status` ENUM('pending', 'processing', 'completed', 'failed', 'refunded') DEFAULT 'pending',
    `deleted_at` TIMESTAMP NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`course_id`) REFERENCES `courses`(`id`) ON DELETE RESTRICT,
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_course_id` (`course_id`),
    INDEX `idx_transaction_id` (`transaction_id`),
    INDEX `idx_status` (`status`),
    INDEX `idx_method` (`method`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 13: course_enrollments (depends on: users, courses, payment_records)
-- =============================================================================

CREATE TABLE IF NOT EXISTS `course_enrollments` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `course_id` INT NOT NULL,
    `payment_id` INT,
    `status` ENUM('pending', 'active', 'completed', 'suspended', 'cancelled', 'expired') DEFAULT 'pending',
    `progress` INT DEFAULT 0,
    `enrolled_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `completed_at` TIMESTAMP NULL,
    `last_accessed` TIMESTAMP NULL,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`course_id`) REFERENCES `courses`(`id`) ON DELETE RESTRICT,
    FOREIGN KEY (`payment_id`) REFERENCES `payment_records`(`id`) ON DELETE SET NULL,
    UNIQUE KEY `unique_enrollment` (`user_id`, `course_id`),
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_course_id` (`course_id`),
    INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 14: applications (depends on: users)
-- =============================================================================

CREATE TABLE IF NOT EXISTS `applications` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `university` VARCHAR(100) NOT NULL,
    `course` VARCHAR(100) NOT NULL,
    `country` VARCHAR(50) NOT NULL,
    `application_id` VARCHAR(50),
    `status` ENUM('draft', 'pending', 'submitted', 'under_review', 'interview', 'offer', 'rejected', 'accepted') DEFAULT 'draft',
    `application_deadline` DATE,
    `submission_date` DATE,
    `decision_date` DATE,
    `tuition_fee` DECIMAL(10,2),
    `scholarship_amount` DECIMAL(10,2),
    `notes` TEXT,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 15: consultation_requests (depends on: users - optional)
-- =============================================================================

CREATE TABLE IF NOT EXISTS `consultation_requests` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT,
    `name` VARCHAR(100) NOT NULL,
    `email` VARCHAR(100) NOT NULL,
    `phone` VARCHAR(20) NOT NULL,
    `destination` VARCHAR(50) NOT NULL,
    `preferred_course` VARCHAR(100),
    `study_level` ENUM('Undergraduate', 'Graduate', 'Postgraduate', 'PhD'),
    `budget_range` VARCHAR(50),
    `preferred_intake` VARCHAR(50),
    `message` TEXT,
    `status` ENUM('pending', 'contacted', 'scheduled', 'completed', 'cancelled') DEFAULT 'pending',
    `assigned_counselor` INT,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_status` (`status`),
    INDEX `idx_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 16: newsletter_subscribers (no dependencies)
-- =============================================================================

CREATE TABLE IF NOT EXISTS `newsletter_subscribers` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `email` VARCHAR(100) UNIQUE NOT NULL,
    `name` VARCHAR(100),
    `preferences` JSON,
    `is_active` BOOLEAN DEFAULT TRUE,
    `subscribed_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `unsubscribed_at` TIMESTAMP NULL,
    INDEX `idx_email` (`email`),
    INDEX `idx_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 17: course_inquiries (depends on: users - optional)
-- =============================================================================

CREATE TABLE IF NOT EXISTS `course_inquiries` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT,
    `name` VARCHAR(100) NOT NULL,
    `email` VARCHAR(100) NOT NULL,
    `phone` VARCHAR(20),
    `course_name` VARCHAR(100) NOT NULL,
    `university` VARCHAR(100),
    `country` VARCHAR(50) NOT NULL,
    `study_level` ENUM('Undergraduate', 'Graduate', 'Postgraduate', 'PhD') NOT NULL,
    `preferred_intake` VARCHAR(50),
    `message` TEXT,
    `status` ENUM('new', 'processed', 'responded') DEFAULT 'new',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_status` (`status`),
    INDEX `idx_country` (`country`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 18: contact_submissions (depends on: users - optional)
-- =============================================================================

CREATE TABLE IF NOT EXISTS `contact_submissions` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT,
    `name` VARCHAR(100) NOT NULL,
    `email` VARCHAR(100) NOT NULL,
    `phone` VARCHAR(20),
    `subject` VARCHAR(200) NOT NULL,
    `message` TEXT NOT NULL,
    `attachment` VARCHAR(255),
    `status` ENUM('new', 'read', 'responded', 'closed') DEFAULT 'new',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    INDEX `idx_status` (`status`),
    INDEX `idx_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 19: ielts_test_centers (no dependencies)
-- =============================================================================

CREATE TABLE IF NOT EXISTS `ielts_test_centers` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(200) NOT NULL,
    `city` VARCHAR(100) NOT NULL,
    `address` TEXT,
    `phone` VARCHAR(50),
    `email` VARCHAR(100),
    `test_types` VARCHAR(100),
    `website` VARCHAR(255),
    `google_maps_url` VARCHAR(500),
    `is_active` BOOLEAN DEFAULT TRUE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_city` (`city`),
    INDEX `idx_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 20: ielts_test_dates (depends on: ielts_test_centers)
-- =============================================================================

CREATE TABLE IF NOT EXISTS `ielts_test_dates` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `test_center_id` INT NOT NULL,
    `test_type` ENUM('Academic', 'General Training', 'UKVI Academic', 'UKVI General') NOT NULL,
    `test_format` ENUM('Paper', 'Computer') NOT NULL,
    `test_date` DATE NOT NULL,
    `registration_deadline` DATE NOT NULL,
    `results_date` DATE,
    `fee_bdt` DECIMAL(10,2),
    `available_seats` INT,
    `is_available` BOOLEAN DEFAULT TRUE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`test_center_id`) REFERENCES `ielts_test_centers`(`id`),
    INDEX `idx_date` (`test_date`),
    INDEX `idx_type` (`test_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 21: cost_calculations (depends on: users - optional)
-- =============================================================================

CREATE TABLE IF NOT EXISTS `cost_calculations` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT,
    `session_id` VARCHAR(100),
    `country` VARCHAR(50) NOT NULL,
    `duration_years` INT NOT NULL,
    `tuition_range` VARCHAR(50),
    `living_style` ENUM('basic', 'moderate', 'comfortable') NOT NULL,
    `calculated_costs` JSON NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_country` (`country`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 22: activity_logs (depends on: users - optional)
-- =============================================================================

CREATE TABLE IF NOT EXISTS `activity_logs` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT,
    `action` VARCHAR(100) NOT NULL,
    `entity_type` VARCHAR(50),
    `entity_id` INT,
    `details` JSON,
    `ip_address` VARCHAR(45),
    `user_agent` TEXT,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_action` (`action`),
    INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 23: testimonials (no dependencies)
-- =============================================================================

CREATE TABLE IF NOT EXISTS `testimonials` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `student_name` VARCHAR(100) NOT NULL,
    `photo_url` VARCHAR(255),
    `university` VARCHAR(200) NOT NULL,
    `course` VARCHAR(200) NOT NULL,
    `country` VARCHAR(50) NOT NULL,
    `year_started` INT,
    `ielts_score` DECIMAL(2,1),
    `testimonial` TEXT NOT NULL,
    `video_url` VARCHAR(255),
    `is_verified` BOOLEAN DEFAULT TRUE,
    `is_featured` BOOLEAN DEFAULT FALSE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TABLE 24: blog_posts (no dependencies)
-- =============================================================================

CREATE TABLE IF NOT EXISTS `blog_posts` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `title` VARCHAR(255) NOT NULL,
    `slug` VARCHAR(255) UNIQUE NOT NULL,
    `category` ENUM('IELTS Tips', 'Study Abroad', 'Visa Guide', 'Student Life', 'Scholarships', 'University Guide') NOT NULL,
    `excerpt` TEXT,
    `content` LONGTEXT NOT NULL,
    `featured_image` VARCHAR(255),
    `author_name` VARCHAR(100),
    `views` INT DEFAULT 0,
    `is_published` BOOLEAN DEFAULT TRUE,
    `published_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_category` (`category`),
    INDEX `idx_published` (`is_published`),
    INDEX `idx_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =============================================================================
--
--                        SAMPLE DATA INSERTS
--
-- =============================================================================


-- =============================================================================
-- ADMIN USER (password: admin123)
-- =============================================================================

INSERT IGNORE INTO `users` (`first_name`, `last_name`, `email`, `password_hash`, `email_verified`, `role`) VALUES 
('Admin', 'User', 'admin@idp.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', TRUE, 'admin');


-- =============================================================================
-- UNIVERSITIES - USA (IDs 1-5)
-- =============================================================================

INSERT INTO `universities` (`name`, `country`, `city`, `ranking_world`, `tuition_min`, `tuition_max`, `currency`, `ielts_min`, `acceptance_rate`, `is_partner`, `website`, `description`) VALUES

('Arizona State University', 'USA', 'Tempe, Arizona', 185, 32000, 48000, 'USD', 6.0, 88.0, TRUE, 
'https://www.asu.edu',
'Arizona State University is one of the largest public universities in the US, known for innovation and research. Popular among international students for its diverse programs and supportive environment.'),

('University of South Florida', 'USA', 'Tampa, Florida', 201, 28000, 42000, 'USD', 6.5, 49.0, TRUE,
'https://www.usf.edu',
'USF is a top-50 public research university with strong programs in engineering, medicine, and business. Located in sunny Tampa with excellent internship opportunities.'),

('San Jose State University', 'USA', 'San Jose, California', 801, 20000, 35000, 'USD', 6.0, 68.0, TRUE,
'https://www.sjsu.edu',
'Located in the heart of Silicon Valley, SJSU offers excellent opportunities for tech-focused students with direct industry connections to major companies.'),

('Illinois Institute of Technology', 'USA', 'Chicago, Illinois', 401, 48000, 55000, 'USD', 6.5, 52.0, TRUE,
'https://www.iit.edu',
'IIT is a private research university in Chicago known for engineering, architecture, and science programs with strong industry partnerships.'),

('University of Massachusetts Boston', 'USA', 'Boston, Massachusetts', 701, 35000, 45000, 'USD', 6.5, 75.0, TRUE,
'https://www.umb.edu',
'UMass Boston offers affordable quality education in one of America''s best college cities with excellent research opportunities.');


-- =============================================================================
-- UNIVERSITIES - UK (IDs 6-10)
-- =============================================================================

INSERT INTO `universities` (`name`, `country`, `city`, `ranking_world`, `tuition_min`, `tuition_max`, `currency`, `ielts_min`, `acceptance_rate`, `is_partner`, `website`, `description`) VALUES

('Coventry University', 'UK', 'Coventry', 571, 16000, 22000, 'GBP', 6.0, 82.0, TRUE,
'https://www.coventry.ac.uk',
'Coventry University is known for its career-focused courses, modern facilities, and strong industry links. Consistently ranked among the top modern universities in the UK.'),

('University of Hertfordshire', 'UK', 'Hatfield', 801, 14500, 18000, 'GBP', 6.0, 78.0, TRUE,
'https://www.herts.ac.uk',
'Located just 25 minutes from London, University of Hertfordshire offers excellent graduate employment rates and purpose-built campus facilities.'),

('De Montfort University', 'UK', 'Leicester', 801, 14750, 17500, 'GBP', 6.0, 85.0, TRUE,
'https://www.dmu.ac.uk',
'DMU is known for creative arts, technology, and business programs. Strong focus on employability with excellent industry partnerships.'),

('University of Greenwich', 'UK', 'London', 801, 15100, 19000, 'GBP', 6.0, 80.0, TRUE,
'https://www.gre.ac.uk',
'With campuses in London and Kent, Greenwich offers a unique learning environment in historic settings with modern facilities.'),

('University of the West of England', 'UK', 'Bristol', 601, 15000, 18500, 'GBP', 6.0, 77.0, TRUE,
'https://www.uwe.ac.uk',
'UWE Bristol is known for applied learning, excellent employability outcomes, and strong connections with local businesses.');


-- =============================================================================
-- UNIVERSITIES - CANADA (IDs 11-15)
-- =============================================================================

INSERT INTO `universities` (`name`, `country`, `city`, `ranking_world`, `tuition_min`, `tuition_max`, `currency`, `ielts_min`, `acceptance_rate`, `is_partner`, `website`, `description`) VALUES

('Conestoga College', 'Canada', 'Kitchener, Ontario', NULL, 16000, 22000, 'CAD', 6.0, 75.0, TRUE,
'https://www.conestogac.on.ca',
'Conestoga College is one of Ontario''s fastest-growing colleges with industry-relevant programs and excellent co-op opportunities.'),

('Seneca College', 'Canada', 'Toronto, Ontario', NULL, 15000, 21000, 'CAD', 6.0, 80.0, TRUE,
'https://www.senecacollege.ca',
'Located in Toronto, Seneca offers career-focused programs with strong employer connections and pathways to university degrees.'),

('University of Windsor', 'Canada', 'Windsor, Ontario', 701, 28000, 38000, 'CAD', 6.5, 65.0, TRUE,
'https://www.uwindsor.ca',
'University of Windsor offers affordable tuition with excellent programs in engineering, business, and law. Close proximity to Detroit provides unique opportunities.'),

('Brock University', 'Canada', 'St. Catharines, Ontario', 801, 26000, 35000, 'CAD', 6.5, 72.0, TRUE,
'https://brocku.ca',
'Brock University is known for co-op programs, small class sizes, and beautiful campus in the Niagara region.'),

('Thompson Rivers University', 'Canada', 'Kamloops, BC', 801, 18000, 25000, 'CAD', 6.5, 85.0, TRUE,
'https://www.tru.ca',
'TRU offers flexible learning options with open admission policies and beautiful mountain campus setting.');


-- =============================================================================
-- UNIVERSITIES - AUSTRALIA (IDs 16-20)
-- =============================================================================

INSERT INTO `universities` (`name`, `country`, `city`, `ranking_world`, `tuition_min`, `tuition_max`, `currency`, `ielts_min`, `acceptance_rate`, `is_partner`, `website`, `description`) VALUES

('Deakin University', 'Australia', 'Melbourne, Victoria', 266, 32000, 45000, 'AUD', 6.0, 70.0, TRUE,
'https://www.deakin.edu.au',
'Deakin University is known for flexible study options, industry connections, and excellent student support services across multiple campuses.'),

('Griffith University', 'Australia', 'Brisbane, Queensland', 243, 29000, 42000, 'AUD', 6.5, 75.0, TRUE,
'https://www.griffith.edu.au',
'Griffith offers a comprehensive range of programs with strong focus on sustainability, Asia-Pacific engagement, and social innovation.'),

('La Trobe University', 'Australia', 'Melbourne, Victoria', 242, 30000, 43000, 'AUD', 6.0, 68.0, TRUE,
'https://www.latrobe.edu.au',
'La Trobe is known for health sciences, business, and humanities programs with excellent research facilities and industry partnerships.'),

('Western Sydney University', 'Australia', 'Sydney, NSW', 143, 28000, 40000, 'AUD', 6.5, 80.0, TRUE,
'https://www.westernsydney.edu.au',
'Western Sydney University offers affordable education with strong employment outcomes and diverse campus locations across Sydney.'),

('University of South Australia', 'Australia', 'Adelaide, SA', 326, 31000, 44000, 'AUD', 6.0, 72.0, TRUE,
'https://www.unisa.edu.au',
'UniSA is Australia''s University of Enterprise with strong industry connections, innovative research, and excellent student support.');


-- =============================================================================
-- UNIVERSITY COURSES - Computer Science / IT
-- =============================================================================

INSERT INTO `university_courses` (`university_id`, `name`, `level`, `duration_months`, `tuition_annual`, `currency`, `ielts_requirement`, `intake_months`, `description`, `career_outcomes`, `is_popular`) VALUES

(1, 'Master of Computer Science', 'Postgraduate', 24, 42000, 'USD', 6.5, 
'August, January',
'Comprehensive program covering AI, machine learning, software engineering, and data science. Includes thesis and non-thesis options.',
'Software Engineer, Data Scientist, AI/ML Engineer, Systems Architect', TRUE),

(3, 'Master of Science in Software Engineering', 'Postgraduate', 24, 35000, 'USD', 6.5,
'August, January',
'Industry-focused program with direct connections to Silicon Valley companies. Emphasis on practical skills and current technologies.',
'Software Developer, DevOps Engineer, Technical Lead', TRUE),

(6, 'MSc Computer Science', 'Postgraduate', 12, 18000, 'GBP', 6.0,
'September, January',
'Intensive one-year program covering modern computing concepts including cybersecurity, cloud computing, and software development.',
'Software Developer, IT Consultant, Systems Analyst', TRUE),

(11, 'Computer Applications Development', 'Postgraduate', 12, 17500, 'CAD', 6.5,
'September, January, May',
'Hands-on diploma program focused on full-stack development, mobile applications, and enterprise software.',
'Application Developer, Web Developer, Mobile Developer', TRUE),

(16, 'Master of Information Technology', 'Postgraduate', 24, 38000, 'AUD', 6.5,
'March, July',
'Flexible IT program with specializations in cloud computing, cybersecurity, and data analytics.',
'IT Manager, Cloud Architect, Security Analyst', TRUE);


-- =============================================================================
-- UNIVERSITY COURSES - Business / MBA
-- =============================================================================

INSERT INTO `university_courses` (`university_id`, `name`, `level`, `duration_months`, `tuition_annual`, `currency`, `ielts_requirement`, `intake_months`, `description`, `career_outcomes`, `is_popular`) VALUES

(2, 'Master of Business Administration (MBA)', 'Postgraduate', 24, 45000, 'USD', 6.5,
'August, January',
'AACSB-accredited MBA program with concentrations in finance, marketing, and entrepreneurship.',
'Business Analyst, Marketing Manager, Finance Manager', TRUE),

(7, 'MBA', 'Postgraduate', 12, 17500, 'GBP', 6.5,
'September, January',
'One-year intensive MBA with practical business projects and strong industry networking opportunities.',
'Business Consultant, Project Manager, General Manager', TRUE),

(13, 'MBA - International Accounting and Finance', 'Postgraduate', 16, 38000, 'CAD', 7.0,
'September, January',
'Specialized MBA focusing on global finance and accounting practices with CPA pathway opportunities.',
'Financial Analyst, Accountant, CFO', TRUE),

(17, 'Master of Business Administration', 'Postgraduate', 24, 37000, 'AUD', 6.5,
'February, July',
'Flexible MBA with industry placements and focus on innovation and sustainable business practices.',
'Business Manager, Operations Director, Entrepreneur', TRUE);


-- =============================================================================
-- UNIVERSITY COURSES - Engineering
-- =============================================================================

INSERT INTO `university_courses` (`university_id`, `name`, `level`, `duration_months`, `tuition_annual`, `currency`, `ielts_requirement`, `intake_months`, `description`, `career_outcomes`, `is_popular`) VALUES

(4, 'Master of Science in Electrical Engineering', 'Postgraduate', 24, 52000, 'USD', 6.5,
'August, January',
'Advanced engineering program with specializations in power systems, communications, and control systems.',
'Electrical Engineer, Controls Engineer, R&D Engineer', TRUE),

(8, 'MSc Engineering Management', 'Postgraduate', 12, 16500, 'GBP', 6.0,
'September, January',
'Combines engineering principles with management skills for technical leadership roles.',
'Engineering Manager, Project Director, Operations Manager', TRUE),

(14, 'Master of Engineering', 'Postgraduate', 16, 32000, 'CAD', 6.5,
'September, January',
'Research-focused engineering program with options in mechanical, electrical, and civil engineering.',
'Research Engineer, Design Engineer, Technical Consultant', FALSE),

(19, 'Master of Engineering', 'Postgraduate', 24, 36000, 'AUD', 6.5,
'February, July',
'Professional engineering program with pathways to Engineers Australia accreditation.',
'Civil Engineer, Mechanical Engineer, Project Engineer', TRUE);


-- =============================================================================
-- IELTS TEST CENTERS IN BANGLADESH
-- =============================================================================

INSERT INTO `ielts_test_centers` (`name`, `city`, `address`, `phone`, `email`, `test_types`, `website`, `google_maps_url`, `is_active`) VALUES

('British Council Dhaka', 'Dhaka', 
'5 Fuller Road, Dhaka 1000, Bangladesh',
'+880 2 8961 8905', 'ielts.dhaka@britishcouncil.org',
'Academic, General Training, UKVI',
'https://www.britishcouncil.org.bd/en/exam/ielts',
'https://goo.gl/maps/example1', TRUE),

('British Council Chittagong', 'Chittagong',
'House 45, Road 2, O.R. Nizam Road, Chittagong',
'+880 31 2852678', 'ielts.chittagong@britishcouncil.org',
'Academic, General Training',
'https://www.britishcouncil.org.bd/en/exam/ielts',
'https://goo.gl/maps/example2', TRUE),

('IDP Dhaka - Suvastu Tower', 'Dhaka',
'Level 7, Suvastu Tower, 69/1 Panthapath, Dhaka 1205',
'+880 2 9612 0055', 'ielts.dhaka@idp.com',
'Academic, General Training, UKVI',
'https://www.idp.com/bangladesh/',
'https://goo.gl/maps/example3', TRUE),

('IDP Dhaka - Banani', 'Dhaka',
'House 44, Road 16, Banani, Dhaka 1213',
'+880 2 5882 0844', 'ielts.banani@idp.com',
'Academic, General Training',
'https://www.idp.com/bangladesh/',
'https://goo.gl/maps/example4', TRUE),

('IDP Sylhet', 'Sylhet',
'House 23, Jalalabad Housing, Sylhet',
'+880 821 2823456', 'ielts.sylhet@idp.com',
'Academic, General Training',
'https://www.idp.com/bangladesh/',
'https://goo.gl/maps/example5', TRUE),

('British Council Sylhet', 'Sylhet',
'Laldighirpar, Sylhet 3100',
'+880 821 2711722', 'ielts.sylhet@britishcouncil.org',
'Academic, General Training',
'https://www.britishcouncil.org.bd/en/exam/ielts',
'https://goo.gl/maps/example6', TRUE);


-- =============================================================================
-- IELTS TEST DATES (2026)
-- =============================================================================

INSERT INTO `ielts_test_dates` (`test_center_id`, `test_type`, `test_format`, `test_date`, `registration_deadline`, `results_date`, `fee_bdt`, `available_seats`, `is_available`) VALUES

-- British Council Dhaka - January 2026
(1, 'Academic', 'Computer', '2026-01-11', '2025-12-28', '2026-01-14', 24500, 50, TRUE),
(1, 'Academic', 'Paper', '2026-01-18', '2026-01-04', '2026-01-31', 24500, 40, TRUE),
(1, 'General Training', 'Computer', '2026-01-25', '2026-01-11', '2026-01-28', 24500, 30, TRUE),
(1, 'UKVI Academic', 'Computer', '2026-01-15', '2026-01-01', '2026-01-18', 27000, 25, TRUE),

-- British Council Dhaka - February 2026
(1, 'Academic', 'Computer', '2026-02-08', '2026-01-25', '2026-02-11', 24500, 50, TRUE),
(1, 'Academic', 'Paper', '2026-02-15', '2026-02-01', '2026-02-28', 24500, 40, TRUE),
(1, 'General Training', 'Computer', '2026-02-22', '2026-02-08', '2026-02-25', 24500, 30, TRUE),

-- IDP Dhaka - January 2026
(3, 'Academic', 'Computer', '2026-01-09', '2025-12-26', '2026-01-12', 24500, 45, TRUE),
(3, 'Academic', 'Computer', '2026-01-16', '2026-01-02', '2026-01-19', 24500, 45, TRUE),
(3, 'General Training', 'Computer', '2026-01-23', '2026-01-09', '2026-01-26', 24500, 35, TRUE),
(3, 'UKVI Academic', 'Computer', '2026-01-20', '2026-01-06', '2026-01-23', 27000, 20, TRUE),

-- IDP Dhaka - February 2026
(3, 'Academic', 'Computer', '2026-02-06', '2026-01-23', '2026-02-09', 24500, 45, TRUE),
(3, 'Academic', 'Computer', '2026-02-13', '2026-01-30', '2026-02-16', 24500, 45, TRUE),
(3, 'General Training', 'Computer', '2026-02-20', '2026-02-06', '2026-02-23', 24500, 35, TRUE);


-- =============================================================================
-- TESTIMONIALS
-- =============================================================================

INSERT INTO `testimonials` (`student_name`, `university`, `course`, `country`, `year_started`, `ielts_score`, `testimonial`, `is_featured`) VALUES

('Rahul Ahmed', 'Arizona State University', 'MS Computer Science', 'USA', 2024, 7.0,
'EduBridge helped me throughout my entire application journey. From selecting the right universities to preparing for my visa interview, their counselors were always available. I got admitted with a scholarship!',
TRUE),

('Fatima Rahman', 'Coventry University', 'MSc Data Science', 'UK', 2024, 6.5,
'I was confused about whether to choose UK or Canada. The team at EduBridge analyzed my profile and suggested UK would be better for my career goals. Now I am studying my dream course in the UK.',
TRUE),

('Mohammad Hasan', 'Conestoga College', 'Computer Applications Development', 'Canada', 2023, 6.0,
'The IELTS preparation support and application guidance from EduBridge made my study abroad dream come true. Their team is very professional and supportive.',
TRUE),

('Nusrat Jahan', 'Deakin University', 'Master of Information Technology', 'Australia', 2024, 6.5,
'From my first consultation to landing in Melbourne, EduBridge was with me every step. Special thanks to the visa team for their excellent support.',
FALSE);


-- =============================================================================
-- DONE
-- =============================================================================

COMMIT;

SELECT '========================================' AS '';
SELECT '  EduBridge BD Database Setup Complete' AS Status;
SELECT '========================================' AS '';
SELECT CONCAT('  Tables created: ', COUNT(*)) AS Info FROM information_schema.tables WHERE table_schema = 'idp_website';
SELECT '  Admin login: admin@idp.com / admin123' AS Info;
SELECT '  Database: idp_website' AS Info;
SELECT '========================================' AS '';
