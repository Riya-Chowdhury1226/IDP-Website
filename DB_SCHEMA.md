# Database Schema Documentation

## Users and Authentication

### `users`
Main user table storing account information.
```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    date_of_birth DATE,
    gender ENUM('Male', 'Female', 'Other'),
    nationality VARCHAR(50),
    profile_image VARCHAR(255),
    email_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email)
);
```

### `user_sessions`
Manages user login sessions.
```sql
CREATE TABLE user_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    expires_at DATETIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### `password_reset_tokens`
Stores tokens for password reset functionality.
```sql
CREATE TABLE password_reset_tokens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    token VARCHAR(255) UNIQUE NOT NULL,
    expires_at DATETIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### `email_verification_tokens`
Stores tokens for email verification.
```sql
CREATE TABLE email_verification_tokens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    token VARCHAR(255) UNIQUE NOT NULL,
    expires_at DATETIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

## Applications and Courses

### `applications`
Tracks university applications.
```sql
CREATE TABLE applications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    university VARCHAR(100) NOT NULL,
    course VARCHAR(100) NOT NULL,
    country VARCHAR(50) NOT NULL,
    application_id VARCHAR(50),
    status ENUM('draft', 'submitted', 'under_review', 'interview', 'offer', 'rejected', 'accepted') DEFAULT 'draft',
    application_deadline DATE,
    submission_date DATE,
    decision_date DATE,
    tuition_fee DECIMAL(10,2),
    scholarship_amount DECIMAL(10,2),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### `user_wishlist`
Saved courses for future reference.
```sql
CREATE TABLE user_wishlist (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    course_name VARCHAR(100) NOT NULL,
    university VARCHAR(100) NOT NULL,
    country VARCHAR(50) NOT NULL,
    course_url VARCHAR(255),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_course (user_id, course_name, university)
);
```

## Payments and Transactions

### `payments`
Records all payment transactions.
```sql
CREATE TABLE payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    course_id INT,
    course_name VARCHAR(150) NOT NULL,
    method ENUM('bkash', 'nagad', 'card', 'cash') NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    transaction_id VARCHAR(50),
    payment_status ENUM('pending', 'success', 'failed', 'simulated') DEFAULT 'simulated',
    payment_info JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);
```

## Contact and Consultation

### `consultation_requests`
Student consultation requests.
```sql
CREATE TABLE consultation_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    destination VARCHAR(50) NOT NULL,
    preferred_course VARCHAR(100),
    study_level ENUM('Undergraduate', 'Graduate', 'Postgraduate', 'PhD'),
    budget_range VARCHAR(50),
    preferred_intake VARCHAR(50),
    message TEXT,
    status ENUM('pending', 'contacted', 'scheduled', 'completed', 'cancelled') DEFAULT 'pending',
    assigned_counselor INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);
```

### `contact_submissions`
General contact form submissions.
```sql
CREATE TABLE contact_submissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    subject VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    attachment VARCHAR(255),
    status ENUM('new', 'read', 'responded', 'closed') DEFAULT 'new',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);
```

## Additional Features

### `newsletter_subscribers`
Newsletter subscription management.
```sql
CREATE TABLE newsletter_subscribers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(100),
    preferences JSON,
    is_active BOOLEAN DEFAULT TRUE,
    subscribed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    unsubscribed_at TIMESTAMP NULL,
    INDEX idx_email (email),
    INDEX idx_active (is_active)
);
```

### `cost_calculations`
Study abroad cost calculator history.
```sql
CREATE TABLE cost_calculations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    session_id VARCHAR(100),
    country VARCHAR(50) NOT NULL,
    duration_years INT NOT NULL,
    tuition_range VARCHAR(50),
    living_style ENUM('basic', 'moderate', 'comfortable') NOT NULL,
    calculated_costs JSON NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);
```

### `activity_logs`
System-wide activity logging.
```sql
CREATE TABLE activity_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id INT,
    details JSON,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);
```

## Relationships

1. Users can have:
   - Multiple sessions (user_sessions)
   - Multiple applications (applications)
   - Multiple saved courses (user_wishlist)
   - Multiple payments (payments)
   - Multiple consultation requests (consultation_requests)
   - Multiple contact submissions (contact_submissions)
   - Multiple cost calculations (cost_calculations)
   - Multiple activity logs (activity_logs)

2. All authentication tokens (password_reset_tokens, email_verification_tokens) are linked to a user and are deleted when the user is deleted.

3. Most tables have a user_id foreign key that becomes NULL if the user is deleted, except for:
   - user_sessions (CASCADE)
   - applications (CASCADE)
   - user_wishlist (CASCADE)

4. All tables use appropriate indexes on frequently queried columns and foreign keys.