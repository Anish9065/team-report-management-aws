# Team Report Management System on AWS

## Cloud Computing — Project Report

---

|                        |                                                    |
| ---------------------- | -------------------------------------------------- |
| **Project Title**      | Team Report Management System on AWS               |
| **Student Name**       | Anish Kumar                                        |
| **Registration No.**   | 12326669                                           |
| **Course**             | Cloud Computing                                    |
| **Date**               | May 2026                                           |

---

## Abstract

The Team Report Management System is a cloud-native web application designed and deployed entirely on Amazon Web Services (AWS) to address the challenge of centralized report management within organizations where employees participate in multiple cross-functional teams. The system leverages a multi-tier architecture comprising Amazon EC2 instances running a Node.js/Express.js RESTful API behind an Application Load Balancer (ALB), Amazon RDS (MySQL 8.0) for persistent relational data storage, and Amazon S3 for scalable and durable file storage of uploaded report documents. A serverless processing pipeline, orchestrated by Amazon EventBridge and executed via AWS Lambda (Python 3.12), autonomously processes pending reports on a scheduled hourly basis, extracting metadata such as estimated word and page counts. The relational database schema employs a many-to-many relationship between employees and teams through a junction table, accurately modelling the real-world scenario where employees may belong to multiple teams simultaneously. The frontend dashboard, served as static content from the EC2 instance, provides an intuitive interface for managing employees, teams, and reports, including drag-and-drop file uploads directly to Amazon S3. Security is enforced through a carefully designed VPC architecture with public and private subnets, least-privilege security groups, encrypted S3 storage, and IAM role-based access control. This report provides a comprehensive description of the system architecture, database design, AWS service configuration, implementation details, testing procedures, security considerations, and cost analysis, demonstrating practical application of cloud computing principles in building scalable, secure, and cost-effective enterprise solutions.

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [Literature Review / Background](#2-literature-review--background)
3. [System Architecture](#3-system-architecture)
4. [Database Design](#4-database-design)
5. [AWS Services Configuration](#5-aws-services-configuration)
    - 5.1 [VPC & Networking Setup](#51-vpc--networking-setup)
    - 5.2 [Amazon RDS (MySQL) Setup](#52-amazon-rds-mysql-setup)
    - 5.3 [Amazon S3 Setup](#53-amazon-s3-setup)
    - 5.4 [Amazon EC2 Setup](#54-amazon-ec2-setup)
    - 5.5 [Application Load Balancer Setup](#55-application-load-balancer-setup)
    - 5.6 [AWS Lambda Setup](#56-aws-lambda-setup)
    - 5.7 [Amazon EventBridge Setup](#57-amazon-eventbridge-setup)
6. [Implementation Details](#6-implementation-details)
    - 6.1 [Backend API — Node.js + Express](#61-backend-api--nodejs--express)
    - 6.2 [Lambda Function — Python](#62-lambda-function--python)
    - 6.3 [Frontend Dashboard](#63-frontend-dashboard)
7. [Testing & Results](#7-testing--results)
8. [Security Considerations](#8-security-considerations)
9. [Cost Analysis](#9-cost-analysis)
10. [Conclusion](#10-conclusion)
11. [References](#11-references)
12. [Appendices](#12-appendices)

---

## 1. Introduction

### 1.1 Background and Motivation

Modern organizations operate in highly collaborative environments where employees are often assigned to multiple cross-functional teams concurrently. An engineer might contribute to the Cloud Infrastructure team while simultaneously working on Backend Development. A business analyst might participate in both Data Analytics and Frontend Development initiatives. In such dynamic settings, teams regularly produce reports — quarterly progress updates, performance benchmarks, architectural proposals, and compliance documents — that must be stored, tracked, and processed efficiently.

Traditionally, organizations have relied on fragmented solutions such as email attachments, shared network drives, or standalone file-sharing platforms. These approaches suffer from several critical limitations:

- **Lack of centralization**: Reports are scattered across multiple platforms, making it difficult to obtain a unified view of organizational output.
- **No metadata tracking**: File systems do not inherently track who uploaded a report, for which team, or its processing status.
- **Manual processing**: Reviewing and validating reports requires manual intervention, leading to bottlenecks and delays.
- **Scalability constraints**: On-premises file servers have finite storage capacity and require significant capital expenditure for upgrades.
- **Security gaps**: Shared folders often lack fine-grained access control, audit trails, and encryption.

Cloud computing offers a compelling solution to these challenges by providing on-demand, scalable, and pay-as-you-go infrastructure. Amazon Web Services (AWS), as the leading cloud platform, provides a comprehensive suite of managed services that can be composed into robust, production-grade applications with minimal operational overhead.

### 1.2 Problem Statement

Employees in an organization belong to multiple teams and need to upload team-specific reports to a centralized system. The system must:

1. Model the many-to-many relationship between employees and teams.
2. Accept report file uploads (PDF, DOCX, DOC, TXT) and store them durably.
3. Maintain structured metadata about each report in a relational database.
4. Automatically process pending reports on a schedule without manual intervention.
5. Provide a web-based dashboard for viewing employees, teams, reports, and statistics.
6. Enforce security best practices across all layers of the architecture.

### 1.3 Objectives

The primary objectives of this project are:

1. **Design and implement** a multi-tier cloud architecture on AWS using EC2, RDS, S3, Lambda, EventBridge, ALB, and VPC.
2. **Develop a RESTful API** using Node.js and Express.js that supports CRUD operations for employees, teams, and reports.
3. **Implement file upload functionality** that stores report files in Amazon S3 with metadata tracked in Amazon RDS (MySQL).
4. **Build a serverless processing pipeline** using AWS Lambda (Python) triggered by Amazon EventBridge on a scheduled basis.
5. **Create a responsive web dashboard** that provides a unified interface for managing all system entities.
6. **Apply security best practices** including VPC isolation, security groups, S3 encryption, and IAM policies.
7. **Document the entire deployment process** with step-by-step AWS Console instructions.

### 1.4 Scope

This project encompasses the following:

- **In Scope**: VPC design, EC2 deployment, RDS configuration, S3 bucket creation, Lambda function development, EventBridge rule configuration, ALB setup, Node.js API development, Python Lambda function, HTML/CSS frontend dashboard, database schema design with many-to-many relationships, and security configuration.
- **Out of Scope**: User authentication/authorization (OAuth, Cognito), CI/CD pipeline automation, auto-scaling group configuration, HTTPS/TLS certificate setup via ACM, CloudFront CDN distribution, and production-grade monitoring with CloudWatch dashboards and alarms.

---

## 2. Literature Review / Background

### 2.1 Cloud Computing Concepts

Cloud computing is the delivery of computing services — including servers, storage, databases, networking, software, analytics, and intelligence — over the Internet ("the cloud") to offer faster innovation, flexible resources, and economies of scale (Mell & Grance, 2011). The National Institute of Standards and Technology (NIST) defines three primary service models:

| Service Model | Description | Examples | Relevance to Project |
|---------------|-------------|----------|---------------------|
| **IaaS** (Infrastructure as a Service) | Provides virtualized computing resources over the internet. Users manage OS, applications, and data. | Amazon EC2, VPC, EBS | EC2 instances host the Node.js backend; VPC provides network isolation. |
| **PaaS** (Platform as a Service) | Provides a platform allowing customers to develop, run, and manage applications without managing infrastructure. | Amazon RDS, Elastic Beanstalk | RDS provides a managed MySQL database, eliminating the need to manage database servers. |
| **SaaS** (Software as a Service) | Delivers software applications over the internet on a subscription basis. | Gmail, Salesforce, Slack | Not directly used, but the final application itself acts as an internal SaaS product. |

Cloud computing also features five essential characteristics as defined by NIST:

1. **On-demand self-service**: Resources can be provisioned without human intervention from the provider.
2. **Broad network access**: Services are available over the network via standard mechanisms.
3. **Resource pooling**: Provider resources are pooled to serve multiple consumers using a multi-tenant model.
4. **Rapid elasticity**: Capabilities can be elastically provisioned and released to scale with demand.
5. **Measured service**: Cloud systems automatically control and optimize resource use through metering.

### 2.2 Amazon Web Services (AWS) Overview

Amazon Web Services (AWS) is the world's most comprehensive and broadly adopted cloud platform, offering over 200 fully featured services from data centers globally. Founded in 2006, AWS provides a pay-as-you-go pricing model and a generous Free Tier that allows students and developers to experiment with services at no cost.

The AWS services utilized in this project include:

| AWS Service | Category | Purpose in Project |
|-------------|----------|--------------------|
| Amazon VPC | Networking | Isolated virtual network with public/private subnets |
| Amazon EC2 | Compute | Hosts the Node.js application server |
| Amazon RDS | Database | Managed MySQL 8.0 database for structured data |
| Amazon S3 | Storage | Object storage for uploaded report files |
| AWS Lambda | Compute (Serverless) | Processes pending reports without managing servers |
| Amazon EventBridge | Application Integration | Triggers Lambda on a scheduled cron expression |
| Elastic Load Balancing (ALB) | Networking | Distributes incoming traffic across EC2 instances |
| AWS IAM | Security | Manages permissions and access control |

### 2.3 Key Technologies

#### 2.3.1 Node.js

Node.js is an open-source, cross-platform JavaScript runtime environment built on Chrome's V8 JavaScript engine. It uses an event-driven, non-blocking I/O model that makes it lightweight and efficient, ideal for building scalable network applications. Node.js is particularly well-suited for building RESTful APIs due to its asynchronous nature and rich ecosystem of packages available through npm (Node Package Manager).

#### 2.3.2 Express.js

Express.js is a minimal and flexible Node.js web application framework that provides a robust set of features for building web and mobile applications. It offers HTTP utility methods and middleware, making it easy to create robust APIs. Express.js is the de facto standard for Node.js web frameworks, with over 60,000 GitHub stars and widespread industry adoption.

#### 2.3.3 MySQL 8.0

MySQL is the world's most popular open-source relational database management system. MySQL 8.0 introduces significant enhancements including window functions, Common Table Expressions (CTEs), improved JSON support, and enhanced security features. Amazon RDS for MySQL provides a managed instance of MySQL, handling provisioning, patching, backup, recovery, and scaling.

#### 2.3.4 Python 3.12

Python is a high-level, general-purpose programming language emphasizing readability and simplicity. Python 3.12 is used for the AWS Lambda function due to its concise syntax, extensive standard library, and the availability of the PyMySQL library for database connectivity. Python is the most popular language for serverless functions on AWS Lambda.

---

## 3. System Architecture

### 3.1 Architecture Overview

The Team Report Management System follows a three-tier architecture pattern deployed on AWS:

1. **Presentation Tier**: Static HTML/CSS/JS frontend served from EC2, accessed through the Application Load Balancer.
2. **Application Tier**: Node.js/Express.js REST API running on EC2 instances in private subnets, behind an ALB in public subnets.
3. **Data Tier**: Amazon RDS MySQL in private subnets for structured data; Amazon S3 for unstructured file storage.
4. **Processing Tier**: Serverless pipeline using EventBridge (scheduler) + Lambda (processor) for asynchronous report processing.

### 3.2 Architecture Diagram

```mermaid
graph TB
    subgraph Internet
        User["👤 User / Browser"]
    end

    subgraph AWS_Cloud["AWS Cloud — ap-south-1"]
        subgraph VPC["VPC: 10.0.0.0/16"]

            subgraph Public_Subnets["Public Subnets"]
                IGW["Internet Gateway"]
                ALB["Application Load Balancer<br/>team-report-alb"]
                NAT["NAT Gateway"]
            end

            subgraph Private_Subnet_1["Private Subnet — AZ-1 (10.0.3.0/24)"]
                EC2["EC2 Instance<br/>Node.js + Express<br/>Port 3000"]
            end

            subgraph Private_Subnet_2["Private Subnet — AZ-2 (10.0.4.0/24)"]
                RDS["Amazon RDS<br/>MySQL 8.0<br/>team_report_db"]
                Lambda["AWS Lambda<br/>processReports<br/>Python 3.12"]
            end
        end

        S3["Amazon S3<br/>team-reports-bucket"]
        EventBridge["Amazon EventBridge<br/>Hourly Schedule"]
    end

    User -->|"HTTP :80"| IGW
    IGW --> ALB
    ALB -->|"Port 3000"| EC2
    EC2 -->|"Port 3306"| RDS
    EC2 -->|"HTTPS API"| S3
    EC2 -->|"Outbound via"| NAT
    NAT --> IGW

    EventBridge -->|"cron: 0 * * * ? *"| Lambda
    Lambda -->|"Port 3306"| RDS

    style AWS_Cloud fill:#232F3E,color:#fff
    style VPC fill:#1a73e8,color:#fff
    style Public_Subnets fill:#4CAF50,color:#fff
    style Private_Subnet_1 fill:#FF9800,color:#fff
    style Private_Subnet_2 fill:#FF9800,color:#fff
    style S3 fill:#569A31,color:#fff
    style EventBridge fill:#FF4F8B,color:#fff
```

### 3.3 Component Descriptions

| Component | Service | Description |
|-----------|---------|-------------|
| **Frontend** | Static HTML/CSS/JS | Single-page dashboard with sidebar navigation, data tables, forms, and file upload functionality. Served as static files from the EC2 instance. |
| **Application Load Balancer** | AWS ALB | Internet-facing load balancer in public subnets that receives HTTP traffic on port 80 and forwards it to the EC2 target group on port 3000. Performs health checks against `/api/health`. |
| **API Server** | Amazon EC2 | Ubuntu 22.04 LTS instance running the Node.js/Express.js REST API. Deployed in a private subnet and accessible only through the ALB. Managed with PM2 process manager. |
| **Database** | Amazon RDS MySQL | Managed MySQL 8.0 instance in a private subnet. Stores employees, teams, employee-team assignments, and report metadata. Accessible only from EC2 and Lambda security groups on port 3306. |
| **File Storage** | Amazon S3 | Stores uploaded report files (PDF, DOC, DOCX, TXT) with server-side encryption (SSE-S3). Files are organized in a hierarchical key structure: `reports/{team_id}/{timestamp}-{uuid}.ext`. |
| **Report Processor** | AWS Lambda | Python 3.12 function that queries RDS for pending reports, processes them (estimating word/page counts), and updates their status to 'processed'. Uses PyMySQL Lambda Layer for database connectivity. |
| **Scheduler** | Amazon EventBridge | Scheduled rule with cron expression `cron(0 * * * ? *)` that triggers the Lambda function every hour to process any pending reports. |

### 3.4 Data Flow

The system supports two primary data flows:

#### 3.4.1 Report Upload Flow

```mermaid
sequenceDiagram
    actor User
    participant Browser as Frontend Dashboard
    participant ALB as Application Load Balancer
    participant EC2 as EC2 — Node.js API
    participant S3 as Amazon S3
    participant RDS as Amazon RDS MySQL

    User->>Browser: Fill form + select file
    Browser->>ALB: POST /api/reports/upload (multipart/form-data)
    ALB->>EC2: Forward to port 3000
    EC2->>EC2: Validate file type & size (max 10MB)
    EC2->>EC2: Generate unique S3 key
    EC2->>S3: PutObject (file buffer + metadata)
    S3-->>EC2: 200 OK — Upload successful
    EC2->>RDS: INSERT INTO reports (metadata)
    RDS-->>EC2: report_id returned
    EC2-->>ALB: 201 Created (JSON response)
    ALB-->>Browser: Response with report details
    Browser-->>User: Success notification
```

#### 3.4.2 Scheduled Report Processing Flow

```mermaid
sequenceDiagram
    participant EB as Amazon EventBridge
    participant Lambda as AWS Lambda
    participant RDS as Amazon RDS MySQL

    EB->>Lambda: Trigger (cron: every hour)
    Lambda->>Lambda: Initialize — connect to RDS
    Lambda->>RDS: SELECT * FROM reports WHERE status = 'pending'
    RDS-->>Lambda: Return pending reports list

    loop For Each Pending Report
        Lambda->>RDS: UPDATE status = 'processing'
        Lambda->>Lambda: Estimate word_count, page_count
        Lambda->>RDS: UPDATE status = 'processed', word_count, page_count
    end

    Lambda->>RDS: COMMIT transaction
    Lambda->>Lambda: Log summary to CloudWatch
```

---

## 4. Database Design

### 4.1 Entity-Relationship Diagram

The database schema is designed to model the real-world relationship between employees, teams, and reports. The central design challenge is the **many-to-many relationship** between employees and teams: an employee can belong to multiple teams, and a team can have multiple employees.

```mermaid
erDiagram
    EMPLOYEES {
        INT employee_id PK "AUTO_INCREMENT"
        VARCHAR first_name "NOT NULL"
        VARCHAR last_name "NOT NULL"
        VARCHAR email "NOT NULL, UNIQUE"
        VARCHAR designation "nullable"
        VARCHAR department "nullable"
        TIMESTAMP created_at "DEFAULT CURRENT_TIMESTAMP"
        TIMESTAMP updated_at "ON UPDATE CURRENT_TIMESTAMP"
    }

    TEAMS {
        INT team_id PK "AUTO_INCREMENT"
        VARCHAR team_name "NOT NULL, UNIQUE"
        TEXT description "nullable"
        TIMESTAMP created_at "DEFAULT CURRENT_TIMESTAMP"
        TIMESTAMP updated_at "ON UPDATE CURRENT_TIMESTAMP"
    }

    EMPLOYEE_TEAMS {
        INT employee_id PK "FK to employees"
        INT team_id PK "FK to teams"
        TIMESTAMP joined_at "DEFAULT CURRENT_TIMESTAMP"
        VARCHAR role_in_team "DEFAULT Member"
    }

    REPORTS {
        INT report_id PK "AUTO_INCREMENT"
        VARCHAR title "NOT NULL"
        TEXT description "nullable"
        INT employee_id FK "FK to employees"
        INT team_id FK "FK to teams"
        VARCHAR s3_bucket "NOT NULL"
        VARCHAR s3_key "NOT NULL"
        VARCHAR file_name "NOT NULL"
        BIGINT file_size_bytes "nullable"
        VARCHAR file_type "nullable"
        ENUM status "pending/processing/processed/failed"
        TIMESTAMP processed_at "nullable"
        INT word_count "nullable"
        INT page_count "nullable"
        TIMESTAMP created_at "DEFAULT CURRENT_TIMESTAMP"
        TIMESTAMP updated_at "ON UPDATE CURRENT_TIMESTAMP"
    }

    EMPLOYEES ||--o{ EMPLOYEE_TEAMS : "belongs to"
    TEAMS ||--o{ EMPLOYEE_TEAMS : "has members"
    EMPLOYEES ||--o{ REPORTS : "uploads"
    TEAMS ||--o{ REPORTS : "receives"
```

### 4.2 Table Descriptions

#### 4.2.1 `employees` Table

Stores information about each employee in the organization.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `employee_id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique identifier for each employee |
| `first_name` | VARCHAR(50) | NOT NULL | Employee's first name |
| `last_name` | VARCHAR(50) | NOT NULL | Employee's last name |
| `email` | VARCHAR(100) | NOT NULL, UNIQUE | Employee's email address (used as natural key for deduplication) |
| `designation` | VARCHAR(100) | NULLABLE | Job title / role designation |
| `department` | VARCHAR(100) | NULLABLE | Department the employee belongs to |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Record creation timestamp |
| `updated_at` | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP | Last modification timestamp |

#### 4.2.2 `teams` Table

Stores information about each team within the organization.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `team_id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique identifier for each team |
| `team_name` | VARCHAR(100) | NOT NULL, UNIQUE | Name of the team |
| `description` | TEXT | NULLABLE | Description of the team's purpose |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Record creation timestamp |
| `updated_at` | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP | Last modification timestamp |

#### 4.2.3 `employee_teams` Junction Table (Many-to-Many)

This is the **junction table** (also called an associative table or bridge table) that resolves the many-to-many relationship between employees and teams. Each row represents one employee's membership in one team.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `employee_id` | INT | PRIMARY KEY (composite), FOREIGN KEY → employees | References the employee |
| `team_id` | INT | PRIMARY KEY (composite), FOREIGN KEY → teams | References the team |
| `joined_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | When the employee joined the team |
| `role_in_team` | VARCHAR(50) | DEFAULT 'Member' | Role within the team (e.g., 'Member', 'Lead') |

**Composite Primary Key**: The combination of `(employee_id, team_id)` ensures that an employee cannot be assigned to the same team twice, while still allowing one employee to appear in multiple teams (different `team_id` values) and one team to have multiple employees (different `employee_id` values).

**Cascading Deletes**: Both foreign keys use `ON DELETE CASCADE ON UPDATE CASCADE`, meaning:
- If an employee is deleted, all their team assignments are automatically removed.
- If a team is deleted, all employee assignments to that team are automatically removed.

#### 4.2.4 `reports` Table

Stores metadata about each uploaded report. The actual file content is stored in Amazon S3, and this table holds references to the S3 location along with processing metadata.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `report_id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique identifier for each report |
| `title` | VARCHAR(255) | NOT NULL | Title of the report |
| `description` | TEXT | NULLABLE | Brief description of the report content |
| `employee_id` | INT | FOREIGN KEY → employees | Employee who uploaded the report |
| `team_id` | INT | FOREIGN KEY → teams | Team the report belongs to |
| `s3_bucket` | VARCHAR(255) | NOT NULL | S3 bucket name where the file is stored |
| `s3_key` | VARCHAR(500) | NOT NULL | S3 object key (full path within the bucket) |
| `file_name` | VARCHAR(255) | NOT NULL | Original file name as uploaded by the user |
| `file_size_bytes` | BIGINT | NULLABLE | File size in bytes |
| `file_type` | VARCHAR(50) | NULLABLE | MIME type (e.g., application/pdf) |
| `status` | ENUM | 'pending', 'processing', 'processed', 'failed' | Current processing status of the report |
| `processed_at` | TIMESTAMP | NULLABLE | Timestamp when the report was processed by Lambda |
| `word_count` | INT | NULLABLE | Estimated word count (populated by Lambda) |
| `page_count` | INT | NULLABLE | Estimated page count (populated by Lambda) |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Upload timestamp |
| `updated_at` | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP | Last modification timestamp |

### 4.3 Understanding the Many-to-Many Relationship

In relational database design, a **many-to-many (M:N) relationship** occurs when multiple records in one table are associated with multiple records in another table. In this system:

- **One employee can belong to multiple teams**: For example, Amit Sharma (employee_id=1) belongs to both "Cloud Infrastructure" (team_id=1) and "Backend Development" (team_id=3).
- **One team can have multiple employees**: For example, "Cloud Infrastructure" has Amit Sharma, Rahul Verma, Sneha Gupta, and Arjun Kumar as members.

A many-to-many relationship **cannot be directly represented** in a relational database. Instead, we decompose it into two one-to-many relationships using a **junction table** (`employee_teams`):

- `employees` (1) → (M) `employee_teams`: One employee can have many entries in the junction table.
- `teams` (1) → (M) `employee_teams`: One team can have many entries in the junction table.

**Seed Data Demonstrating the Relationship:**

| employee_id | Employee Name  | team_id | Team Name              | role_in_team |
|-------------|----------------|---------|------------------------|--------------|
| 1           | Amit Sharma    | 1       | Cloud Infrastructure   | Member       |
| 1           | Amit Sharma    | 3       | Backend Development    | Member       |
| 2           | Priya Patel    | 2       | Data Analytics         | Lead         |
| 3           | Rahul Verma    | 1       | Cloud Infrastructure   | Lead         |
| 3           | Rahul Verma    | 3       | Backend Development    | Member       |
| 4           | Sneha Gupta    | 1       | Cloud Infrastructure   | Member       |
| 4           | Sneha Gupta    | 5       | DevOps                 | Lead         |
| 5           | Vikram Singh   | 3       | Backend Development    | Member       |
| 5           | Vikram Singh   | 5       | DevOps                 | Member       |
| 6           | Neha Reddy     | 4       | Frontend Development   | Lead         |
| 6           | Neha Reddy     | 2       | Data Analytics         | Member       |
| 7           | Arjun Kumar    | 3       | Backend Development    | Lead         |
| 7           | Arjun Kumar    | 1       | Cloud Infrastructure   | Member       |
| 8           | Kavita Joshi   | 2       | Data Analytics         | Member       |
| 8           | Kavita Joshi   | 4       | Frontend Development   | Member       |

### 4.4 Sample Queries Using JOINs

#### Query 1: Find all teams an employee belongs to

```sql
-- Find all teams for employee "Amit Sharma" (employee_id = 1)
SELECT e.first_name, e.last_name, t.team_name, et.role_in_team, et.joined_at
FROM employees e
JOIN employee_teams et ON e.employee_id = et.employee_id
JOIN teams t ON et.team_id = t.team_id
WHERE e.employee_id = 1;
```

**Result:**

| first_name | last_name | team_name            | role_in_team | joined_at           |
|------------|-----------|----------------------|--------------|---------------------|
| Amit       | Sharma    | Cloud Infrastructure | Member       | 2026-05-20 10:00:00 |
| Amit       | Sharma    | Backend Development  | Member       | 2026-05-20 10:00:00 |

#### Query 2: Find all members of a team

```sql
-- Find all members of "Cloud Infrastructure" team (team_id = 1)
SELECT e.employee_id, e.first_name, e.last_name, e.designation,
       et.role_in_team, et.joined_at
FROM employee_teams et
JOIN employees e ON et.employee_id = e.employee_id
WHERE et.team_id = 1
ORDER BY et.role_in_team DESC, e.first_name ASC;
```

**Result:**

| employee_id | first_name | last_name | designation       | role_in_team | joined_at           |
|-------------|------------|-----------|-------------------|--------------|---------------------|
| 3           | Rahul      | Verma     | Project Manager   | Lead         | 2026-05-20 10:00:00 |
| 1           | Amit       | Sharma    | Software Engineer | Member       | 2026-05-20 10:00:00 |
| 7           | Arjun      | Kumar     | Backend Developer | Member       | 2026-05-20 10:00:00 |
| 4           | Sneha      | Gupta     | DevOps Engineer   | Member       | 2026-05-20 10:00:00 |

#### Query 3: List all reports with uploader and team info

```sql
-- List all reports with employee name and team name
SELECT r.report_id, r.title, r.status,
       CONCAT(e.first_name, ' ', e.last_name) AS uploaded_by,
       t.team_name, r.file_name, r.file_size_bytes, r.created_at
FROM reports r
JOIN employees e ON r.employee_id = e.employee_id
JOIN teams t ON r.team_id = t.team_id
ORDER BY r.created_at DESC;
```

#### Query 4: Count reports per team

```sql
-- Count reports submitted per team
SELECT t.team_name, COUNT(r.report_id) AS report_count
FROM teams t
LEFT JOIN reports r ON t.team_id = r.team_id
GROUP BY t.team_id, t.team_name
ORDER BY report_count DESC;
```

#### Query 5: Find employees in more than one team

```sql
-- Find employees who belong to multiple teams
SELECT e.employee_id, CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
       COUNT(et.team_id) AS team_count
FROM employees e
JOIN employee_teams et ON e.employee_id = et.employee_id
GROUP BY e.employee_id
HAVING COUNT(et.team_id) > 1
ORDER BY team_count DESC;
```

---

## 5. AWS Services Configuration

This section provides detailed, step-by-step instructions for configuring each AWS service used in the project. All instructions reference the AWS Management Console interface.

### 5.1 VPC & Networking Setup

The Virtual Private Cloud (VPC) is the foundational networking layer that isolates our application within a dedicated virtual network on AWS.

#### 5.1.1 Create the VPC

1. Navigate to the **AWS Management Console** → search for **VPC** → click **VPC Dashboard**.
2. In the left sidebar, click **Your VPCs** → click the **Create VPC** button (orange button, top-right).
3. On the "Create VPC" page, you will see two options: "VPC only" and "VPC and more". Select **VPC only**.
4. Configure the following settings:
   - **Name tag**: `team-report-vpc`
   - **IPv4 CIDR block**: Select "IPv4 CIDR manual input"
   - **IPv4 CIDR**: `10.0.0.0/16` (provides 65,536 IP addresses)
   - **IPv6 CIDR block**: No IPv6 CIDR block
   - **Tenancy**: Default
5. Click **Create VPC**. You will see a green success banner at the top.

#### 5.1.2 Enable DNS Settings

1. Select the newly created `team-report-vpc` from the VPC list.
2. Click **Actions** → **Edit VPC settings**.
3. Under "DNS settings", check both:
   - ✅ **Enable DNS resolution**
   - ✅ **Enable DNS hostnames**
4. Click **Save**.

#### 5.1.3 Create Subnets

We need **four subnets**: 2 public and 2 private, spread across two Availability Zones (AZs) for high availability.

1. In the VPC Dashboard left sidebar, click **Subnets** → **Create subnet**.
2. Select VPC: `team-report-vpc`.

Create each subnet with these settings:

| Subnet Name | CIDR Block | Availability Zone | Type |
|-------------|------------|-------------------|------|
| `public-subnet-1` | `10.0.1.0/24` | ap-south-1a | Public |
| `public-subnet-2` | `10.0.2.0/24` | ap-south-1b | Public |
| `private-subnet-1` | `10.0.3.0/24` | ap-south-1a | Private |
| `private-subnet-2` | `10.0.4.0/24` | ap-south-1b | Private |

3. For each subnet, fill in:
   - **Subnet name**: As shown in the table above
   - **Availability Zone**: As specified
   - **IPv4 subnet CIDR block**: As specified
4. Click **Create subnet**.

5. **Enable auto-assign public IP for public subnets**:
   - Select `public-subnet-1` → Actions → **Edit subnet settings** → Check ✅ **Enable auto-assign public IPv4 address** → Save.
   - Repeat for `public-subnet-2`.

#### 5.1.4 Create and Attach Internet Gateway

1. In VPC Dashboard → **Internet gateways** → **Create internet gateway**.
2. Name tag: `team-report-igw`.
3. Click **Create internet gateway**.
4. On the IGW details page, click **Actions** → **Attach to VPC**.
5. Select `team-report-vpc` → click **Attach internet gateway**.

#### 5.1.5 Create NAT Gateway

The NAT Gateway allows instances in private subnets to access the internet (for package updates, S3 API calls, etc.) without being directly accessible from the internet.

1. In VPC Dashboard → **NAT gateways** → **Create NAT gateway**.
2. Configure:
   - **Name**: `team-report-nat`
   - **Subnet**: `public-subnet-1` (NAT Gateway must be in a public subnet)
   - **Connectivity type**: Public
   - **Elastic IP allocation ID**: Click **Allocate Elastic IP** (this creates a new static public IP)
3. Click **Create NAT gateway**. Wait for the status to change from "Pending" to "Available" (2–3 minutes).

#### 5.1.6 Configure Route Tables

**Public Route Table:**

1. VPC Dashboard → **Route tables** → **Create route table**.
2. Name: `public-rt`, VPC: `team-report-vpc` → Create.
3. Select `public-rt` → **Routes** tab → **Edit routes** → **Add route**:
   - Destination: `0.0.0.0/0`
   - Target: Internet Gateway → `team-report-igw`
4. Save changes.
5. Go to **Subnet associations** tab → **Edit subnet associations**:
   - Select `public-subnet-1` and `public-subnet-2`.
   - Click **Save associations**.

**Private Route Table:**

1. Create another route table: Name: `private-rt`, VPC: `team-report-vpc`.
2. Edit routes → Add route:
   - Destination: `0.0.0.0/0`
   - Target: NAT Gateway → `team-report-nat`
3. Associate with `private-subnet-1` and `private-subnet-2`.

#### 5.1.7 Create Security Groups

Security groups act as virtual firewalls for AWS resources. We create four security groups following the principle of least privilege.

Navigate to VPC Dashboard → **Security groups** → **Create security group**.

**Security Group 1: ALB Security Group (`alb-sg`)**

| Property | Value |
|----------|-------|
| Name | `alb-sg` |
| Description | Allow HTTP and HTTPS traffic from the internet to ALB |
| VPC | `team-report-vpc` |

| Type | Protocol | Port Range | Source | Description |
|------|----------|------------|--------|-------------|
| Inbound | TCP | 80 | 0.0.0.0/0 | HTTP from anywhere |
| Inbound | TCP | 443 | 0.0.0.0/0 | HTTPS from anywhere |
| Outbound | All traffic | All | 0.0.0.0/0 | Allow all outbound |

**Security Group 2: EC2 Application Security Group (`ec2-app-sg`)**

| Property | Value |
|----------|-------|
| Name | `ec2-app-sg` |
| Description | Allow traffic from ALB on port 3000 and SSH from admin |
| VPC | `team-report-vpc` |

| Type | Protocol | Port Range | Source | Description |
|------|----------|------------|--------|-------------|
| Inbound | TCP | 3000 | `alb-sg` | Application traffic from ALB only |
| Inbound | TCP | 22 | `<Your-IP>/32` | SSH access from admin IP only |
| Outbound | All traffic | All | 0.0.0.0/0 | Allow all outbound |

**Security Group 3: Lambda Security Group (`lambda-sg`)**

| Property | Value |
|----------|-------|
| Name | `lambda-sg` |
| Description | Lambda function security group for RDS access |
| VPC | `team-report-vpc` |

| Type | Protocol | Port Range | Source/Destination | Description |
|------|----------|------------|-------------------|-------------|
| Outbound | TCP | 3306 | `rds-sg` | MySQL access to RDS |
| Outbound | TCP | 443 | 0.0.0.0/0 | HTTPS for CloudWatch Logs |

**Security Group 4: RDS Security Group (`rds-sg`)**

| Property | Value |
|----------|-------|
| Name | `rds-sg` |
| Description | Allow MySQL access from EC2 and Lambda only |
| VPC | `team-report-vpc` |

| Type | Protocol | Port Range | Source | Description |
|------|----------|------------|--------|-------------|
| Inbound | TCP | 3306 | `ec2-app-sg` | MySQL from EC2 application |
| Inbound | TCP | 3306 | `lambda-sg` | MySQL from Lambda function |
| Outbound | All traffic | All | 0.0.0.0/0 | Allow all outbound |

---

### 5.2 Amazon RDS (MySQL) Setup

#### 5.2.1 Create DB Subnet Group

1. Navigate to **Amazon RDS Console** → left sidebar → **Subnet groups** → **Create DB subnet group**.
2. Configure:
   - **Name**: `team-report-db-subnet-group`
   - **Description**: Subnet group for Team Report RDS instance
   - **VPC**: `team-report-vpc`
3. Under **Add subnets**:
   - **Availability Zones**: Select `ap-south-1a` and `ap-south-1b`
   - **Subnets**: Select `private-subnet-1 (10.0.3.0/24)` and `private-subnet-2 (10.0.4.0/24)`
4. Click **Create**.

#### 5.2.2 Create RDS Instance

1. Navigate to **RDS Console** → click **Create database**.
2. On the "Create database" page, you will see the following configuration options:

**Database creation method:**
- Select: **Standard create**

**Engine options:**
- Engine type: **MySQL**
- Edition: MySQL Community
- Engine Version: **MySQL 8.0.35** (or latest 8.0.x available)

**Templates:**
- Select: **Free tier** (this auto-selects db.t3.micro and limits some options)

**Settings:**
- DB instance identifier: `team-report-db`
- Master username: `admin`
- Credentials management: Self managed
- Master password: `YourSecurePassword123!` (use a strong password)
- Confirm password: `YourSecurePassword123!`

**Instance configuration:**
- DB instance class: `db.t3.micro` (2 vCPUs, 1 GB RAM — Free Tier eligible)

**Storage:**
- Storage type: General Purpose SSD (gp2)
- Allocated storage: `20` GB
- Storage autoscaling: ✅ Enable (Maximum: 100 GB)

**Connectivity:**
- Compute resource: Don't connect to an EC2 compute resource
- Network type: IPv4
- VPC: `team-report-vpc`
- DB subnet group: `team-report-db-subnet-group`
- Public access: **No** (critical for security — RDS must not be publicly accessible)
- VPC security group: Choose existing → select `rds-sg`
- Availability Zone: No preference

**Database authentication:**
- Password authentication

**Additional configuration:**
- Initial database name: `team_report_db`
- DB parameter group: default.mysql8.0
- Backup retention: 7 days
- Encryption: ✅ Enable encryption (use default AWS managed key)
- Monitoring: ✅ Enable Enhanced Monitoring (60 seconds granularity)

3. Click **Create database**. The instance will take approximately 5–10 minutes to reach "Available" status. The Console will show a progress indicator.

#### 5.2.3 Note the RDS Endpoint

Once the instance is available:
1. Click on `team-report-db` in the database list.
2. In the **Connectivity & security** tab, note the **Endpoint** (e.g., `team-report-db.abcdefghijk.ap-south-1.rds.amazonaws.com`).
3. Note the **Port**: `3306`.

#### 5.2.4 Run the Database Schema

Connect to the RDS instance from the EC2 instance (once EC2 is set up) and execute the schema:

```bash
# SSH into EC2, then connect to RDS
mysql -h team-report-db.abcdefghijk.ap-south-1.rds.amazonaws.com \
      -u admin -p team_report_db < schema.sql
```

---

### 5.3 Amazon S3 Setup

#### 5.3.1 Create the S3 Bucket

1. Navigate to the **S3 Console** → click **Create bucket**.
2. On the "Create bucket" page:

**General configuration:**
- Bucket name: `team-reports-bucket-<unique-suffix>` (S3 bucket names must be globally unique; add your account ID or a random string)
- AWS Region: **Asia Pacific (Mumbai) ap-south-1**

**Object Ownership:**
- Select: **ACLs disabled (recommended)**

**Block Public Access settings:**
- ✅ **Block all public access** (keep all four checkboxes checked)
- Check the acknowledgment box

**Bucket Versioning:**
- Select: ✅ **Enable** (allows recovery of accidentally deleted files)

**Default encryption:**
- Encryption type: **Server-side encryption with Amazon S3 managed keys (SSE-S3)**
- Bucket Key: ✅ Enable

3. Click **Create bucket**.

#### 5.3.2 Create Folder Structure

1. Open the bucket → click **Create folder**.
2. Create folder: `reports/`
3. Inside `reports/`, you can optionally create team-specific prefixes. However, the application creates these dynamically using the S3 key pattern: `reports/{team_id}/{timestamp}-{uuid}.ext`.

#### 5.3.3 S3 Bucket Policy

Navigate to the bucket → **Permissions** tab → **Bucket policy** → Edit:

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "DenyUnencryptedObjectUploads",
            "Effect": "Deny",
            "Principal": "*",
            "Action": "s3:PutObject",
            "Resource": "arn:aws:s3:::team-reports-bucket/*",
            "Condition": {
                "StringNotEquals": {
                    "s3:x-amz-server-side-encryption": "AES256"
                }
            }
        },
        {
            "Sid": "DenyInsecureTransport",
            "Effect": "Deny",
            "Principal": "*",
            "Action": "s3:*",
            "Resource": [
                "arn:aws:s3:::team-reports-bucket",
                "arn:aws:s3:::team-reports-bucket/*"
            ],
            "Condition": {
                "Bool": {
                    "aws:SecureTransport": "false"
                }
            }
        }
    ]
}
```

#### 5.3.4 IAM Policy for EC2/Lambda Access to S3

Create an IAM policy that grants the EC2 instance and Lambda function access to the S3 bucket:

1. Navigate to **IAM Console** → **Policies** → **Create policy**.
2. Switch to JSON editor and paste:

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "AllowS3ReportBucketAccess",
            "Effect": "Allow",
            "Action": [
                "s3:PutObject",
                "s3:GetObject",
                "s3:DeleteObject",
                "s3:ListBucket"
            ],
            "Resource": [
                "arn:aws:s3:::team-reports-bucket",
                "arn:aws:s3:::team-reports-bucket/*"
            ]
        }
    ]
}
```

3. Name: `TeamReportS3AccessPolicy` → Create policy.

---

### 5.4 Amazon EC2 Setup

#### 5.4.1 Create a Key Pair

1. Navigate to **EC2 Console** → left sidebar → **Key Pairs** (under Network & Security).
2. Click **Create key pair**.
3. Configure:
   - Name: `team-report-keypair`
   - Key pair type: RSA
   - Private key file format: `.pem` (for SSH on Linux/Mac) or `.ppk` (for PuTTY on Windows)
4. Click **Create key pair**. The `.pem` file will download automatically. Store it securely.

#### 5.4.2 Launch EC2 Instance

1. Navigate to **EC2 Console** → click **Launch instances**.
2. On the launch page:

**Name and tags:**
- Name: `team-report-api-server`

**Application and OS Images (AMI):**
- Quick Start → **Ubuntu**
- AMI: **Ubuntu Server 22.04 LTS (HVM), SSD Volume Type**
- Architecture: 64-bit (x86)

**Instance type:**
- `t2.micro` (1 vCPU, 1 GB RAM — Free Tier eligible)

**Key pair:**
- Select: `team-report-keypair`

**Network settings:**
- Click **Edit**
- VPC: `team-report-vpc`
- Subnet: `private-subnet-1`
- Auto-assign public IP: **Disable** (instance is in a private subnet)
- Security group: Select existing → `ec2-app-sg`

**Configure storage:**
- 1x `8` GB gp3 root volume (Free Tier eligible up to 30 GB)

**Advanced details:**
- IAM instance profile: Create and attach an IAM role with `TeamReportS3AccessPolicy` (optional — alternatively, use environment variables for credentials)

3. Click **Launch instance**.

#### 5.4.3 Connect and Setup the Application

Since the EC2 instance is in a private subnet, use a bastion host or AWS Systems Manager Session Manager to connect. Alternatively, use an EC2 Instance Connect Endpoint.

Once connected:

```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Install Node.js 18.x LTS
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Verify installation
node --version    # Expected: v18.x.x
npm --version     # Expected: 9.x.x

# Install MySQL client (for database administration)
sudo apt install -y mysql-client

# Install PM2 globally (process manager for Node.js)
sudo npm install -g pm2

# Create application directory
sudo mkdir -p /opt/team-report-app
sudo chown ubuntu:ubuntu /opt/team-report-app

# Clone or copy application files to /opt/team-report-app/
# (Use scp, git, or S3 to transfer files)

# Navigate to backend directory
cd /opt/team-report-app/backend

# Install Node.js dependencies
npm install

# Create environment file
cat > .env << 'EOF'
PORT=3000
NODE_ENV=production
DB_HOST=team-report-db.abcdefghijk.ap-south-1.rds.amazonaws.com
DB_PORT=3306
DB_USER=admin
DB_PASSWORD=YourSecurePassword123!
DB_NAME=team_report_db
AWS_REGION=ap-south-1
AWS_ACCESS_KEY_ID=YOUR_ACCESS_KEY
AWS_SECRET_ACCESS_KEY=YOUR_SECRET_KEY
S3_BUCKET_NAME=team-reports-bucket
EOF

# Start the application with PM2
pm2 start server.js --name team-report-api

# Configure PM2 to start on system boot
pm2 startup
pm2 save

# Verify the application is running
pm2 status
curl http://localhost:3000/api/health
```

Expected output from health check:
```json
{
    "status": "healthy",
    "service": "Team Report Management API",
    "timestamp": "2026-05-20T10:30:00.000Z",
    "uptime": 15.234
}
```

---

### 5.5 Application Load Balancer Setup

#### 5.5.1 Create Target Group

1. Navigate to **EC2 Console** → left sidebar → **Target Groups** (under Load Balancing).
2. Click **Create target group**.

**Basic configuration:**
- Choose target type: **Instances**
- Target group name: `team-api-tg`
- Protocol: HTTP
- Port: `3000`
- VPC: `team-report-vpc`
- Protocol version: HTTP1

**Health checks:**
- Health check protocol: HTTP
- Health check path: `/api/health`
- Advanced health check settings:
  - Port: Traffic port
  - Healthy threshold: `3`
  - Unhealthy threshold: `3`
  - Timeout: `5` seconds
  - Interval: `30` seconds
  - Success codes: `200`

3. Click **Next**.
4. **Register targets**: Select `team-report-api-server` → click **Include as pending below** → Review → **Create target group**.

#### 5.5.2 Create Application Load Balancer

1. Navigate to **EC2 Console** → **Load Balancers** (under Load Balancing) → **Create load balancer**.
2. Select **Application Load Balancer** → click **Create**.

**Basic configuration:**
- Load balancer name: `team-report-alb`
- Scheme: **Internet-facing** (ALB will have a public DNS name)
- IP address type: IPv4

**Network mapping:**
- VPC: `team-report-vpc`
- Mappings: Select both availability zones:
  - `ap-south-1a` → `public-subnet-1`
  - `ap-south-1b` → `public-subnet-2`

**Security groups:**
- Select: `alb-sg`

**Listeners and routing:**
- Protocol: HTTP
- Port: `80`
- Default action: Forward to → `team-api-tg`

3. Click **Create load balancer**. Wait for the state to change to "Active" (2–3 minutes).

4. **Note the DNS name**: e.g., `team-report-alb-123456789.ap-south-1.elb.amazonaws.com`. This is the URL you'll use to access the application.

---

### 5.6 AWS Lambda Setup

#### 5.6.1 Create PyMySQL Lambda Layer

Since the Lambda function requires the `pymysql` package, we must create a Lambda Layer:

```bash
# On your local machine or an EC2 instance:
mkdir -p lambda-layer/python
pip install pymysql==1.1.0 -t lambda-layer/python/
cd lambda-layer
zip -r pymysql-layer.zip python/
```

1. Navigate to **Lambda Console** → left sidebar → **Layers** → **Create layer**.
2. Configure:
   - Name: `pymysql-layer`
   - Upload: Upload the `pymysql-layer.zip` file
   - Compatible runtimes: Python 3.12
3. Click **Create**.

#### 5.6.2 Create Lambda Function

1. Navigate to **Lambda Console** → **Create function**.
2. Select **Author from scratch**.

**Basic information:**
- Function name: `processReports`
- Runtime: **Python 3.12**
- Architecture: x86_64

**Permissions:**
- Execution role: **Create a new role with basic Lambda permissions**

3. Click **Create function**.

#### 5.6.3 Configure the Lambda Function

**Add the PyMySQL Layer:**
1. Scroll down to the **Layers** section → click **Add a layer**.
2. Layer source: **Custom layers**
3. Select: `pymysql-layer` → Version 1 → **Add**.

**Upload the function code:**
1. In the **Code source** section, replace the default code with the content of `report_processor.py` (see Appendix C).
2. Click **Deploy**.

**Configure environment variables:**
1. Go to **Configuration** tab → **Environment variables** → **Edit**.
2. Add the following:

| Key | Value |
|-----|-------|
| `DB_HOST` | `team-report-db.abcdefghijk.ap-south-1.rds.amazonaws.com` |
| `DB_PORT` | `3306` |
| `DB_USER` | `admin` |
| `DB_PASSWORD` | `YourSecurePassword123!` |
| `DB_NAME` | `team_report_db` |

3. Click **Save**.

**Configure General settings:**
1. Go to **Configuration** tab → **General configuration** → **Edit**.
2. Set:
   - Memory: `256` MB
   - Timeout: `2` minutes `0` seconds (120 seconds)
3. Click **Save**.

**Configure VPC:**
1. Go to **Configuration** tab → **VPC** → **Edit**.
2. Configure:
   - VPC: `team-report-vpc`
   - Subnets: Select `private-subnet-1` and `private-subnet-2`
   - Security groups: Select `lambda-sg`
3. Click **Save**. Lambda will create ENIs in the specified subnets (this takes 1–2 minutes).

#### 5.6.4 Update Lambda Execution Role

The Lambda execution role needs additional permissions for VPC access:

1. Go to **Configuration** tab → **Permissions** → click the role name link.
2. In the IAM Console, attach the managed policy: **AWSLambdaVPCAccessExecutionRole**.
3. This grants the Lambda function permission to create and manage ENIs in the VPC.

---

### 5.7 Amazon EventBridge Setup

#### 5.7.1 Create Scheduled Rule

1. Navigate to **Amazon EventBridge Console** → left sidebar → **Rules** → **Create rule**.

**Define rule detail:**
- Name: `process-reports-hourly`
- Description: Triggers Lambda function to process pending reports every hour
- Event bus: **default**
- Rule type: **Schedule**

2. Click **Next**.

**Define schedule:**
- Schedule pattern: **A schedule that runs at a regular rate, such as every 10 minutes**
- Select: **A fine-grained schedule that runs at a specific time, such as 8:00 a.m. PST on the first Monday of every month**
- Cron expression: `cron(0 * * * ? *)`
  - This means: "At minute 0 of every hour, every day, every month, any day of the week, any year"

3. Click **Next**.

**Select target(s):**
- Target 1:
  - Target type: **AWS service**
  - Select a target: **Lambda function**
  - Function: `processReports`

4. Click **Next**.

**Configure tags (optional):**
- Key: `Project`, Value: `TeamReportManagement`

5. Click **Next** → **Create rule**.

#### 5.7.2 EventBridge Rule JSON Configuration

The resulting EventBridge rule configuration is:

```json
{
    "Name": "process-reports-hourly",
    "Description": "Triggers Lambda function to process pending reports every hour",
    "ScheduleExpression": "cron(0 * * * ? *)",
    "State": "ENABLED",
    "Targets": [
        {
            "Arn": "arn:aws:lambda:ap-south-1:123456789012:function:processReports",
            "Id": "processReportsTarget"
        }
    ],
    "EventBusName": "default"
}
```

#### 5.7.3 IAM Role for EventBridge

EventBridge automatically creates an IAM role that allows it to invoke the Lambda function. The trust policy looks like:

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Principal": {
                "Service": "events.amazonaws.com"
            },
            "Action": "sts:AssumeRole"
        }
    ]
}
```

And the permission policy:

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": "lambda:InvokeFunction",
            "Resource": "arn:aws:lambda:ap-south-1:123456789012:function:processReports"
        }
    ]
}
```

---

## 6. Implementation Details

### 6.1 Backend API — Node.js + Express

The backend API is the core of the application, handling all CRUD operations, file uploads, and serving the frontend. It is built with Node.js and Express.js.

#### 6.1.1 Technology Stack

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Runtime | Node.js 18.x | JavaScript runtime for server-side execution |
| Framework | Express.js 4.18 | Web framework for routing and middleware |
| Database Driver | mysql2 3.6.5 | MySQL client with Promise support |
| File Upload | Multer 1.4.5 | Multipart form-data handling for file uploads |
| AWS SDK | @aws-sdk/client-s3 3.450 | S3 operations (PutObject, GetObject, DeleteObject) |
| Presigned URLs | @aws-sdk/s3-request-presigner 3.450 | Generate temporary download URLs |
| CORS | cors 2.8.5 | Cross-Origin Resource Sharing middleware |
| Logging | morgan 1.10 | HTTP request logger middleware |
| Environment | dotenv 16.3 | Load environment variables from .env file |
| UUID | uuid 9.0 | Generate universally unique identifiers for S3 keys |

#### 6.1.2 API Endpoints

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| GET | `/api/health` | Health check for ALB | None | `{ status, service, timestamp, uptime }` |
| GET | `/api/employees` | List all employees with team associations | None | `{ success, data: [employees] }` |
| POST | `/api/employees` | Create a new employee | `{ first_name, last_name, email, designation?, department? }` | `{ success, data: employee }` |
| GET | `/api/teams` | List all teams with member counts | None | `{ success, data: [teams] }` |
| POST | `/api/teams` | Create a new team | `{ team_name, description? }` | `{ success, data: team }` |
| GET | `/api/teams/:id/members` | Get members of a specific team | None | `{ success, data: [members] }` |
| POST | `/api/teams/:id/members` | Assign an employee to a team | `{ employee_id, role_in_team? }` | `{ success, message }` |
| GET | `/api/reports` | List all reports with uploader/team info | None | `{ success, data: [reports] }` |
| GET | `/api/reports/:id` | Get a specific report's details | None | `{ success, data: report }` |
| POST | `/api/reports/upload` | Upload a report file to S3 | `multipart/form-data` with `title`, `employee_id`, `team_id`, `description?`, `report_file` | `{ success, data: { report_id, s3_location, status } }` |
| GET | `/api/reports/:id/download` | Get pre-signed URL for downloading a report | None | `{ success, data: { download_url, file_name } }` |
| GET | `/api/dashboard/stats` | Dashboard statistics | None | `{ success, data: { total_employees, total_teams, total_reports, pending_reports, processed_reports, recent_reports } }` |

#### 6.1.3 Key Code — S3 Upload Logic

The most critical piece of the API is the report upload endpoint. Here is a walkthrough of the logic:

```javascript
// POST /api/reports/upload — Upload report file to S3 and save metadata to RDS
app.post('/api/reports/upload', upload.single('report_file'), async (req, res) => {
    try {
        const { title, description, employee_id, team_id } = req.body;
        const file = req.file;

        // Step 1: Validate required fields
        if (!title || !employee_id || !team_id || !file) {
            return res.status(400).json({
                success: false,
                error: 'title, employee_id, team_id, and report_file are required'
            });
        }

        // Step 2: Generate unique S3 key using team_id, timestamp, and UUID
        const fileExtension = path.extname(file.originalname);
        const s3Key = `reports/${team_id}/${Date.now()}-${uuidv4()}${fileExtension}`;

        // Step 3: Upload file to Amazon S3
        const uploadParams = {
            Bucket:      S3_BUCKET,
            Key:         s3Key,
            Body:        file.buffer,        // File held in memory by Multer
            ContentType: file.mimetype,
            Metadata: {
                'uploaded-by':   employee_id.toString(),
                'team-id':       team_id.toString(),
                'original-name': file.originalname
            }
        };

        await s3Client.send(new PutObjectCommand(uploadParams));

        // Step 4: Save report metadata to RDS
        const [result] = await pool.query(
            `INSERT INTO reports (title, description, employee_id, team_id,
                                  s3_bucket, s3_key, file_name, file_size_bytes,
                                  file_type, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
            [title, description || null, employee_id, team_id,
             S3_BUCKET, s3Key, file.originalname, file.size, file.mimetype]
        );

        // Step 5: Return success response
        res.status(201).json({
            success: true,
            data: {
                report_id:   result.insertId,
                title,
                file_name:   file.originalname,
                file_size:   file.size,
                s3_location: `s3://${S3_BUCKET}/${s3Key}`,
                status:      'pending'
            }
        });
    } catch (error) {
        console.error('Error uploading report:', error);
        res.status(500).json({ success: false, error: 'Failed to upload report' });
    }
});
```

**Design Decisions:**

1. **Multer Memory Storage**: Files are held in memory (`multer.memoryStorage()`) rather than written to disk, because they are immediately streamed to S3. This avoids temporary disk I/O on the EC2 instance.
2. **Unique S3 Keys**: The key pattern `reports/{team_id}/{timestamp}-{uuid}.ext` ensures uniqueness (UUID), organizes files by team, and allows chronological sorting (timestamp).
3. **S3 Custom Metadata**: The uploaded file includes custom metadata (`uploaded-by`, `team-id`, `original-name`) that can be used for auditing and lifecycle management.
4. **Status = 'pending'**: All new uploads start with `pending` status, indicating they await processing by the Lambda function.

#### 6.1.4 Key Code — Database Connection Pool

```javascript
// config/db.js — Amazon RDS MySQL Connection Pool
const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
    host:               process.env.DB_HOST,
    port:               parseInt(process.env.DB_PORT) || 3306,
    user:               process.env.DB_USER,
    password:           process.env.DB_PASSWORD,
    database:           process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit:    10,        // Maximum 10 simultaneous connections
    queueLimit:         0,         // No limit on queued requests
    enableKeepAlive:    true,      // Keep TCP connections alive
    keepAliveInitialDelay: 0       // Start keep-alive immediately
});
```

**Connection Pool Benefits:**
- Reuses database connections instead of creating new ones per request.
- Limits concurrent connections to prevent overwhelming the RDS instance.
- Keep-alive prevents connections from being dropped by NAT Gateway timeouts.

---

### 6.2 Lambda Function — Python

The Lambda function `processReports` is a Python 3.12 function that automatically processes pending reports. It is triggered by EventBridge on an hourly schedule.

#### 6.2.1 Processing Logic

```mermaid
flowchart TD
    A["EventBridge Trigger<br/>cron: 0 * * * ? *"] --> B["Lambda Handler Starts"]
    B --> C["Connect to RDS MySQL"]
    C --> D{"Connection Successful?"}
    D -->|No| E["Log Error + Return 500"]
    D -->|Yes| F["Query: SELECT reports WHERE status = pending"]
    F --> G{"Any Pending Reports?"}
    G -->|No| H["Log: No pending reports<br/>Return 200"]
    G -->|Yes| I["Loop: Process Each Report"]
    I --> J["UPDATE status = processing"]
    J --> K["Estimate word_count from file_size"]
    K --> L["Estimate page_count from word_count"]
    L --> M["UPDATE status = processed<br/>+ word_count + page_count"]
    M --> N{"More Reports?"}
    N -->|Yes| I
    N -->|No| O["COMMIT Transaction"]
    O --> P["Log Summary to CloudWatch"]
    P --> Q["Return 200 + Summary"]
```

#### 6.2.2 Key Code — Report Processing

```python
def process_single_report(cursor, report):
    """
    Process a single report:
    1. Update status to 'processing'
    2. Simulate processing (word count estimation, validation)
    3. Update status to 'processed' with metadata
    """
    report_id = report['report_id']
    file_size = report['file_size_bytes'] or 0

    # Step 1: Mark as 'processing'
    cursor.execute(
        "UPDATE reports SET status = 'processing', updated_at = NOW() "
        "WHERE report_id = %s",
        (report_id,)
    )

    # Step 2: Estimate word count (rough: ~6 bytes per word for PDFs)
    estimated_word_count = max(100, file_size // 6)

    # Step 3: Estimate page count (rough: ~250 words per page)
    estimated_page_count = max(1, estimated_word_count // 250)

    # Step 4: Mark as 'processed' with metadata
    cursor.execute("""
        UPDATE reports
        SET status       = 'processed',
            word_count   = %s,
            page_count   = %s,
            processed_at = NOW(),
            updated_at   = NOW()
        WHERE report_id  = %s
    """, (estimated_word_count, estimated_page_count, report_id))

    return True
```

#### 6.2.3 CloudWatch Logs Output Example

When the Lambda function runs (either on schedule or via manual test), it produces structured logs in CloudWatch:

```
============================================================
🚀 Report Processor Lambda — Execution Started
   Trigger: aws.events
   Time:    2026-05-20T14:00:00.123456Z
============================================================
✅ Connected to RDS MySQL at team-report-db.xxx.ap-south-1.rds.amazonaws.com
📋 Found 4 pending report(s)
📄 Processing report #1: 'Q1 Cloud Migration Report'
  ✅ Report #1 processed — ~34133 words, ~136 pages
📄 Processing report #2: 'Sales Analytics Dashboard'
  ✅ Report #2 processed — ~25600 words, ~102 pages
📄 Processing report #4: 'CI/CD Pipeline Documentation'
  ✅ Report #4 processed — ~17066 words, ~68 pages
📄 Processing report #5: 'Frontend Redesign Proposal'
  ✅ Report #5 processed — ~42666 words, ~170 pages
============================================================
📊 Processing Summary:
   Total Pending:  4
   Processed:      4
   Failed:         0
============================================================
🔒 Database connection closed
```

---

### 6.3 Frontend Dashboard

The frontend is a single-page application (SPA) built with vanilla HTML, CSS, and JavaScript. It provides an intuitive interface for managing all system entities.

#### 6.3.1 Dashboard Layout

The dashboard features a sidebar navigation pattern with the following sections:

| Section | Icon | Description |
|---------|------|-------------|
| **Dashboard** | Grid icon | Overview with statistics cards (employees, teams, total reports, pending), architecture overview, and recent reports table. |
| **Employees** | People icon | Employee directory table showing ID, name, email, designation, department, and team badges. Includes "Add Employee" button with modal form. |
| **Teams** | Layers icon | Team management grid with team cards showing name, member count, description, and member chips (with lead designation ★). |
| **Reports** | Document icon | All reports table with ID, title, uploader, team, file name, size, status badge, upload date, and processed date. Includes status filter dropdown. |
| **Upload Report** | Upload icon | Report upload form with title, team selection, employee selection, description, and drag-and-drop file upload zone. Includes upload flow diagram. |

#### 6.3.2 Key UI Features

1. **Responsive Design**: Uses CSS Grid and Flexbox for adaptive layouts across device sizes.
2. **Status Badges**: Color-coded badges for report status (orange for pending, blue for processing, green for processed, red for failed).
3. **Team Badges**: Colored labels showing team assignments on employee records.
4. **Drag-and-Drop Upload**: File upload zone supports drag-and-drop as well as click-to-browse. Shows file preview with name and size before submission.
5. **Modal Dialogs**: Forms for adding employees and teams appear in overlay modals.
6. **Toast Notifications**: Success and error messages appear as slide-in toast notifications.

---

## 7. Testing & Results

### 7.1 API Testing with cURL

#### 7.1.1 Health Check

```bash
curl -s http://team-report-alb-123456789.ap-south-1.elb.amazonaws.com/api/health | jq
```

**Response:**
```json
{
    "status": "healthy",
    "service": "Team Report Management API",
    "timestamp": "2026-05-20T14:30:00.000Z",
    "uptime": 3600.125
}
```

#### 7.1.2 List All Employees

```bash
curl -s http://team-report-alb-123456789.ap-south-1.elb.amazonaws.com/api/employees | jq
```

**Response (abbreviated):**
```json
{
    "success": true,
    "data": [
        {
            "employee_id": 1,
            "first_name": "Amit",
            "last_name": "Sharma",
            "email": "amit.sharma@company.com",
            "designation": "Software Engineer",
            "department": "Engineering",
            "teams": [
                { "team_id": 1, "team_name": "Cloud Infrastructure", "role_in_team": "Member" },
                { "team_id": 3, "team_name": "Backend Development", "role_in_team": "Member" }
            ]
        }
    ]
}
```

#### 7.1.3 Create a New Employee

```bash
curl -s -X POST \
  http://team-report-alb-123456789.ap-south-1.elb.amazonaws.com/api/employees \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Deepak",
    "last_name": "Rajan",
    "email": "deepak.rajan@company.com",
    "designation": "Cloud Architect",
    "department": "Engineering"
  }' | jq
```

**Response:**
```json
{
    "success": true,
    "data": {
        "employee_id": 9,
        "first_name": "Deepak",
        "last_name": "Rajan",
        "email": "deepak.rajan@company.com",
        "designation": "Cloud Architect",
        "department": "Engineering"
    }
}
```

#### 7.1.4 List All Teams

```bash
curl -s http://team-report-alb-123456789.ap-south-1.elb.amazonaws.com/api/teams | jq
```

**Response:**
```json
{
    "success": true,
    "data": [
        { "team_id": 3, "team_name": "Backend Development", "description": "Develops REST APIs and server-side applications", "member_count": 4 },
        { "team_id": 1, "team_name": "Cloud Infrastructure", "description": "Manages AWS infrastructure and cloud deployments", "member_count": 4 },
        { "team_id": 2, "team_name": "Data Analytics", "description": "Handles data pipelines, dashboards, and reporting", "member_count": 3 },
        { "team_id": 5, "team_name": "DevOps", "description": "CI/CD pipelines, monitoring, and automation", "member_count": 2 },
        { "team_id": 4, "team_name": "Frontend Development", "description": "Builds user interfaces and client-side applications", "member_count": 2 }
    ]
}
```

#### 7.1.5 Upload a Report

```bash
curl -s -X POST \
  http://team-report-alb-123456789.ap-south-1.elb.amazonaws.com/api/reports/upload \
  -F "title=Q2 Infrastructure Review" \
  -F "description=Quarterly review of cloud infrastructure" \
  -F "employee_id=1" \
  -F "team_id=1" \
  -F "report_file=@/path/to/q2-review.pdf" | jq
```

**Response:**
```json
{
    "success": true,
    "data": {
        "report_id": 6,
        "title": "Q2 Infrastructure Review",
        "file_name": "q2-review.pdf",
        "file_size": 245760,
        "s3_location": "s3://team-reports-bucket/reports/1/1716220800000-a1b2c3d4-e5f6-7890-abcd-ef1234567890.pdf",
        "status": "pending"
    }
}
```

#### 7.1.6 Get Dashboard Statistics

```bash
curl -s http://team-report-alb-123456789.ap-south-1.elb.amazonaws.com/api/dashboard/stats | jq
```

**Response:**
```json
{
    "success": true,
    "data": {
        "total_employees": 8,
        "total_teams": 5,
        "total_reports": 5,
        "pending_reports": 4,
        "processed_reports": 1,
        "recent_reports": [
            {
                "report_id": 5,
                "title": "Frontend Redesign Proposal",
                "status": "pending",
                "uploaded_by": "Neha Reddy",
                "team_name": "Frontend Development"
            }
        ]
    }
}
```

### 7.2 Lambda Execution Test

To manually test the Lambda function:

1. Navigate to **Lambda Console** → select `processReports`.
2. Click **Test** tab → create a test event:

```json
{
    "source": "manual-test",
    "detail-type": "Manual Test",
    "detail": {}
}
```

3. Click **Test**. The execution result should show:

```json
{
    "statusCode": 200,
    "body": "{\"message\": \"Report processing complete\", \"total_pending\": 4, \"processed\": 4, \"failed\": 0, \"timestamp\": \"2026-05-20T14:00:00.000000Z\"}"
}
```

### 7.3 Screenshot Descriptions

| Screen | Description |
|--------|-------------|
| **Dashboard** | Shows four statistics cards at the top (8 Employees, 5 Teams, 5 Total Reports, 4 Pending). Below is the System Architecture section showing six AWS service cards (EC2, RDS, S3, Lambda, ALB, EventBridge). At the bottom is the Recent Reports table listing the 5 seeded reports with status badges. |
| **Employees** | Displays a data table with 8 rows. Each row shows the employee ID, full name, email, designation, department, and colored team badges. Employees like Amit Sharma show two badges (Cloud Infrastructure, Backend Development). |
| **Teams** | Shows 5 team cards in a grid layout. Each card displays the team name, member count, description, and member chips. Lead members are highlighted with a star (★). |
| **Reports** | Lists all 5 reports in a table with columns for ID, Title, Uploaded By, Team, File Name, Size, Status, Upload Date, and Processed Date. Status badges are color-coded (orange for pending, green for processed). |
| **Upload Report** | Contains a form with Report Title input, Team dropdown, Employee dropdown, Description input, and a drag-and-drop file upload zone with supported format hints (PDF, DOC, DOCX, TXT, max 10MB). Below the form is a 5-step upload flow diagram. |

---

## 8. Security Considerations

### 8.1 VPC Isolation

The entire application is deployed within a dedicated VPC (`10.0.0.0/16`), providing complete network isolation from other AWS accounts and the public internet. Resources are segmented into public and private subnets:

- **Public subnets** host only the ALB and NAT Gateway — these are the only components with public IP addresses.
- **Private subnets** host the EC2 instances, RDS database, and Lambda ENIs — these are not directly accessible from the internet.

### 8.2 Security Groups (Least Privilege)

Security groups implement the principle of least privilege:

```mermaid
graph LR
    Internet["Internet<br/>0.0.0.0/0"] -->|"HTTP 80<br/>HTTPS 443"| ALB_SG["alb-sg"]
    ALB_SG -->|"TCP 3000"| EC2_SG["ec2-app-sg"]
    EC2_SG -->|"TCP 3306"| RDS_SG["rds-sg"]
    Lambda_SG["lambda-sg"] -->|"TCP 3306"| RDS_SG
    Admin["Admin IP<br/>x.x.x.x/32"] -->|"SSH 22"| EC2_SG

    style Internet fill:#e74c3c,color:#fff
    style ALB_SG fill:#3498db,color:#fff
    style EC2_SG fill:#2ecc71,color:#fff
    style RDS_SG fill:#9b59b6,color:#fff
    style Lambda_SG fill:#f39c12,color:#fff
    style Admin fill:#95a5a6,color:#fff
```

Key security decisions:
- The ALB only accepts traffic on ports 80 and 443 from the internet.
- EC2 instances only accept traffic on port 3000 **from the ALB security group** (not from the internet).
- RDS only accepts connections on port 3306 **from EC2 and Lambda security groups** (not from the internet, not from the ALB).
- SSH (port 22) is restricted to a specific admin IP address.
- Lambda outbound traffic is restricted to port 3306 (RDS) and port 443 (HTTPS for CloudWatch Logs).

### 8.3 S3 Bucket Security

- **Block all public access**: All four public access block settings are enabled, ensuring objects cannot be made public accidentally.
- **Server-side encryption (SSE-S3)**: All objects are encrypted at rest using AES-256 encryption managed by S3.
- **Bucket policy**: Denies unencrypted uploads and insecure (non-HTTPS) transport.
- **Versioning enabled**: Protects against accidental deletions and allows recovery of previous file versions.

### 8.4 RDS Security

- **Private subnet placement**: The RDS instance is deployed in private subnets with no public accessibility.
- **Security group restriction**: Only EC2 (`ec2-app-sg`) and Lambda (`lambda-sg`) can connect on port 3306.
- **Encryption at rest**: Storage encryption is enabled using AWS managed keys.
- **Automated backups**: 7-day backup retention with point-in-time recovery capability.

### 8.5 IAM Roles and Policies

- **EC2 IAM Role**: The EC2 instance uses an IAM instance profile with the `TeamReportS3AccessPolicy`, granting only `s3:PutObject`, `s3:GetObject`, `s3:DeleteObject`, and `s3:ListBucket` on the specific report bucket.
- **Lambda Execution Role**: The Lambda function has a minimal execution role with:
  - `AWSLambdaBasicExecutionRole` — for CloudWatch Logs.
  - `AWSLambdaVPCAccessExecutionRole` — for VPC ENI management.
- **EventBridge Role**: EventBridge has a role that only allows `lambda:InvokeFunction` on the specific Lambda function ARN.

---

## 9. Cost Analysis

### 9.1 AWS Free Tier Coverage

| AWS Service | Free Tier Allowance | Our Usage | Within Free Tier? |
|-------------|--------------------|-----------|--------------------|
| **Amazon EC2** | 750 hours/month of t2.micro | 1 x t2.micro (24/7 = 744 hrs) | ✅ Yes |
| **Amazon RDS** | 750 hours/month of db.t3.micro + 20 GB storage | 1 x db.t3.micro + 20 GB | ✅ Yes |
| **Amazon S3** | 5 GB storage + 20,000 GET + 2,000 PUT requests | ~500 MB storage + minimal requests | ✅ Yes |
| **AWS Lambda** | 1 million requests + 400,000 GB-seconds/month | 720 invocations/month (hourly) × 256 MB × ~5s = ~921 GB-s | ✅ Yes |
| **Amazon EventBridge** | All scheduled rules are free | 1 scheduled rule | ✅ Yes |
| **Application Load Balancer** | Not included in Free Tier | 1 ALB + ~100 LCUs | ❌ No (~$16/month) |
| **NAT Gateway** | Not included in Free Tier | 1 NAT Gateway + data processing | ❌ No (~$32/month) |
| **Elastic IP** | 1 free when associated with a running instance | 1 EIP (for NAT Gateway) | ✅ Yes (if associated) |
| **Data Transfer** | 100 GB/month free (to internet) | ~5 GB/month | ✅ Yes |

### 9.2 Estimated Monthly Cost

| Service | Monthly Cost (Free Tier) | Monthly Cost (Post-Free Tier) |
|---------|--------------------------|-------------------------------|
| EC2 (t2.micro) | $0.00 | ~$8.50 |
| RDS (db.t3.micro) | $0.00 | ~$12.50 |
| S3 (storage + requests) | $0.00 | ~$0.50 |
| Lambda | $0.00 | ~$0.01 |
| EventBridge | $0.00 | $0.00 |
| ALB | ~$16.20 | ~$16.20 |
| NAT Gateway | ~$32.40 | ~$32.40 |
| **Total** | **~$48.60/month** | **~$70.11/month** |

> **Note**: The ALB and NAT Gateway are the primary cost drivers. For a production-optimized setup, consider using VPC endpoints for S3 (eliminating NAT Gateway costs for S3 traffic) and evaluating whether the ALB can be replaced with a Network Load Balancer for lower costs.

---

## 10. Conclusion

### 10.1 Summary of Achievements

This project successfully demonstrates the design, development, and deployment of a full-stack cloud-native application on Amazon Web Services. The key achievements include:

1. **Multi-tier Architecture**: Successfully deployed a three-tier architecture (presentation, application, data) with proper network isolation using VPC, public/private subnets, security groups, and an Application Load Balancer.

2. **RESTful API**: Developed a comprehensive REST API with 12 endpoints supporting full CRUD operations for employees, teams, and reports, with file upload capability to Amazon S3.

3. **Many-to-Many Database Design**: Implemented a properly normalized relational database schema with a junction table (`employee_teams`) resolving the many-to-many relationship between employees and teams.

4. **Serverless Processing Pipeline**: Built an automated, serverless processing pipeline using EventBridge and Lambda that processes pending reports every hour without any manual intervention or server management.

5. **Responsive Dashboard**: Created an intuitive web dashboard with sidebar navigation, statistics cards, data tables, drag-and-drop file uploads, and real-time status tracking.

6. **Security Best Practices**: Applied defense-in-depth security measures including VPC isolation, least-privilege security groups, S3 encryption, private subnet placement for databases, and IAM role-based access control.

### 10.2 Key Learnings

Through this project, the following cloud computing concepts were reinforced through practical application:

- **Infrastructure as Code**: Understanding VPC design, subnet planning, CIDR allocation, and route table configuration.
- **Managed Services**: Leveraging RDS and S3 to offload database and storage management to AWS.
- **Serverless Computing**: Experiencing the benefits of Lambda (zero server management, pay-per-use, automatic scaling) for scheduled batch processing tasks.
- **Event-Driven Architecture**: Using EventBridge to decouple the scheduling logic from the processing logic.
- **Security-First Approach**: Designing security groups as a chain of trust (Internet → ALB → EC2 → RDS) with the least privilege principle.

### 10.3 Future Enhancements

The system can be extended with the following enhancements:

1. **Auto Scaling Group**: Place EC2 instances behind an Auto Scaling Group to automatically scale based on CPU utilization or request count.
2. **CI/CD Pipeline**: Use AWS CodePipeline, CodeBuild, and CodeDeploy for automated testing and deployment.
3. **User Authentication**: Integrate Amazon Cognito for user authentication and authorization with JWT tokens.
4. **HTTPS/TLS**: Use AWS Certificate Manager (ACM) to provision TLS certificates and enable HTTPS on the ALB.
5. **CloudFront CDN**: Place a CloudFront distribution in front of the ALB for global content delivery and DDoS protection.
6. **SNS Notifications**: Send email notifications via Amazon SNS when reports are processed or fail.
7. **CloudWatch Dashboards**: Create operational dashboards with custom metrics, alarms, and anomaly detection.
8. **S3 Lifecycle Policies**: Automatically transition old reports to S3 Glacier for cost-effective archival storage.

---

## 11. References

1. Amazon Web Services. (2026). *AWS Documentation — Amazon EC2*. Retrieved from https://docs.aws.amazon.com/ec2/
2. Amazon Web Services. (2026). *AWS Documentation — Amazon RDS*. Retrieved from https://docs.aws.amazon.com/rds/
3. Amazon Web Services. (2026). *AWS Documentation — Amazon S3*. Retrieved from https://docs.aws.amazon.com/s3/
4. Amazon Web Services. (2026). *AWS Documentation — AWS Lambda*. Retrieved from https://docs.aws.amazon.com/lambda/
5. Amazon Web Services. (2026). *AWS Documentation — Amazon EventBridge*. Retrieved from https://docs.aws.amazon.com/eventbridge/
6. Amazon Web Services. (2026). *AWS Documentation — Elastic Load Balancing*. Retrieved from https://docs.aws.amazon.com/elasticloadbalancing/
7. Amazon Web Services. (2026). *AWS Documentation — Amazon VPC*. Retrieved from https://docs.aws.amazon.com/vpc/
8. Amazon Web Services. (2026). *AWS Documentation — IAM*. Retrieved from https://docs.aws.amazon.com/iam/
9. Node.js Foundation. (2026). *Node.js Documentation*. Retrieved from https://nodejs.org/en/docs/
10. Express.js. (2026). *Express.js API Reference*. Retrieved from https://expressjs.com/en/api.html
11. Python Software Foundation. (2026). *Python 3.12 Documentation*. Retrieved from https://docs.python.org/3.12/
12. MySQL. (2026). *MySQL 8.0 Reference Manual*. Retrieved from https://dev.mysql.com/doc/refman/8.0/en/
13. Mell, P., & Grance, T. (2011). *The NIST Definition of Cloud Computing*. NIST Special Publication 800-145. National Institute of Standards and Technology.

---

## 12. Appendices

### Appendix A: Complete `schema.sql`

```sql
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
INSERT INTO reports (title, description, employee_id, team_id, s3_bucket, s3_key,
                     file_name, file_size_bytes, file_type, status) VALUES
('Q1 Cloud Migration Report',
 'Quarterly report on cloud migration progress',
 1, 1, 'team-reports-bucket', 'reports/2026/q1-cloud-migration.pdf',
 'q1-cloud-migration.pdf', 204800, 'application/pdf', 'pending'),
('Sales Analytics Dashboard',
 'Monthly sales data analysis report',
 2, 2, 'team-reports-bucket', 'reports/2026/sales-analytics.pdf',
 'sales-analytics.pdf', 153600, 'application/pdf', 'pending'),
('API Performance Benchmark',
 'Load testing results for REST APIs',
 7, 3, 'team-reports-bucket', 'reports/2026/api-benchmark.pdf',
 'api-benchmark.pdf', 307200, 'application/pdf', 'processed'),
('CI/CD Pipeline Documentation',
 'Documentation for deployment pipelines',
 4, 5, 'team-reports-bucket', 'reports/2026/cicd-docs.pdf',
 'cicd-docs.pdf', 102400, 'application/pdf', 'pending'),
('Frontend Redesign Proposal',
 'UI/UX redesign proposal for the main dashboard',
 6, 4, 'team-reports-bucket', 'reports/2026/frontend-redesign.pdf',
 'frontend-redesign.pdf', 256000, 'application/pdf', 'pending');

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
```

---

### Appendix B: Complete `server.js` API Code

```javascript
// ============================================================
// Team Report Management System — Express.js Backend API
// Deployed on: Amazon EC2 behind Application Load Balancer
// ============================================================

const express    = require('express');
const cors       = require('cors');
const morgan     = require('morgan');
const multer     = require('multer');
const path       = require('path');
const { v4: uuidv4 } = require('uuid');
const { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand }
    = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
require('dotenv').config();

const pool = require('./config/db');

const app  = express();
const PORT = process.env.PORT || 3000;

// ============================================================
// Middleware
// ============================================================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('combined'));

// Serve static frontend files
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ============================================================
// AWS S3 Client Configuration
// ============================================================
const s3Client = new S3Client({
    region: process.env.AWS_REGION || 'ap-south-1',
    credentials: {
        accessKeyId:     process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    }
});

const S3_BUCKET = process.env.S3_BUCKET_NAME || 'team-reports-bucket';

// ============================================================
// Multer — File Upload Configuration (memory storage for S3)
// ============================================================
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB max
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'text/plain'
        ];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Only PDF, DOC, DOCX, and TXT files are allowed'));
        }
    }
});

// ============================================================
// HEALTH CHECK — Required by ALB Target Group
// ============================================================
app.get('/api/health', (req, res) => {
    res.status(200).json({
        status:    'healthy',
        service:   'Team Report Management API',
        timestamp: new Date().toISOString(),
        uptime:    process.uptime()
    });
});

// ============================================================
// EMPLOYEE ENDPOINTS
// ============================================================

// GET /api/employees — List all employees with their team associations
app.get('/api/employees', async (req, res) => {
    try {
        const [employees] = await pool.query(`
            SELECT e.employee_id, e.first_name, e.last_name, e.email,
                   e.designation, e.department, e.created_at
            FROM employees e
            ORDER BY e.first_name ASC
        `);

        // Fetch team associations for each employee
        for (let emp of employees) {
            const [teams] = await pool.query(`
                SELECT t.team_id, t.team_name, et.role_in_team
                FROM employee_teams et
                JOIN teams t ON et.team_id = t.team_id
                WHERE et.employee_id = ?
            `, [emp.employee_id]);
            emp.teams = teams;
        }

        res.json({ success: true, data: employees });
    } catch (error) {
        console.error('Error fetching employees:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch employees' });
    }
});

// POST /api/employees — Create a new employee
app.post('/api/employees', async (req, res) => {
    try {
        const { first_name, last_name, email, designation, department } = req.body;

        if (!first_name || !last_name || !email) {
            return res.status(400).json({
                success: false,
                error: 'first_name, last_name, and email are required'
            });
        }

        const [result] = await pool.query(
            'INSERT INTO employees (first_name, last_name, email, designation, department) '
            + 'VALUES (?, ?, ?, ?, ?)',
            [first_name, last_name, email, designation || null, department || null]
        );

        res.status(201).json({
            success: true,
            data: { employee_id: result.insertId, first_name, last_name, email,
                    designation, department }
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                error: 'Employee with this email already exists'
            });
        }
        console.error('Error creating employee:', error);
        res.status(500).json({ success: false, error: 'Failed to create employee' });
    }
});

// ============================================================
// TEAM ENDPOINTS
// ============================================================

// GET /api/teams — List all teams
app.get('/api/teams', async (req, res) => {
    try {
        const [teams] = await pool.query(`
            SELECT t.team_id, t.team_name, t.description, t.created_at,
                   COUNT(et.employee_id) AS member_count
            FROM teams t
            LEFT JOIN employee_teams et ON t.team_id = et.team_id
            GROUP BY t.team_id
            ORDER BY t.team_name ASC
        `);
        res.json({ success: true, data: teams });
    } catch (error) {
        console.error('Error fetching teams:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch teams' });
    }
});

// POST /api/teams — Create a new team
app.post('/api/teams', async (req, res) => {
    try {
        const { team_name, description } = req.body;

        if (!team_name) {
            return res.status(400).json({
                success: false,
                error: 'team_name is required'
            });
        }

        const [result] = await pool.query(
            'INSERT INTO teams (team_name, description) VALUES (?, ?)',
            [team_name, description || null]
        );

        res.status(201).json({
            success: true,
            data: { team_id: result.insertId, team_name, description }
        });
    } catch (error) {
        console.error('Error creating team:', error);
        res.status(500).json({ success: false, error: 'Failed to create team' });
    }
});

// GET /api/teams/:id/members — Get members of a specific team
app.get('/api/teams/:id/members', async (req, res) => {
    try {
        const [members] = await pool.query(`
            SELECT e.employee_id, e.first_name, e.last_name, e.email,
                   e.designation, et.role_in_team, et.joined_at
            FROM employee_teams et
            JOIN employees e ON et.employee_id = e.employee_id
            WHERE et.team_id = ?
            ORDER BY et.role_in_team DESC, e.first_name ASC
        `, [req.params.id]);

        res.json({ success: true, data: members });
    } catch (error) {
        console.error('Error fetching team members:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch team members' });
    }
});

// POST /api/teams/:id/members — Assign employee to team
app.post('/api/teams/:id/members', async (req, res) => {
    try {
        const { employee_id, role_in_team } = req.body;
        const team_id = req.params.id;

        await pool.query(
            'INSERT INTO employee_teams (employee_id, team_id, role_in_team) '
            + 'VALUES (?, ?, ?)',
            [employee_id, team_id, role_in_team || 'Member']
        );

        res.status(201).json({ success: true, message: 'Employee assigned to team' });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                error: 'Employee is already in this team'
            });
        }
        console.error('Error assigning member:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to assign employee to team'
        });
    }
});

// ============================================================
// REPORT ENDPOINTS
// ============================================================

// GET /api/reports — List all reports with employee and team info
app.get('/api/reports', async (req, res) => {
    try {
        const [reports] = await pool.query(`
            SELECT r.report_id, r.title, r.description, r.file_name, r.file_type,
                   r.file_size_bytes, r.status, r.word_count, r.page_count,
                   r.created_at, r.processed_at,
                   CONCAT(e.first_name, ' ', e.last_name) AS uploaded_by,
                   e.email AS uploader_email,
                   t.team_name
            FROM reports r
            JOIN employees e ON r.employee_id = e.employee_id
            JOIN teams t ON r.team_id = t.team_id
            ORDER BY r.created_at DESC
        `);
        res.json({ success: true, data: reports });
    } catch (error) {
        console.error('Error fetching reports:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch reports' });
    }
});

// POST /api/reports/upload — Upload report file to S3 and save metadata to RDS
app.post('/api/reports/upload', upload.single('report_file'), async (req, res) => {
    try {
        const { title, description, employee_id, team_id } = req.body;
        const file = req.file;

        if (!title || !employee_id || !team_id || !file) {
            return res.status(400).json({
                success: false,
                error: 'title, employee_id, team_id, and report_file are required'
            });
        }

        // Generate unique S3 key
        const fileExtension = path.extname(file.originalname);
        const s3Key = `reports/${team_id}/${Date.now()}-${uuidv4()}${fileExtension}`;

        // Upload file to Amazon S3
        const uploadParams = {
            Bucket:      S3_BUCKET,
            Key:         s3Key,
            Body:        file.buffer,
            ContentType: file.mimetype,
            Metadata: {
                'uploaded-by':   employee_id.toString(),
                'team-id':       team_id.toString(),
                'original-name': file.originalname
            }
        };

        await s3Client.send(new PutObjectCommand(uploadParams));

        // Save report metadata to RDS
        const [result] = await pool.query(
            `INSERT INTO reports (title, description, employee_id, team_id,
                                  s3_bucket, s3_key, file_name, file_size_bytes,
                                  file_type, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
            [title, description || null, employee_id, team_id,
             S3_BUCKET, s3Key, file.originalname, file.size, file.mimetype]
        );

        res.status(201).json({
            success: true,
            data: {
                report_id:   result.insertId,
                title,
                file_name:   file.originalname,
                file_size:   file.size,
                s3_location: `s3://${S3_BUCKET}/${s3Key}`,
                status:      'pending'
            }
        });
    } catch (error) {
        console.error('Error uploading report:', error);
        res.status(500).json({ success: false, error: 'Failed to upload report' });
    }
});

// GET /api/reports/:id/download — Get pre-signed URL for report download
app.get('/api/reports/:id/download', async (req, res) => {
    try {
        const [reports] = await pool.query(
            'SELECT s3_bucket, s3_key, file_name FROM reports WHERE report_id = ?',
            [req.params.id]
        );

        if (reports.length === 0) {
            return res.status(404).json({ success: false, error: 'Report not found' });
        }

        const { s3_bucket, s3_key, file_name } = reports[0];

        const command = new GetObjectCommand({
            Bucket: s3_bucket,
            Key:    s3_key,
            ResponseContentDisposition: `attachment; filename="${file_name}"`
        });

        const signedUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 });

        res.json({ success: true, data: { download_url: signedUrl, file_name } });
    } catch (error) {
        console.error('Error generating download URL:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to generate download URL'
        });
    }
});

// GET /api/dashboard/stats — Dashboard statistics
app.get('/api/dashboard/stats', async (req, res) => {
    try {
        const [[{ total_employees }]] = await pool.query(
            'SELECT COUNT(*) as total_employees FROM employees'
        );
        const [[{ total_teams }]] = await pool.query(
            'SELECT COUNT(*) as total_teams FROM teams'
        );
        const [[{ total_reports }]] = await pool.query(
            'SELECT COUNT(*) as total_reports FROM reports'
        );
        const [[{ pending_reports }]] = await pool.query(
            "SELECT COUNT(*) as pending_reports FROM reports WHERE status = 'pending'"
        );
        const [[{ processed_reports }]] = await pool.query(
            "SELECT COUNT(*) as processed_reports FROM reports WHERE status = 'processed'"
        );

        const [recentReports] = await pool.query(`
            SELECT r.report_id, r.title, r.status, r.created_at,
                   CONCAT(e.first_name, ' ', e.last_name) AS uploaded_by,
                   t.team_name
            FROM reports r
            JOIN employees e ON r.employee_id = e.employee_id
            JOIN teams t ON r.team_id = t.team_id
            ORDER BY r.created_at DESC
            LIMIT 5
        `);

        res.json({
            success: true,
            data: {
                total_employees,
                total_teams,
                total_reports,
                pending_reports,
                processed_reports,
                recent_reports: recentReports
            }
        });
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch dashboard stats'
        });
    }
});

// ============================================================
// Catch-all — Serve frontend
// ============================================================
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

// ============================================================
// Error handling middleware
// ============================================================
app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                success: false,
                error: 'File size exceeds 10MB limit'
            });
        }
        return res.status(400).json({ success: false, error: err.message });
    }
    console.error('Unhandled error:', err);
    res.status(500).json({ success: false, error: 'Internal server error' });
});

// ============================================================
// Start Server
// ============================================================
app.listen(PORT, '0.0.0.0', () => {
    console.log(`
    ╔═══════════════════════════════════════════════════╗
    ║   Team Report Management API                      ║
    ║   Running on port: ${PORT}                           ║
    ║   Environment: ${process.env.NODE_ENV || 'development'}                  ║
    ╚═══════════════════════════════════════════════════╝
    `);
});

module.exports = app;
```

---

### Appendix C: Complete Lambda Function — `report_processor.py`

```python
"""
============================================================
AWS Lambda Function — Report Processor
Triggered by: Amazon EventBridge (scheduled rule)
Purpose: Process pending reports in RDS, update status
============================================================
"""

import json
import logging
import os
from datetime import datetime

import pymysql

# ============================================================
# Configure Logging
# ============================================================
logger = logging.getLogger()
logger.setLevel(logging.INFO)

# ============================================================
# Database Configuration (from Environment Variables)
# ============================================================
DB_HOST     = os.environ.get('DB_HOST', 'localhost')
DB_PORT     = int(os.environ.get('DB_PORT', 3306))
DB_USER     = os.environ.get('DB_USER', 'admin')
DB_PASSWORD = os.environ.get('DB_PASSWORD', '')
DB_NAME     = os.environ.get('DB_NAME', 'team_report_db')


def get_db_connection():
    """
    Establish a connection to the Amazon RDS MySQL database.
    Connection is created per invocation (Lambda best practice for
    short-lived functions with scheduled triggers).
    """
    try:
        connection = pymysql.connect(
            host=DB_HOST,
            port=DB_PORT,
            user=DB_USER,
            password=DB_PASSWORD,
            database=DB_NAME,
            connect_timeout=10,
            read_timeout=30,
            write_timeout=30,
            cursorclass=pymysql.cursors.DictCursor,
            autocommit=False
        )
        logger.info(f"Connected to RDS MySQL at {DB_HOST}")
        return connection
    except pymysql.MySQLError as e:
        logger.error(f"Failed to connect to RDS: {e}")
        raise


def process_single_report(cursor, report):
    """
    Process a single report:
    1. Update status to 'processing'
    2. Simulate processing (word count estimation, validation)
    3. Update status to 'processed' with metadata
    """
    report_id = report['report_id']
    file_name = report['file_name']
    file_size = report['file_size_bytes'] or 0

    logger.info(f"Processing report #{report_id}: '{report['title']}'")

    # Step 1: Mark as 'processing'
    cursor.execute(
        "UPDATE reports SET status = 'processing', updated_at = NOW() "
        "WHERE report_id = %s",
        (report_id,)
    )

    # Step 2: Estimate word count based on file size
    # (rough estimate: ~6 bytes per word for PDFs)
    estimated_word_count = max(100, file_size // 6)

    # Step 3: Estimate page count (~250 words per page)
    estimated_page_count = max(1, estimated_word_count // 250)

    # Step 4: Mark as 'processed' with metadata
    cursor.execute("""
        UPDATE reports
        SET status       = 'processed',
            word_count   = %s,
            page_count   = %s,
            processed_at = NOW(),
            updated_at   = NOW()
        WHERE report_id  = %s
    """, (estimated_word_count, estimated_page_count, report_id))

    logger.info(
        f"  Report #{report_id} processed — "
        f"~{estimated_word_count} words, ~{estimated_page_count} pages"
    )
    return True


def lambda_handler(event, context):
    """
    Main Lambda handler — triggered by EventBridge scheduled rule.

    Event Example (from EventBridge):
    {
        "source": "aws.events",
        "detail-type": "Scheduled Event",
        "detail": {}
    }

    Returns:
        dict: Processing summary with counts
    """
    logger.info("=" * 60)
    logger.info("Report Processor Lambda — Execution Started")
    logger.info(f"   Trigger: {event.get('source', 'manual')}")
    logger.info(f"   Time:    {datetime.utcnow().isoformat()}Z")
    logger.info("=" * 60)

    connection = None
    processed_count = 0
    failed_count = 0
    total_pending = 0

    try:
        # Connect to RDS
        connection = get_db_connection()

        with connection.cursor() as cursor:
            # Fetch all reports with status = 'pending'
            cursor.execute("""
                SELECT r.report_id, r.title, r.file_name, r.file_size_bytes,
                       r.s3_bucket, r.s3_key, r.employee_id, r.team_id,
                       CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
                       t.team_name
                FROM reports r
                JOIN employees e ON r.employee_id = e.employee_id
                JOIN teams t ON r.team_id = t.team_id
                WHERE r.status = 'pending'
                ORDER BY r.created_at ASC
            """)
            pending_reports = cursor.fetchall()
            total_pending = len(pending_reports)

            logger.info(f"Found {total_pending} pending report(s)")

            if total_pending == 0:
                logger.info("No pending reports. Exiting.")
                return {
                    'statusCode': 200,
                    'body': json.dumps({
                        'message': 'No pending reports to process',
                        'processed': 0,
                        'failed': 0,
                        'total_pending': 0
                    })
                }

            # Process each pending report
            for report in pending_reports:
                try:
                    success = process_single_report(cursor, report)
                    if success:
                        processed_count += 1
                except Exception as e:
                    failed_count += 1
                    logger.error(
                        f"  Failed to process report "
                        f"#{report['report_id']}: {e}"
                    )
                    # Mark as 'failed' so it doesn't block future runs
                    try:
                        cursor.execute(
                            "UPDATE reports SET status = 'failed', "
                            "updated_at = NOW() WHERE report_id = %s",
                            (report['report_id'],)
                        )
                    except Exception:
                        pass

            # Commit all changes
            connection.commit()

        # Summary
        summary = {
            'message':       'Report processing complete',
            'total_pending': total_pending,
            'processed':     processed_count,
            'failed':        failed_count,
            'timestamp':     datetime.utcnow().isoformat() + 'Z'
        }

        logger.info("=" * 60)
        logger.info(f"Processing Summary:")
        logger.info(f"   Total Pending:  {total_pending}")
        logger.info(f"   Processed:      {processed_count}")
        logger.info(f"   Failed:         {failed_count}")
        logger.info("=" * 60)

        return {
            'statusCode': 200,
            'body': json.dumps(summary)
        }

    except pymysql.MySQLError as e:
        logger.error(f"Database error: {e}")
        if connection:
            connection.rollback()
        return {
            'statusCode': 500,
            'body': json.dumps({
                'error': 'Database error occurred',
                'details': str(e)
            })
        }

    except Exception as e:
        logger.error(f"Unexpected error: {e}")
        return {
            'statusCode': 500,
            'body': json.dumps({
                'error': 'Unexpected error occurred',
                'details': str(e)
            })
        }

    finally:
        if connection and connection.open:
            connection.close()
            logger.info("Database connection closed")


# ============================================================
# For local testing
# ============================================================
if __name__ == '__main__':
    # Simulate EventBridge event
    test_event = {
        'source': 'local-test',
        'detail-type': 'Manual Test',
        'detail': {}
    }
    result = lambda_handler(test_event, None)
    print(json.dumps(result, indent=2))
```

---

### Appendix D: EventBridge Rule JSON Configuration

```json
{
    "Name": "process-reports-hourly",
    "Description": "Triggers Lambda function to process pending reports every hour",
    "ScheduleExpression": "cron(0 * * * ? *)",
    "State": "ENABLED",
    "Targets": [
        {
            "Arn": "arn:aws:lambda:ap-south-1:123456789012:function:processReports",
            "Id": "processReportsTarget",
            "Input": "{}"
        }
    ],
    "EventBusName": "default",
    "Tags": [
        {
            "Key": "Project",
            "Value": "TeamReportManagement"
        },
        {
            "Key": "Environment",
            "Value": "Production"
        }
    ]
}
```

**Cron Expression Breakdown:**

| Field | Value | Meaning |
|-------|-------|---------|
| Minutes | `0` | At minute 0 (top of the hour) |
| Hours | `*` | Every hour |
| Day of month | `*` | Every day |
| Month | `*` | Every month |
| Day of week | `?` | Any day of the week (no specific day) |

This schedule triggers the Lambda function at 00:00, 01:00, 02:00, ..., 23:00 UTC every day.

---

### Appendix E: Database Configuration — `config/db.js`

```javascript
// ============================================================
// Database Configuration — Amazon RDS MySQL Connection
// ============================================================
const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
    host:               process.env.DB_HOST,
    port:               parseInt(process.env.DB_PORT) || 3306,
    user:               process.env.DB_USER,
    password:           process.env.DB_PASSWORD,
    database:           process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit:    10,
    queueLimit:         0,
    enableKeepAlive:    true,
    keepAliveInitialDelay: 0
});

// Test connection on startup
pool.getConnection()
    .then(conn => {
        console.log('Connected to Amazon RDS MySQL successfully');
        conn.release();
    })
    .catch(err => {
        console.error('Failed to connect to RDS MySQL:', err.message);
    });

module.exports = pool;
```

---

### Appendix F: `package.json` — Node.js Dependencies

```json
{
    "name": "team-report-management-api",
    "version": "1.0.0",
    "description": "Backend API for Team Report Management System on AWS",
    "main": "server.js",
    "scripts": {
        "start": "node server.js",
        "dev": "nodemon server.js"
    },
    "dependencies": {
        "express": "^4.18.2",
        "mysql2": "^3.6.5",
        "multer": "^1.4.5-lts.1",
        "@aws-sdk/client-s3": "^3.450.0",
        "@aws-sdk/s3-request-presigner": "^3.450.0",
        "cors": "^2.8.5",
        "dotenv": "^16.3.1",
        "morgan": "^1.10.0",
        "uuid": "^9.0.0"
    },
    "devDependencies": {
        "nodemon": "^3.0.2"
    }
}
```

---

*End of Report*
