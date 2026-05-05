CREATE DATABASE IF NOT EXISTS placement_portal;
USE placement_portal;

-- =========================
-- 1. ACADEMIC TABLES
-- =========================

CREATE TABLE Department (
    dept_id INT PRIMARY KEY,
    dept_name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE Program (
    program_id INT PRIMARY KEY,
    level VARCHAR(50) NOT NULL,
    duration_years INT CHECK (duration_years > 0),
    dept_id INT,
    FOREIGN KEY (dept_id) REFERENCES Department(dept_id)
);

CREATE TABLE Student (
    student_id INT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    cgpa DECIMAL(4,2) CHECK (cgpa BETWEEN 0 AND 10),
    grad_year INT NOT NULL,
    placed_status BOOLEAN DEFAULT FALSE,
    program_id INT,
    FOREIGN KEY (program_id) REFERENCES Program(program_id)
);

-- =========================
-- 2. CORPORATE TABLES
-- =========================

CREATE TABLE Company (
    company_id INT PRIMARY KEY,
    company_name VARCHAR(100) NOT NULL,
    industry VARCHAR(100),
    tier VARCHAR(50)
);

CREATE TABLE JobRole (
    role_id INT PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    base_package DECIMAL(10,2),
    ctc DECIMAL(10,2),
    bond_months INT DEFAULT 0,
    company_id INT,
    FOREIGN KEY (company_id) REFERENCES Company(company_id)
);

CREATE TABLE Drive (
    drive_id INT PRIMARY KEY,
    drive_date DATE NOT NULL,
    academic_year VARCHAR(20),
    role_id INT,
    FOREIGN KEY (role_id) REFERENCES JobRole(role_id)
);

CREATE TABLE EligibilityCriteria (
    criteria_id INT PRIMARY KEY,
    min_cgpa DECIMAL(4,2),
    max_backlogs INT DEFAULT 0,
    min_grad_year INT,
    drive_id INT UNIQUE,
    FOREIGN KEY (drive_id) REFERENCES Drive(drive_id)
);

-- =========================
-- 3. APPLICATION PROCESS
-- =========================

CREATE TABLE Application (
    app_id INT PRIMARY KEY,
    applied_at DATE NOT NULL,
    status VARCHAR(50) NOT NULL,
    drive_id INT,
    student_id INT,
    FOREIGN KEY (drive_id) REFERENCES Drive(drive_id),
    FOREIGN KEY (student_id) REFERENCES Student(student_id),
    UNIQUE (student_id, drive_id)
);

CREATE TABLE ApplicationStatusHistory (
    history_id INT PRIMARY KEY,
    app_id INT,
    status VARCHAR(50),
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (app_id) REFERENCES Application(app_id)
);

CREATE TABLE Round (
    round_id INT PRIMARY KEY,
    round_type VARCHAR(50),
    round_no INT,
    weightage DECIMAL(5,2),
    drive_id INT,
    FOREIGN KEY (drive_id) REFERENCES Drive(drive_id)
);

CREATE TABLE RoundResult (
    round_id INT,
    app_id INT,
    score DECIMAL(5,2),
    result VARCHAR(50),
    PRIMARY KEY (round_id, app_id),
    FOREIGN KEY (round_id) REFERENCES Round(round_id),
    FOREIGN KEY (app_id) REFERENCES Application(app_id)
);

CREATE TABLE Offer (
    offer_id INT PRIMARY KEY,
    offer_date DATE,
    offer_status VARCHAR(50),
    joining_date DATE,
    app_id INT UNIQUE,
    FOREIGN KEY (app_id) REFERENCES Application(app_id)
);

CREATE TABLE Placement (
    placement_id INT PRIMARY KEY,
    placed_date DATE,
    offer_id INT UNIQUE,
    FOREIGN KEY (offer_id) REFERENCES Offer(offer_id)
);

-- =========================
-- 4. INDEXING
-- =========================

CREATE INDEX idx_student_cgpa ON Student(cgpa);
CREATE INDEX idx_application_status ON Application(status);
CREATE INDEX idx_company_name ON Company(company_name);
CREATE INDEX idx_drive_date ON Drive(drive_date);

-- =========================
-- 5. SAMPLE DATA INSERTION
-- =========================

INSERT INTO Department VALUES
(1, 'Computer Science'),
(2, 'Electronics');

INSERT INTO Program VALUES
(101, 'BTech', 4, 1),
(102, 'BTech', 4, 2);

INSERT INTO Student VALUES
(1, 'Aman', 8.5, 2026, FALSE, 101),
(2, 'Riya', 9.1, 2026, FALSE, 101),
(3, 'Karan', 7.2, 2025, FALSE, 102);

INSERT INTO Company VALUES
(1, 'Google', 'Tech', 'Tier 1'),
(2, 'Infosys', 'IT', 'Tier 2');

INSERT INTO JobRole VALUES
(1, 'Software Engineer', 1500000, 1800000, 0, 1),
(2, 'System Engineer', 500000, 600000, 12, 2);

INSERT INTO Drive VALUES
(1, '2026-03-01', '2025-26', 1),
(2, '2026-03-10', '2025-26', 2);

INSERT INTO EligibilityCriteria VALUES
(1, 7.0, 0, 2025, 1),
(2, 6.0, 2, 2025, 2);

INSERT INTO Application VALUES
(1, '2026-02-20', 'Applied', 1, 1),
(2, '2026-02-21', 'Applied', 1, 2),
(3, '2026-02-22', 'Applied', 2, 3);

INSERT INTO ApplicationStatusHistory VALUES
(1, 1, 'Applied', '2026-02-20 10:00:00'),
(2, 1, 'Shortlisted', '2026-02-22 12:00:00'),
(3, 2, 'Applied', '2026-02-21 11:00:00');

INSERT INTO Round VALUES
(1, 'Aptitude', 1, 20, 1),
(2, 'Technical', 2, 50, 1),
(3, 'HR', 3, 30, 1);

INSERT INTO RoundResult VALUES
(1, 1, 80, 'Pass'),
(2, 1, 75, 'Pass'),
(3, 1, 85, 'Pass'),
(1, 2, 60, 'Fail');

INSERT INTO Offer VALUES
(1, '2026-03-15', 'Accepted', '2026-07-01', 1);

INSERT INTO Placement VALUES
(1, '2026-03-20', 1);

UPDATE Student SET placed_status = TRUE WHERE student_id = 1;

-- =========================
-- MORE SAMPLE DATA
-- =========================

INSERT INTO Student VALUES
(4, 'Neha', 8.9, 2026, FALSE, 101),
(5, 'Rahul', 6.8, 2025, FALSE, 102),
(6, 'Sneha', 9.5, 2026, FALSE, 101),
(7, 'Arjun', 7.5, 2026, FALSE, 102);

INSERT INTO Company VALUES
(3, 'Amazon', 'Tech', 'Tier 1'),
(4, 'TCS', 'IT', 'Tier 2');

INSERT INTO JobRole VALUES
(3, 'Data Analyst', 1200000, 1400000, 0, 3),
(4, 'Support Engineer', 400000, 500000, 12, 4);

INSERT INTO Drive VALUES
(3, '2026-03-15', '2025-26', 3),
(4, '2026-03-20', '2025-26', 4);

INSERT INTO EligibilityCriteria VALUES
(3, 7.5, 1, 2025, 3),
(4, 6.0, 3, 2025, 4);

INSERT INTO Application VALUES
(4, '2026-03-01', 'Applied', 3, 4),
(5, '2026-03-02', 'Applied', 3, 6),
(6, '2026-03-03', 'Applied', 4, 5),
(7, '2026-03-04', 'Applied', 4, 7),
(8, '2026-03-05', 'Applied', 2, 1),
(9, '2026-03-05', 'Applied', 2, 2);

INSERT INTO ApplicationStatusHistory VALUES
(4, 4, 'Applied', '2026-03-01 10:00:00'),
(5, 4, 'Shortlisted', '2026-03-02 11:00:00'),
(6, 4, 'Rejected', '2026-03-03 12:00:00'),
(7, 5, 'Applied', '2026-03-02 09:00:00'),
(8, 5, 'Shortlisted', '2026-03-03 10:00:00'),
(9, 5, 'Selected', '2026-03-04 11:00:00'),
(10, 6, 'Applied', '2026-03-03 08:00:00'),
(11, 6, 'Rejected', '2026-03-04 09:00:00'),
(12, 7, 'Applied', '2026-03-04 08:00:00'),
(13, 7, 'Shortlisted', '2026-03-05 09:00:00');

INSERT INTO Round VALUES
(4, 'Aptitude', 1, 30, 3),
(5, 'Technical', 2, 50, 3),
(6, 'HR', 3, 20, 3),
(7, 'Aptitude', 1, 40, 4),
(8, 'Technical', 2, 60, 4);

INSERT INTO RoundResult VALUES
(4, 4, 70, 'Pass'),
(5, 4, 65, 'Fail'),
(4, 5, 85, 'Pass'),
(5, 5, 90, 'Pass'),
(6, 5, 88, 'Pass'),
(7, 6, 50, 'Fail'),
(7, 7, 75, 'Pass'),
(8, 7, 70, 'Pass');

INSERT INTO Offer VALUES
(2, '2026-03-25', 'Rejected', NULL, 4),
(3, '2026-03-26', 'Accepted', '2026-08-01', 5);

INSERT INTO Placement VALUES
(2, '2026-03-28', 3);

UPDATE Student SET placed_status = TRUE WHERE student_id IN (1, 6);

-- =========================
-- VIEW
-- =========================

CREATE VIEW PlacedStudents AS
SELECT s.name, c.company_name, jr.title
FROM Student s
JOIN Application a ON s.student_id = a.student_id
JOIN Offer o ON a.app_id = o.app_id
JOIN Drive d ON a.drive_id = d.drive_id
JOIN JobRole jr ON d.role_id = jr.role_id
JOIN Company c ON jr.company_id = c.company_id
WHERE o.offer_status = 'Accepted';

-- =========================
-- STORED PROCEDURE
-- =========================

DELIMITER //

CREATE PROCEDURE GetStudentResult(IN sid INT)
BEGIN
  SELECT s.name, rr.result, rr.score
  FROM Student s
  JOIN Application a ON s.student_id = a.student_id
  JOIN RoundResult rr ON a.app_id = rr.app_id
  WHERE s.student_id = sid;
END //

DELIMITER ;

-- =========================
-- TRANSACTION EXAMPLE
-- =========================

START TRANSACTION;

UPDATE Offer SET offer_status = 'Accepted' WHERE offer_id = 2;
UPDATE Student SET placed_status = TRUE WHERE student_id = 4;

COMMIT;

-- =========================
-- IMPORTANT REPORT FIX
-- =========================
-- Because placed_status is BOOLEAN, use placed_status = FALSE instead of
-- placed_status = 'Not Placed'.

SELECT name
FROM Student
WHERE placed_status = FALSE
AND cgpa >= (SELECT MIN(min_cgpa) FROM EligibilityCriteria);
