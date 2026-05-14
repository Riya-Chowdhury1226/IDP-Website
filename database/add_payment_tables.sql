-- Payment System Migration Script
-- Run this to add payment and enrollment tables to existing database

USE idp_website;

-- Courses table (for available courses)
CREATE TABLE IF NOT EXISTS courses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    university VARCHAR(255),
    country VARCHAR(100),
    duration VARCHAR(50),
    level ENUM('undergraduate', 'graduate', 'postgraduate', 'phd') DEFAULT 'graduate',
    instructor VARCHAR(100),
    fee DECIMAL(12, 2) NOT NULL DEFAULT 0,
    category VARCHAR(100),
    intake VARCHAR(50),
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_country (country),
    INDEX idx_level (level),
    INDEX idx_status (status)
);

-- Payment records table
CREATE TABLE IF NOT EXISTS payment_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    course_id INT NOT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    method ENUM('bkash', 'nagad', 'card', 'bank') NOT NULL,
    transaction_id VARCHAR(50) UNIQUE NOT NULL,
    payment_info JSON,
    status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_course_id (course_id),
    INDEX idx_transaction_id (transaction_id),
    INDEX idx_status (status)
);

-- Course enrollments table
CREATE TABLE IF NOT EXISTS course_enrollments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    course_id INT NOT NULL,
    payment_id INT,
    status ENUM('active', 'completed', 'cancelled', 'expired') DEFAULT 'active',
    progress INT DEFAULT 0,
    enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    last_accessed TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (payment_id) REFERENCES payment_records(id) ON DELETE SET NULL,
    UNIQUE KEY unique_enrollment (user_id, course_id),
    INDEX idx_user_id (user_id),
    INDEX idx_course_id (course_id),
    INDEX idx_status (status)
);

-- Success message
SELECT 'Payment tables created successfully!' as status;
