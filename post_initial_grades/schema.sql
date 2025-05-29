-- Student table
CREATE TABLE students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_code VARCHAR(20) UNIQUE,  -- Corresponds to ΑΜ
    first_name VARCHAR(50),
    last_name VARCHAR(50)
);

-- Course table
CREATE TABLE courses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    course_code VARCHAR(20) UNIQUE,
    course_name VARCHAR(100),
    instructor_id INT  -- FK to instructors or users table
    semester VARCHAR(20),  -- e.g., '2023-1'
    year INT,  -- e.g., 2023
);

-- Upload events (history/versioning)
CREATE TABLE grade_uploads (
    id INT AUTO_INCREMENT PRIMARY KEY,
    course_id INT,
    instructor_id INT,
    upload_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    filename VARCHAR(200), -- optional
    status ENUM('initial','final') DEFAULT 'initial',
    FOREIGN KEY (course_id) REFERENCES courses(id),
    FOREIGN KEY (instructor_id) REFERENCES instructors(id)
);

-- Initial grades per upload per student
CREATE TABLE initial_grades (
    id INT AUTO_INCREMENT PRIMARY KEY,
    upload_id INT,
    student_id INT,
    grade DECIMAL(4,2),
    status VARCHAR(50), -- eg. 'ΠΑΡΩΝ', 'ΑΠΩΝ'
    comments VARCHAR(255),
    FOREIGN KEY (upload_id) REFERENCES grade_uploads(id),
    FOREIGN KEY (student_id) REFERENCES students(id)
);

-- Per-question (analytic) grades
CREATE TABLE analytic_grades (
    id INT AUTO_INCREMENT PRIMARY KEY,
    initial_grade_id INT,  -- FK to initial_grades
    question_label VARCHAR(20),  -- e.g., 'Q1', 'Q2'
    grade DECIMAL(4,2),
    FOREIGN KEY (initial_grade_id) REFERENCES initial_grades(id)
);
