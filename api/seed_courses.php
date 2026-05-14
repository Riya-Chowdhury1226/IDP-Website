<?php
/**
 * Seeder API for Courses
 * Populates the database with sample courses to match the frontend data
 * SECURITY: Only accessible from CLI or in development environment
 */

require_once '../includes/auth.php';
require_once '../includes/security.php';

// Only allow CLI or development environment
if (php_sapi_name() !== 'cli') {
    $config = Config::getInstance();
    if ($config->isProduction()) {
        http_response_code(403);
        header('Content-Type: application/json');
        die(json_encode(['status' => 'error', 'message' => 'Seeder disabled in production']));
    }
}

header('Content-Type: application/json');

try {
    $db = Database::getInstance()->getConnection();
    
    // All courses matching the frontend coursesData in find-courses.html
    // Format: [id, name, description, university, country, level, duration, fee, intake, tags, is_active]
    $courses = [
        [1, 'MSc Computer Science', 'World-leading CS program with cutting-edge research in AI, systems, and theory.', 'Massachusetts Institute of Technology', 'USA', 'postgraduate', '2 years', 57590, 'September 2026', 'STEM,Research,AI,Computer Science', 1],
        [2, 'MBA - Master of Business Administration', 'The world\'s most prestigious MBA program developing transformational leaders.', 'Harvard Business School', 'USA', 'postgraduate', '2 years', 73440, 'September 2026', 'Business,Leadership,Finance', 1],
        [3, 'MSc Data Science', 'Rigorous data science training combining statistics, ML, and practical applications.', 'University of Oxford', 'UK', 'postgraduate', '1 year', 35000, 'October 2026', 'Data,Analytics,AI', 1],
        [4, 'Bachelor of Engineering', 'Canada\'s top engineering program with world-class labs and co-op opportunities.', 'University of Toronto', 'Canada', 'undergraduate', '4 years', 58000, 'September 2026', 'Engineering,STEM', 1],
        [5, 'Master of Laws (LLM)', 'One of the most respected law programs with 800+ years of academic tradition.', 'University of Cambridge', 'UK', 'postgraduate', '1 year', 36500, 'October 2026', 'Law,Legal Studies', 1],
        [6, 'BSc Medicine', 'Comprehensive medical degree with clinical placements across leading hospitals.', 'University of Melbourne', 'Australia', 'undergraduate', '5 years', 45000, 'February 2026', 'Medicine,Health,Research', 1],
        [7, 'MSc Artificial Intelligence', 'Pioneering AI program from the birthplace of Silicon Valley innovation.', 'Stanford University', 'USA', 'postgraduate', '2 years', 62000, 'September 2026', 'AI,Machine Learning,STEM,Computer Science', 1],
        [8, 'MA International Relations', 'Explore global politics and diplomacy at the heart of London\'s policy world.', 'London School of Economics', 'UK', 'postgraduate', '1 year', 28000, 'September 2026', 'Politics,International', 1],
        [9, 'Bachelor of Computer Science', 'Top Canadian CS degree with co-op programs and startup ecosystem access.', 'University of British Columbia', 'Canada', 'undergraduate', '4 years', 42000, 'September 2026', 'CS,Technology', 1],
        [10, 'PhD in Physics', 'Elite physics doctoral program with full funding and Nobel laureate mentors.', 'California Institute of Technology', 'USA', 'phd', '5 years', 55000, 'September 2026', 'Physics,Research,STEM', 1],
        [11, 'MBA Finance', 'Finance-focused MBA with strong industry connections in Asia-Pacific markets.', 'University of Sydney', 'Australia', 'postgraduate', '2 years', 48000, 'February 2026', 'Business,Finance', 1],
        [12, 'MSc Mechanical Engineering', 'German engineering excellence with near-free tuition and industry partnerships.', 'Technical University of Munich', 'Germany', 'postgraduate', '2 years', 5000, 'October 2026', 'Engineering,STEM', 1],
        [13, 'BSc Psychology', 'BPS-accredited psychology program with research placement opportunities.', 'University of Edinburgh', 'UK', 'undergraduate', '4 years', 27000, 'September 2026', 'Psychology,Social Science', 1],
        [14, 'Master of Architecture', 'World-renowned architecture program with Swiss precision and innovation.', 'ETH Zurich', 'Germany', 'postgraduate', '2 years', 1500, 'September 2026', 'Arts,Architecture,Design', 1],
        [15, 'MSc Biotechnology', 'Cutting-edge biotech research with industry lab access and internships.', 'University of Queensland', 'Australia', 'postgraduate', '2 years', 40000, 'February 2026', 'Medicine,Research,STEM', 1],
        [16, 'BBA - Bachelor of Business Administration', 'Top-ranked Canadian BBA with exchange programs at 150+ partner universities.', 'McGill University', 'Canada', 'undergraduate', '4 years', 35000, 'September 2026', 'Business,Management', 1],
        [17, 'MSc Cyber Security', 'Industry-aligned cyber security program with GCHQ-certified content.', 'Imperial College London', 'UK', 'postgraduate', '1 year', 38000, 'October 2026', 'Computer Science,Security,STEM', 1],
        [18, 'PhD in Neuroscience', 'Leading neuroscience doctoral program with full funding and clinical access.', 'Johns Hopkins University', 'USA', 'phd', '5 years', 58000, 'September 2026', 'Medicine,Research,Neuroscience', 1],
        [19, 'Bachelor of Fine Arts', 'World\'s #1 art and design university nurturing creative innovation.', 'Royal College of Art', 'UK', 'undergraduate', '3 years', 32000, 'September 2026', 'Arts,Design,Creative', 1],
        [20, 'MSc Environmental Science', 'Study environmental science surrounded by New Zealand\'s stunning natural labs.', 'University of Auckland', 'New Zealand', 'postgraduate', '2 years', 32000, 'February 2026', 'Environment,Science,Research', 1],
        [21, 'MSc Financial Engineering', 'Quantitative finance program bridging Wall Street and cutting-edge math.', 'Columbia University', 'USA', 'postgraduate', '1 year', 68000, 'September 2026', 'Finance,Business,STEM', 1],
        [22, 'Bachelor of Nursing', 'Comprehensive nursing degree with extensive clinical placement hours.', 'University of British Columbia', 'Canada', 'undergraduate', '4 years', 38000, 'September 2026', 'Medicine,Health,Nursing', 1],
        [23, 'MSc Robotics', 'World\'s premier robotics institute with hands-on lab research from day one.', 'Carnegie Mellon University', 'USA', 'postgraduate', '2 years', 54000, 'September 2026', 'Engineering,AI,STEM,Computer Science', 1],
        [24, 'LLM in International Law', 'Specialize in international law with Asia-Pacific regional expertise.', 'University of Melbourne', 'Australia', 'postgraduate', '1 year', 42000, 'February 2026', 'Law,International,Legal Studies', 1],
        [25, 'MSc Data Analytics', 'Canada\'s tech hub offers a practical data analytics program with co-op.', 'University of Waterloo', 'Canada', 'postgraduate', '1 year', 30000, 'September 2026', 'Data,Analytics,STEM', 1],
        [26, 'BSc Computer Engineering', 'Germany\'s leading tech university offering near-free world-class engineering.', 'RWTH Aachen University', 'Germany', 'undergraduate', '3 years', 3000, 'October 2026', 'Engineering,Computer Science,STEM', 1],
        [27, 'MA Creative Writing', 'The UK\'s most celebrated creative writing program, home to Booker Prize winners.', 'University of East Anglia', 'UK', 'postgraduate', '1 year', 20000, 'September 2026', 'Arts,Writing,Creative', 1],
        [28, 'PhD in Machine Learning', 'Deep research into ML theory and applications at one of the world\'s best.', 'University of Oxford', 'UK', 'phd', '4 years', 30000, 'October 2026', 'AI,Computer Science,Research', 1],
        [29, 'Bachelor of Economics', 'Strong economics program with connections to Sydney\'s financial district.', 'University of New South Wales', 'Australia', 'undergraduate', '3 years', 38000, 'February 2026', 'Business,Economics', 1],
        [30, 'MSc Biomedical Engineering', 'Interdisciplinary program bridging engineering and healthcare innovation.', 'University of Toronto', 'Canada', 'postgraduate', '2 years', 45000, 'September 2026', 'Engineering,Medicine,STEM', 1],
        [31, 'BSc Mathematics', 'The legendary Cambridge Tripos - producing Fields Medal winners for centuries.', 'University of Cambridge', 'UK', 'undergraduate', '3 years', 34000, 'October 2026', 'Mathematics,STEM,Research', 1],
        [32, 'MSc Cloud Computing', 'Cloud architecture and distributed systems from a top engineering school.', 'Georgia Institute of Technology', 'USA', 'postgraduate', '2 years', 42000, 'January 2027', 'Computer Science,STEM,Cloud', 1],
        [33, 'MA Clinical Psychology', 'APAC-accredited clinical psychology program with supervised placements.', 'University of Melbourne', 'Australia', 'postgraduate', '2 years', 42000, 'February 2026', 'Psychology,Health,Social Science', 1],
        [34, 'MSc Renewable Energy', 'Lead the energy transition with Germany\'s top renewable energy program.', 'Technical University of Berlin', 'Germany', 'postgraduate', '2 years', 2000, 'October 2026', 'Engineering,Environment,STEM', 1],
        [35, 'LLM Corporate Law', 'NYC\'s premier corporate law program with BigLaw firm partnerships.', 'New York University', 'USA', 'postgraduate', '1 year', 65000, 'September 2026', 'Law,Business,Legal Studies', 1],
        [36, 'MSc Quantum Computing', 'Home to the Perimeter Institute - the world\'s leading quantum research center.', 'University of Waterloo', 'Canada', 'postgraduate', '2 years', 35000, 'January 2027', 'Computer Science,Physics,STEM,Research', 1],
    ];
    
    $count = 0;
    
    foreach ($courses as $course) {
        // Check if course exists
        $stmt = $db->prepare("SELECT id FROM courses WHERE id = ?");
        $stmt->execute([$course[0]]);
        
        if (!$stmt->fetch()) {
            // Insert course using correct schema columns
            $stmt = $db->prepare("
                INSERT INTO courses (id, name, description, university, country, level, duration, fee, intake, tags, is_active, status, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', NOW())
            ");
            
            $stmt->execute([
                $course[0], $course[1], $course[2], $course[3], $course[4], 
                $course[5], $course[6], $course[7], $course[8], $course[9], $course[10]
            ]);
            $count++;
        }
    }
    
    echo json_encode(['status' => 'success', 'message' => "Seeded $count new courses"]);
    
} catch (Exception $e) {
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}
?>
