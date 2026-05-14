# IDP Education Course Platform

A comprehensive web platform for IDP Education that enables students to search for courses, track applications, manage payments, and interact with education counselors.

## Features

### Core Features
1. **Authentication**
   - User registration with email verification
   - Secure login with remember-me option
   - Password reset functionality
   - Session management
   - Profile management with avatar upload

2. **Course Management**
   - Course search and filtering
   - Course details and information
   - Save courses to wishlist
   - Course inquiry submission

3. **Application Tracking**
   - Create and manage university applications
   - Track application status
   - Upload and manage documents
   - Application timeline view

4. **Payment Integration**
   - Multiple payment methods (bKash, Nagad, Card, Cash)
   - Secure payment processing
   - Payment status tracking
   - Payment history

5. **Profile & Dashboard**
   - User profile management
   - Application status overview
   - Saved courses list
   - Activity timeline
   - Profile completion tracking

6. **Consultation & Support**
   - Book consultation sessions
   - Contact form
   - Newsletter subscription
   - Cost calculator for study abroad

## Setup & Installation

### Prerequisites
1. XAMPP (with PHP 7.4+ and MySQL 5.7+)
2. Composer for PHP dependencies
3. Modern web browser

### Installation Steps

1. **Clone the Repository**
   ```bash
   git clone [repository-url]
   cd idp
   ```

2. **Install Dependencies**
   ```bash
   composer install
   ```

3. **Database Setup**
   - Start XAMPP
   - Create a new MySQL database named 'idp_website'
   - Import the database schema:
     ```bash
     mysql -u root idp_website < database/schema.sql
     ```

4. **Configuration**
   - Copy `.env.example` to `.env`
   - Update database credentials and other settings in `.env`

5. **Web Server Configuration**
   - Point your web server to the project root directory
   - Ensure the 'uploads' directory is writable:
     ```bash
     chmod 755 uploads/
     ```

6. **Email Configuration**
   - Update SMTP settings in `.env` for email functionality
   - Test email sending with the provided test script:
     ```bash
     php tests/test_email.php
     ```

7. **First Run**
   - Visit `http://localhost/idp`
   - Register a new admin user
   - Verify email and login

## Project Structure

```
idp/
├── api/              # API endpoints
├── assets/           # Static assets (CSS, JS, images)
├── database/         # Database schema and migrations
├── includes/         # PHP includes and utilities
├── pages/           # HTML page templates
├── uploads/         # User uploads
├── vendor/          # Composer dependencies
├── tests/           # Test files
└── README.md        # Project documentation
```

## API Documentation

See [API_DOCS.md](API_DOCS.md) for detailed API documentation.

## Database Schema

See [DB_SCHEMA.md](DB_SCHEMA.md) for database structure and relationships.

## Testing

Run the test suite:
```bash
php tests/run_tests.php
```

## Security Considerations

1. All user inputs are sanitized
2. SQL queries use prepared statements
3. Passwords are properly hashed
4. CSRF protection implemented
5. Session security measures in place
6. Input validation on both client and server

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

[License details here]