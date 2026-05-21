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
| **GitHub**             | https://github.com/Anish9065/team-report-management-aws |

---

## 1. Introduction

The Team Report Management System is a cloud-native application deployed on Amazon Web Services (AWS) that enables employees — who may belong to multiple cross-functional teams — to upload, store, and track reports through a centralized platform. The system addresses the challenge of fragmented report management in modern organizations by combining relational database storage, scalable object storage, serverless automation, and load-balanced compute into a cohesive architecture.

**Objectives:** (1) Model many-to-many employee-team relationships using a junction table, (2) Store report files in S3 with metadata in RDS MySQL, (3) Automate report processing via Lambda + EventBridge, (4) Expose APIs through EC2 behind an Application Load Balancer, and (5) Enforce security using VPC isolation and least-privilege security groups.

---

## 2. System Architecture

The system follows a three-tier architecture deployed across AWS managed services:

- **Presentation Tier:** Static HTML/CSS/JS dashboard served from EC2, accessed via the ALB.
- **Application Tier:** Node.js/Express REST API on EC2 instances in private subnets, behind an internet-facing ALB.
- **Data Tier:** Amazon RDS (MySQL 8.0) for structured metadata; Amazon S3 for report file storage.
- **Processing Tier:** AWS Lambda (Python 3.12) triggered hourly by Amazon EventBridge to process pending reports.

**Architecture Flow:**

```
User → Internet Gateway → ALB (Public Subnet) → EC2/Node.js (Private Subnet) → RDS MySQL + S3
                                                  EventBridge → Lambda → RDS MySQL
```

| AWS Service       | Purpose                                              |
|--------------------|------------------------------------------------------|
| Amazon VPC         | Network isolation with public & private subnets      |
| Amazon EC2         | Hosts Node.js REST API backend                       |
| Amazon RDS (MySQL) | Stores employees, teams, reports metadata            |
| Amazon S3          | Object storage for uploaded report files             |
| AWS Lambda         | Serverless scheduled report processing (Python)      |
| Amazon EventBridge | Triggers Lambda every hour via cron rule             |
| Application Load Balancer | Distributes traffic across EC2 instances      |

---

## 3. Database Design

The core design challenge is the **many-to-many relationship** between employees and teams — one employee can belong to multiple teams, and one team can have multiple employees. This is resolved using a **junction table** (`employee_teams`).

**ER Diagram:**

```
EMPLOYEES (1) ──── (M) EMPLOYEE_TEAMS (M) ──── (1) TEAMS
    │                                                
    └──── (1) ──── (M) REPORTS (M) ──── (1) ────┘
```

**Table Descriptions:**

| Table | Key Columns | Purpose |
|-------|-------------|---------|
| `employees` | employee_id (PK), first_name, last_name, email, designation, department | Stores employee information |
| `teams` | team_id (PK), team_name, description | Stores team information |
| `employee_teams` | employee_id (PK, FK), team_id (PK, FK), role_in_team | **Junction table** — resolves M:N relationship |
| `reports` | report_id (PK), title, employee_id (FK), team_id (FK), s3_bucket, s3_key, status | Report metadata; files stored in S3 |

**Many-to-Many Example:** Employee "Amit Sharma" belongs to both "Cloud Infrastructure" and "Backend Development" teams. Employee "Sneha Gupta" belongs to "Cloud Infrastructure" and "DevOps". This is represented by multiple rows in the junction table with the same `employee_id` but different `team_id` values.

**Sample Query — Find all teams for an employee:**
```sql
SELECT e.first_name, e.last_name, t.team_name, et.role_in_team
FROM employees e
JOIN employee_teams et ON e.employee_id = et.employee_id
JOIN teams t ON et.team_id = t.team_id
WHERE e.employee_id = 1;
```

---

## 4. AWS Services Configuration

### 4.1 VPC & Networking
A VPC (`10.0.0.0/16`) was created with 2 public subnets (for ALB, NAT Gateway) and 2 private subnets (for EC2, RDS, Lambda) across two Availability Zones. An Internet Gateway handles inbound traffic, while a NAT Gateway provides outbound internet access for private resources. Four security groups enforce least-privilege access: `alb-sg` (HTTP/HTTPS from internet), `ec2-app-sg` (port 3000 from ALB only), `rds-sg` (port 3306 from EC2 and Lambda only), and `lambda-sg` (outbound to RDS and HTTPS).

### 4.2 Amazon RDS
A MySQL 8.0 `db.t3.micro` instance was launched in private subnets with the `rds-sg` security group. Public access was disabled. The `schema.sql` file was executed to create all four tables with foreign keys, indexes, and seed data (8 employees, 5 teams, 15 team assignments, 5 sample reports).

### 4.3 Amazon S3
A bucket (`team-reports-bucket`) was created with versioning enabled, all public access blocked, and SSE-S3 encryption. Files are organized as `reports/{team_id}/{timestamp}-{uuid}.pdf`. An IAM policy grants `s3:PutObject` and `s3:GetObject` to the EC2 and Lambda roles only.

### 4.4 Amazon EC2 & ALB
An Ubuntu 22.04 `t2.micro` instance was launched in a private subnet. Node.js, PM2 (process manager), and the Express.js application were installed. A Target Group (`team-api-tg`) was created with health check path `/api/health` on port 3000. An internet-facing ALB (`team-report-alb`) was placed in both public subnets, forwarding HTTP:80 traffic to the target group.

### 4.5 AWS Lambda & EventBridge
A Python 3.12 Lambda function (`processReports`) was deployed in private subnets with the `lambda-sg` security group. A PyMySQL Lambda Layer provides database connectivity. The function queries RDS for pending reports, estimates word/page counts, and updates status to "processed". An EventBridge scheduled rule (`cron(0 * * * ? *)`) triggers the function every hour automatically.

---

## 5. Implementation Details

### Backend API (Node.js + Express)
The REST API provides the following endpoints:

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check for ALB target group |
| GET | `/api/employees` | List all employees with team associations |
| POST | `/api/employees` | Create new employee |
| GET | `/api/teams` | List all teams with member count |
| GET | `/api/teams/:id/members` | Get members of a specific team |
| POST | `/api/reports/upload` | Upload file to S3 + save metadata to RDS |
| GET | `/api/reports` | List all reports with status |
| GET | `/api/dashboard/stats` | Aggregated dashboard statistics |

File uploads use `multer` for multipart parsing and `@aws-sdk/client-s3` for S3 uploads. The `mysql2` library provides connection pooling to RDS.

### Lambda Function (Python)
The scheduled Lambda function connects to RDS, fetches all reports with `status = 'pending'`, processes each (estimating word count from file size), updates status to `'processed'`, and logs results to CloudWatch.

### Frontend Dashboard
A responsive HTML/CSS/JS dashboard with five sections: Dashboard (stats + architecture overview), Employees, Teams, Reports, and Upload. Features include drag-and-drop file upload, status filtering, search, animated stats, and a modern dark theme.

---

## 6. Testing & Results

API endpoints were tested using curl commands. Sample test:
```bash
curl http://<ALB-DNS>/api/employees    # Returns 8 employees with team associations
curl http://<ALB-DNS>/api/reports      # Returns 5 reports with status
curl http://<ALB-DNS>/api/health       # Returns {"status": "healthy"}
```

Lambda was tested via AWS Console "Test" with a sample EventBridge event. Output confirmed 4 pending reports were processed with estimated word/page counts and status updated to "processed" in RDS.

---

## 7. Conclusion

The Team Report Management System successfully demonstrates the integration of seven AWS services into a cohesive cloud architecture. Key achievements include: (1) proper modelling of many-to-many relationships via a junction table, (2) separation of file storage (S3) and metadata (RDS), (3) automated serverless processing using Lambda + EventBridge, and (4) secure, load-balanced API exposure.

**Future Enhancements:** User authentication via Amazon Cognito, Auto Scaling Groups for EC2, CI/CD pipeline with CodePipeline, SNS notifications on report processing, and CloudWatch dashboards for monitoring.

---

## References

1. AWS Documentation — Amazon VPC, EC2, RDS, S3, Lambda, EventBridge, ALB
2. Express.js Documentation — https://expressjs.com
3. MySQL 8.0 Reference Manual — https://dev.mysql.com/doc
4. AWS SDK for JavaScript v3 — https://docs.aws.amazon.com/AWSJavaScriptSDK/v3
5. PyMySQL Documentation — https://pymysql.readthedocs.io
