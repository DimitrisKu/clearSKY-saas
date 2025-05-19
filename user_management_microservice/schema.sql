
CREATE DATABASE IF NOT EXISTS clearSKY_users;

USE clearSKY_users;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(256) UNIQUE NOT NULL,
    user_role ENUM('admin', 'student', 'instructor') DEFAULT 'student',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO users (username, password_hash)
VALUES ('el21081', SHA2('031000101', 256));
