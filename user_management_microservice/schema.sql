CREATE DATABASE IF NOT EXISTS clearSKY_users;
USE clearSKY_users;

DROP TABLE IF EXISTS users;
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(256) NOT NULL,
    user_role ENUM('institution', 'student', 'instructor') DEFAULT 'student',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO users (username, password_hash, user_role)
VALUES ('el21081', SHA2('031000101', 256), 'institution');

DROP TABLE IF EXISTS `blacklisted_tokens`;

CREATE TABLE blacklisted_tokens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    token TEXT NOT NULL
);


CREATE TABLE IF NOT EXISTS valid_usernames (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL
);

INSERT INTO valid_usernames (username)
VALUES ('el21082');
