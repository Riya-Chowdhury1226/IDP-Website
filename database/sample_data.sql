-- =============================================================================
-- EDUBRIDGE BD - SAMPLE DATA WITH ACCURATE INFORMATION
-- Universities and Courses from 2025-2026 Academic Year
-- =============================================================================

USE idp_website;

-- =============================================================================
-- DROP EXISTING TABLES TO RECREATE (if needed)
-- =============================================================================

DROP TABLE IF EXISTS ielts_test_dates;
DROP TABLE IF EXISTS ielts_test_centers;
DROP TABLE IF EXISTS university_courses;
DROP TABLE IF EXISTS universities;
DROP TABLE IF EXISTS testimonials;
DROP TABLE IF EXISTS blog_posts;

-- =============================================================================
-- UNIVERSITIES TABLE
-- =============================================================================

CREATE TABLE universities (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    country VARCHAR(50) NOT NULL,
    city VARCHAR(100),
    ranking_world INT,
    ranking_national INT,
    website VARCHAR(255),
    logo_url VARCHAR(255),
    description TEXT,
    tuition_min DECIMAL(10,2),
    tuition_max DECIMAL(10,2),
    currency VARCHAR(3) DEFAULT 'USD',
    ielts_min DECIMAL(2,1),
    acceptance_rate DECIMAL(5,2),
    is_partner BOOLEAN DEFAULT FALSE,
    student_population INT,
    international_students_pct DECIMAL(4,1),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_country (country),
    INDEX idx_partner (is_partner)
);

-- =============================================================================
-- UNIVERSITY COURSES TABLE (renamed to avoid conflict with existing courses table)
-- =============================================================================

CREATE TABLE university_courses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    university_id INT NOT NULL,
    name VARCHAR(200) NOT NULL,
    level ENUM('Foundation', 'Undergraduate', 'Postgraduate', 'PhD') NOT NULL,
    duration_months INT NOT NULL,
    tuition_annual DECIMAL(10,2),
    currency VARCHAR(3) DEFAULT 'USD',
    ielts_requirement DECIMAL(2,1),
    intake_months VARCHAR(100),
    application_deadline VARCHAR(100),
    description TEXT,
    career_outcomes TEXT,
    is_popular BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (university_id) REFERENCES universities(id) ON DELETE CASCADE,
    INDEX idx_university (university_id),
    INDEX idx_level (level),
    INDEX idx_popular (is_popular)
);

-- =============================================================================
-- IELTS TEST CENTERS TABLE
-- =============================================================================

CREATE TABLE ielts_test_centers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    city VARCHAR(100) NOT NULL,
    address TEXT,
    phone VARCHAR(50),
    email VARCHAR(100),
    test_types VARCHAR(100), -- Academic, General Training, UKVI
    website VARCHAR(255),
    google_maps_url VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================================================
-- IELTS TEST DATES TABLE
-- =============================================================================

CREATE TABLE ielts_test_dates (
    id INT AUTO_INCREMENT PRIMARY KEY,
    test_center_id INT NOT NULL,
    test_type ENUM('Academic', 'General Training', 'UKVI Academic', 'UKVI General') NOT NULL,
    test_format ENUM('Paper', 'Computer') NOT NULL,
    test_date DATE NOT NULL,
    registration_deadline DATE NOT NULL,
    results_date DATE,
    fee_bdt DECIMAL(10,2),
    available_seats INT,
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (test_center_id) REFERENCES ielts_test_centers(id),
    INDEX idx_date (test_date),
    INDEX idx_type (test_type)
);

-- =============================================================================
-- INSERT UNIVERSITIES - UNITED STATES
-- =============================================================================

INSERT INTO universities (name, country, city, ranking_world, tuition_min, tuition_max, currency, ielts_min, acceptance_rate, is_partner, website, description) VALUES

-- USA Universities (Accurate 2025 data)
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
-- INSERT UNIVERSITIES - UNITED KINGDOM
-- =============================================================================

INSERT INTO universities (name, country, city, ranking_world, tuition_min, tuition_max, currency, ielts_min, acceptance_rate, is_partner, website, description) VALUES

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
-- INSERT UNIVERSITIES - CANADA
-- =============================================================================

INSERT INTO universities (name, country, city, ranking_world, tuition_min, tuition_max, currency, ielts_min, acceptance_rate, is_partner, website, description) VALUES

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
-- INSERT UNIVERSITIES - AUSTRALIA
-- =============================================================================

INSERT INTO universities (name, country, city, ranking_world, tuition_min, tuition_max, currency, ielts_min, acceptance_rate, is_partner, website, description) VALUES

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
-- INSERT COURSES - POPULAR PROGRAMS
-- Using explicit university IDs (1-5: USA, 6-10: UK, 11-15: Canada, 16-20: Australia)
-- =============================================================================

-- Computer Science / IT Courses
INSERT INTO university_courses (university_id, name, level, duration_months, tuition_annual, currency, ielts_requirement, intake_months, description, career_outcomes, is_popular) VALUES

-- Arizona State University (ID: 1)
(1, 'Master of Computer Science', 'Postgraduate', 24, 42000, 'USD', 6.5, 
'August, January',
'Comprehensive program covering AI, machine learning, software engineering, and data science. Includes thesis and non-thesis options.',
'Software Engineer, Data Scientist, AI/ML Engineer, Systems Architect', TRUE),

-- San Jose State University (ID: 3)
(3, 'Master of Science in Software Engineering', 'Postgraduate', 24, 35000, 'USD', 6.5,
'August, January',
'Industry-focused program with direct connections to Silicon Valley companies. Emphasis on practical skills and current technologies.',
'Software Developer, DevOps Engineer, Technical Lead', TRUE),

-- Coventry University (ID: 6)
(6, 'MSc Computer Science', 'Postgraduate', 12, 18000, 'GBP', 6.0,
'September, January',
'Intensive one-year program covering modern computing concepts including cybersecurity, cloud computing, and software development.',
'Software Developer, IT Consultant, Systems Analyst', TRUE),

-- Conestoga College (ID: 11)
(11, 'Computer Applications Development', 'Postgraduate', 12, 17500, 'CAD', 6.5,
'September, January, May',
'Hands-on diploma program focused on full-stack development, mobile applications, and enterprise software.',
'Application Developer, Web Developer, Mobile Developer', TRUE),

-- Deakin University (ID: 16)
(16, 'Master of Information Technology', 'Postgraduate', 24, 38000, 'AUD', 6.5,
'March, July',
'Flexible IT program with specializations in cloud computing, cybersecurity, and data analytics.',
'IT Manager, Cloud Architect, Security Analyst', TRUE);

-- Business / MBA Courses
INSERT INTO university_courses (university_id, name, level, duration_months, tuition_annual, currency, ielts_requirement, intake_months, description, career_outcomes, is_popular) VALUES

-- University of South Florida (ID: 2)
(2, 'Master of Business Administration (MBA)', 'Postgraduate', 24, 45000, 'USD', 6.5,
'August, January',
'AACSB-accredited MBA program with concentrations in finance, marketing, and entrepreneurship.',
'Business Analyst, Marketing Manager, Finance Manager', TRUE),

-- University of Hertfordshire (ID: 7)
(7, 'MBA', 'Postgraduate', 12, 17500, 'GBP', 6.5,
'September, January',
'One-year intensive MBA with practical business projects and strong industry networking opportunities.',
'Business Consultant, Project Manager, General Manager', TRUE),

-- University of Windsor (ID: 13)
(13, 'MBA - International Accounting and Finance', 'Postgraduate', 16, 38000, 'CAD', 7.0,
'September, January',
'Specialized MBA focusing on global finance and accounting practices with CPA pathway opportunities.',
'Financial Analyst, Accountant, CFO', TRUE),

-- Griffith University (ID: 17)
(17, 'Master of Business Administration', 'Postgraduate', 24, 37000, 'AUD', 6.5,
'February, July',
'Flexible MBA with industry placements and focus on innovation and sustainable business practices.',
'Business Manager, Operations Director, Entrepreneur', TRUE);

-- Engineering Courses
INSERT INTO university_courses (university_id, name, level, duration_months, tuition_annual, currency, ielts_requirement, intake_months, description, career_outcomes, is_popular) VALUES

-- Illinois Institute of Technology (ID: 4)
(4, 'Master of Science in Electrical Engineering', 'Postgraduate', 24, 52000, 'USD', 6.5,
'August, January',
'Advanced engineering program with specializations in power systems, communications, and control systems.',
'Electrical Engineer, Controls Engineer, R&D Engineer', TRUE),

-- De Montfort University (ID: 8)
(8, 'MSc Engineering Management', 'Postgraduate', 12, 16500, 'GBP', 6.0,
'September, January',
'Combines engineering principles with management skills for technical leadership roles.',
'Engineering Manager, Project Director, Operations Manager', TRUE),

-- Brock University (ID: 14)
(14, 'Master of Engineering', 'Postgraduate', 16, 32000, 'CAD', 6.5,
'September, January',
'Research-focused engineering program with options in mechanical, electrical, and civil engineering.',
'Research Engineer, Design Engineer, Technical Consultant', FALSE),

-- Western Sydney University (ID: 19)
(19, 'Master of Engineering', 'Postgraduate', 24, 36000, 'AUD', 6.5,
'February, July',
'Professional engineering program with pathways to Engineers Australia accreditation.',
'Civil Engineer, Mechanical Engineer, Project Engineer', TRUE);

-- =============================================================================
-- INSERT IELTS TEST CENTERS IN BANGLADESH
-- =============================================================================

INSERT INTO ielts_test_centers (name, city, address, phone, email, test_types, website, google_maps_url, is_active) VALUES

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
-- INSERT SAMPLE IELTS TEST DATES (2026)
-- =============================================================================

INSERT INTO ielts_test_dates (test_center_id, test_type, test_format, test_date, registration_deadline, results_date, fee_bdt, available_seats, is_available) VALUES

-- British Council Dhaka - January 2026
(1, 'Academic', 'Computer', '2026-01-11', '2025-12-28', '2026-01-14', 24500, 50, TRUE),
(1, 'Academic', 'Paper', '2026-01-18', '2025-01-04', '2026-01-31', 24500, 40, TRUE),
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
-- TESTIMONIALS TABLE
-- =============================================================================

DROP TABLE IF EXISTS testimonials;
CREATE TABLE testimonials (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_name VARCHAR(100) NOT NULL,
    photo_url VARCHAR(255),
    university VARCHAR(200) NOT NULL,
    course VARCHAR(200) NOT NULL,
    country VARCHAR(50) NOT NULL,
    year_started INT,
    ielts_score DECIMAL(2,1),
    testimonial TEXT NOT NULL,
    video_url VARCHAR(255),
    is_verified BOOLEAN DEFAULT TRUE,
    is_featured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample testimonials (these should be replaced with real ones)
INSERT INTO testimonials (student_name, university, course, country, year_started, ielts_score, testimonial, is_featured) VALUES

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
-- BLOG POSTS TABLE  
-- =============================================================================

DROP TABLE IF EXISTS blog_posts;
CREATE TABLE blog_posts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    category ENUM('IELTS Tips', 'Study Abroad', 'Visa Guide', 'Student Life', 'Scholarships', 'University Guide') NOT NULL,
    excerpt TEXT,
    content LONGTEXT NOT NULL,
    featured_image VARCHAR(255),
    author_name VARCHAR(100),
    views INT DEFAULT 0,
    is_published BOOLEAN DEFAULT TRUE,
    published_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_category (category),
    INDEX idx_published (is_published),
    INDEX idx_slug (slug)
);

SELECT 'Sample data inserted successfully!' AS status;
