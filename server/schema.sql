-- ============================================================
-- QuizCert Engine - MySQL Database Schema
-- Updated for consistency and full sample data
-- ============================================================

CREATE DATABASE IF NOT EXISTS quiz_engine;
USE quiz_engine;

-- Drop tables in reverse order of dependencies
DROP TABLE IF EXISTS certificates;
DROP TABLE IF EXISTS results;
DROP TABLE IF EXISTS questions;
DROP TABLE IF EXISTS quizzes;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS admins;

-- Admins table
CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  email VARCHAR(200) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Quizzes table
CREATE TABLE IF NOT EXISTS quizzes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(300) NOT NULL,
  category VARCHAR(100) NOT NULL,
  time_limit INT NOT NULL DEFAULT 10,
  pass_percentage INT NOT NULL DEFAULT 70,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Questions table
CREATE TABLE IF NOT EXISTS questions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  quiz_id INT NOT NULL,
  question TEXT NOT NULL,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  option_c TEXT NOT NULL,
  option_d TEXT NOT NULL,
  correct_answer ENUM('A','B','C','D') NOT NULL,
  FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE ON UPDATE CASCADE
);

-- Results table
CREATE TABLE IF NOT EXISTS results (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  quiz_id INT NOT NULL,
  score INT NOT NULL,
  total_questions INT NOT NULL,
  passed TINYINT(1) NOT NULL DEFAULT 0,
  certificate_id VARCHAR(50) DEFAULT NULL,
  attempt_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE ON UPDATE CASCADE,
  INDEX (certificate_id)
);

-- Certificates table
CREATE TABLE IF NOT EXISTS certificates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  certificate_id VARCHAR(50) NOT NULL UNIQUE,
  user_id INT NOT NULL,
  quiz_id INT NOT NULL,
  issued_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE ON UPDATE CASCADE
);

-- ============================================================
-- SEED DATA
-- ============================================================

-- Admin
INSERT INTO admins (username, password) VALUES
('admin', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');

-- Users
INSERT INTO users (id, name, email, password) VALUES
(1, 'John Doe',    'john@example.com',  '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(2, 'Jane Smith',  'jane@example.com',  '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(3, 'Alice Brown', 'alice@example.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');

-- Quizzes
INSERT INTO quizzes (id, title, category, time_limit, pass_percentage, description) VALUES
(1, 'JavaScript Fundamentals', 'Programming', 10, 70, 'Test your knowledge of JavaScript basics'),
(2, 'React Advanced Concepts', 'Programming', 15, 75, 'Advanced React hooks and patterns'),
(3, 'Database Design & SQL', 'Database', 12, 70, 'SQL queries and database normalization'),
(4, 'Web Security Essentials', 'Security', 10, 80, 'OWASP top 10 and security best practices'),
(5, 'Node.js & Express', 'Backend', 12, 70, 'Server-side JavaScript and REST APIs');

-- Questions for Quiz 1
INSERT INTO questions (quiz_id, question, option_a, option_b, option_c, option_d, correct_answer) VALUES
(1, 'What is the correct way to declare a variable in modern JavaScript?', 'var x = 5', 'let x = 5', 'dim x = 5', 'variable x = 5', 'B'),
(1, 'Which method adds an element to the end of an array?', 'append()', 'addEnd()', 'push()', 'insert()', 'C'),
(1, 'What does === check in JavaScript?', 'Value only', 'Type only', 'Both value and type', 'Neither', 'C'),
(1, 'What is a closure in JavaScript?', 'A way to close browser tabs', 'A function with access to its outer scope', 'A method to end loops', 'An error handling mechanism', 'B'),
(1, 'What does DOM stand for?', 'Data Object Model', 'Document Object Model', 'Dynamic Object Manager', 'Document Oriented Module', 'B');

-- Questions for Quiz 2
INSERT INTO questions (quiz_id, question, option_a, option_b, option_c, option_d, correct_answer) VALUES
(2, 'Which hook is used for side effects in React?', 'useState', 'useEffect', 'useMemo', 'useContext', 'B'),
(2, 'What does JSX stands for?', 'JavaScript XML', 'JavaScript Extension', 'JSON XML', 'Java Syntax Extension', 'A'),
(2, 'How to pass data from parent to child component?', 'Using state', 'Using props', 'Using context only', 'Using refs', 'B'),
(2, 'What is the purpose of React.memo?', 'To store state', 'To memoize a component to prevent unnecessary re-renders', 'To create refs', 'To handle errors', 'B'),
(2, 'Which life cycle method is replaced by useEffect with empty dependency array?', 'componentDidMount', 'componentDidUpdate', 'componentWillUnmount', 'constructor', 'A');

-- Questions for Quiz 3
INSERT INTO questions (quiz_id, question, option_a, option_b, option_c, option_d, correct_answer) VALUES
(3, 'What does SQL stand for?', 'Structured Query Language', 'Simple Query Language', 'Standard Question Language', 'System Query Logic', 'A'),
(3, 'Which command is used to delete all rows from a table without deleting the table itself?', 'DELETE', 'DROP', 'TRUNCATE', 'REMOVE', 'C'),
(3, 'What is a Primary Key?', 'A key that can be null', 'A unique identifier for each record in a table', 'A key that refers to another table', 'A non-unique index', 'B'),
(3, 'Which SQL keyword is used to sort the result-set?', 'SORT', 'ORDER BY', 'GROUP BY', 'ARRANGE', 'B'),
(3, 'What is an INNER JOIN?', 'Returns all rows from both tables', 'Returns rows only when there is a match in both tables', 'Returns all rows from the left table', 'Returns all rows from the right table', 'B');

-- Questions for Quiz 4
INSERT INTO questions (quiz_id, question, option_a, option_b, option_c, option_d, correct_answer) VALUES
(4, 'What does Cross-Site Scripting (XSS) allow?', 'Injecting malicious scripts into web pages', 'Stealing passwords via phishing', 'Gaining root access to the server', 'Cracking databases', 'A'),
(4, 'What is SQL Injection?', 'Injecting SQL code into input fields to manipulate the database', 'A way to optimize SQL queries', 'A method to back up data', 'A type of SQL database', 'A'),
(4, 'What does HTTPS use to secure communication?', 'SSL/TLS', 'FTP', 'Telnet', 'SSH', 'A'),
(4, 'What is the purpose of hashing passwords?', 'To encrypt them so they can be decrypted later', 'To store a one-way mathematical representation of the password', 'To compress the password', 'To make passwords shorter', 'B'),
(4, 'Which HTTP header is used for security against clickjacking?', 'X-Frame-Options', 'Content-Type', 'Set-Cookie', 'Cache-Control', 'A');

-- Questions for Quiz 5
INSERT INTO questions (quiz_id, question, option_a, option_b, option_c, option_d, correct_answer) VALUES
(5, 'What is Express.js?', 'A front-end framework', 'A back-end web application framework for Node.js', 'A database engine', 'A testing library', 'B'),
(5, 'How to install a package using npm?', 'npm install <package>', 'get install <package>', 'npm add <package>', 'package-install <package>', 'A'),
(5, 'Which object is used in Express to send a response?', 'req', 'res', 'response', 'send', 'B'),
(5, 'What is middleware in Express?', 'A function that has access to request and response objects', 'A database plugin', 'A CSS styling method', 'A hardware component', 'A'),
(5, 'Which method is used to define a route in Express?', 'app.route()', 'app.get()', 'app.request()', 'app.listen()', 'B');
