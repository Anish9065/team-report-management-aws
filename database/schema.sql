-- ============================================================
-- Team Report Management System — Database Schema
-- Database: Amazon RDS (MySQL 8.0)
-- ============================================================

-- Create the database
CREATE DATABASE IF NOT EXISTS team_report_db;
USE team_report_db;

-- ============================================================
-- 1. EMPLOYEES TABLE
-- Stores employee information
-- ============================================================
CREATE TABLE employees (
    employee_id   INT AUTO_INCREMENT PRIMARY KEY,
    first_name    VARCHAR(50)  NOT NULL,
    last_name     VARCHAR(50)  NOT NULL,
    email         VARCHAR(100) NOT NULL UNIQUE,
    designation   VARCHAR(100),
    department    VARCHAR(100),
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================
-- 2. TEAMS TABLE
-- Stores team information
-- ============================================================
CREATE TABLE teams (
    team_id       INT AUTO_INCREMENT PRIMARY KEY,
    team_name     VARCHAR(100) NOT NULL UNIQUE,
    description   TEXT,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================
-- 3. EMPLOYEE_TEAMS JUNCTION TABLE (Many-to-Many)
-- An employee can belong to multiple teams
-- A team can have multiple employees
-- ============================================================
CREATE TABLE employee_teams (
    employee_id   INT NOT NULL,
    team_id       INT NOT NULL,
    joined_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    role_in_team  VARCHAR(50) DEFAULT 'Member',
    PRIMARY KEY (employee_id, team_id),
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (team_id) REFERENCES teams(team_id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- 4. REPORTS TABLE
-- Stores report metadata; actual files are in Amazon S3
-- ============================================================
CREATE TABLE reports (
    report_id       INT AUTO_INCREMENT PRIMARY KEY,
    title           VARCHAR(255) NOT NULL,
    description     TEXT,
    employee_id     INT NOT NULL,
    team_id         INT NOT NULL,
    s3_bucket       VARCHAR(255) NOT NULL,
    s3_key          VARCHAR(500) NOT NULL,
    file_name       VARCHAR(255) NOT NULL,
    file_size_bytes BIGINT,
    file_type       VARCHAR(50),
    status          ENUM('pending', 'processing', 'processed', 'failed') 
                    DEFAULT 'pending',
    processed_at    TIMESTAMP NULL,
    word_count      INT NULL,
    page_count      INT NULL,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (team_id) REFERENCES teams(team_id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- 5. INDEXES for Performance
-- ============================================================
CREATE INDEX idx_reports_status ON reports(status);
CREATE INDEX idx_reports_employee ON reports(employee_id);
CREATE INDEX idx_reports_team ON reports(team_id);
CREATE INDEX idx_employee_teams_team ON employee_teams(team_id);

-- ============================================================
-- 6. SEED DATA — Sample Employees
-- ============================================================
INSERT INTO employees (first_name, last_name, email, designation, department) VALUES
('Amit',    'Sharma',    'amit.sharma@company.com',    'Software Engineer',     'Engineering'),
('Priya',   'Patel',     'priya.patel@company.com',    'Data Analyst',          'Analytics'),
('Rahul',   'Verma',     'rahul.verma@company.com',    'Project Manager',       'Management'),
('Sneha',   'Gupta',     'sneha.gupta@company.com',    'DevOps Engineer',       'Engineering'),
('Vikram',  'Singh',     'vikram.singh@company.com',   'QA Engineer',           'Quality Assurance'),
('Neha',    'Reddy',     'neha.reddy@company.com',     'Frontend Developer',    'Engineering'),
('Arjun',   'Kumar',     'arjun.kumar@company.com',    'Backend Developer',     'Engineering'),
('Kavita',  'Joshi',     'kavita.joshi@company.com',   'Business Analyst',      'Analytics');

-- ============================================================
-- 7. SEED DATA — Sample Teams
-- ============================================================
INSERT INTO teams (team_name, description) VALUES
('Cloud Infrastructure',  'Manages AWS infrastructure and cloud deployments'),
('Data Analytics',         'Handles data pipelines, dashboards, and reporting'),
('Backend Development',    'Develops REST APIs and server-side applications'),
('Frontend Development',   'Builds user interfaces and client-side applications'),
('DevOps',                 'CI/CD pipelines, monitoring, and automation');

-- ============================================================
-- 8. SEED DATA — Employee-Team Assignments (Many-to-Many)
-- Demonstrates employees belonging to multiple teams
-- ============================================================
INSERT INTO employee_teams (employee_id, team_id, role_in_team) VALUES
(1, 1, 'Member'),        -- Amit → Cloud Infrastructure
(1, 3, 'Member'),        -- Amit → Backend Development (multiple teams)
(2, 2, 'Lead'),          -- Priya → Data Analytics (as Lead)
(3, 1, 'Lead'),          -- Rahul → Cloud Infrastructure (as Lead)
(3, 3, 'Member'),        -- Rahul → Backend Development
(4, 1, 'Member'),        -- Sneha → Cloud Infrastructure
(4, 5, 'Lead'),          -- Sneha → DevOps (multiple teams, as Lead)
(5, 3, 'Member'),        -- Vikram → Backend Development
(5, 5, 'Member'),        -- Vikram → DevOps
(6, 4, 'Lead'),          -- Neha → Frontend Development
(6, 2, 'Member'),        -- Neha → Data Analytics (multiple teams)
(7, 3, 'Lead'),          -- Arjun → Backend Development (as Lead)
(7, 1, 'Member'),        -- Arjun → Cloud Infrastructure
(8, 2, 'Member'),        -- Kavita → Data Analytics
(8, 4, 'Member');        -- Kavita → Frontend Development

-- ============================================================
-- 9. SEED DATA — Sample Reports
-- ============================================================
INSERT INTO reports (title, description, employee_id, team_id, s3_bucket, s3_key, file_name, file_size_bytes, file_type, status) VALUES
('Q1 Cloud Migration Report',      'Quarterly report on cloud migration progress',   1, 1, 'team-reports-bucket', 'reports/2026/q1-cloud-migration.pdf',     'q1-cloud-migration.pdf',     204800, 'application/pdf', 'pending'),
('Sales Analytics Dashboard',      'Monthly sales data analysis report',              2, 2, 'team-reports-bucket', 'reports/2026/sales-analytics.pdf',        'sales-analytics.pdf',        153600, 'application/pdf', 'pending'),
('API Performance Benchmark',      'Load testing results for REST APIs',              7, 3, 'team-reports-bucket', 'reports/2026/api-benchmark.pdf',          'api-benchmark.pdf',          307200, 'application/pdf', 'processed'),
('CI/CD Pipeline Documentation',   'Documentation for deployment pipelines',          4, 5, 'team-reports-bucket', 'reports/2026/cicd-docs.pdf',              'cicd-docs.pdf',              102400, 'application/pdf', 'pending'),
('Frontend Redesign Proposal',     'UI/UX redesign proposal for the main dashboard', 6, 4, 'team-reports-bucket', 'reports/2026/frontend-redesign.pdf',      'frontend-redesign.pdf',      256000, 'application/pdf', 'pending');

-- ============================================================
-- 10. USEFUL VIEWS
-- ============================================================

-- View: Employee with their teams
CREATE VIEW vw_employee_teams AS
SELECT 
    e.employee_id,
    CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
    e.email,
    e.designation,
    t.team_id,
    t.team_name,
    et.role_in_team,
    et.joined_at
FROM employees e
JOIN employee_teams et ON e.employee_id = et.employee_id
JOIN teams t ON et.team_id = t.team_id
ORDER BY e.employee_id, t.team_name;

-- View: Report details with employee and team info
CREATE VIEW vw_report_details AS
SELECT 
    r.report_id,
    r.title AS report_title,
    r.status,
    CONCAT(e.first_name, ' ', e.last_name) AS uploaded_by,
    e.email,
    t.team_name,
    r.file_name,
    r.file_size_bytes,
    r.created_at AS uploaded_at,
    r.processed_at
FROM reports r
JOIN employees e ON r.employee_id = e.employee_id
JOIN teams t ON r.team_id = t.team_id
ORDER BY r.created_at DESC;
