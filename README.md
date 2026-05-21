# ☁️ Team Report Management System on AWS

> **Anish Kumar** | Registration No: **12326669** | Cloud Computing — May 2026

A full-stack cloud-native application deployed on **Amazon Web Services (AWS)** that enables employees (belonging to multiple teams) to upload, store, and track reports through a centralized platform.

---

## 🏗️ Architecture

```
                    ┌─────────────────────────────────┐
                    │         AWS Cloud (VPC)          │
                    │                                  │
  User ──→ Internet Gateway ──→ ALB (Public Subnet)   │
                    │              │                   │
                    │    ┌─────────▼──────────┐        │
                    │    │  EC2 (Node.js API)  │        │
                    │    │   Private Subnet    │        │
                    │    └───┬────────────┬────┘        │
                    │        │            │             │
                    │   ┌────▼────┐  ┌────▼────┐       │
                    │   │   RDS   │  │   S3    │       │
                    │   │ MySQL   │  │ Bucket  │       │
                    │   └────▲────┘  └─────────┘       │
                    │        │                         │
                    │   ┌────┴─────────────┐           │
                    │   │  Lambda (Python)  │◄── EventBridge (Hourly)
                    │   └──────────────────┘           │
                    └─────────────────────────────────┘
```

---

## 🛠️ AWS Services Used

| Service | Purpose |
|---------|---------|
| **Amazon VPC** | Network isolation — 2 public + 2 private subnets across 2 AZs |
| **Amazon EC2** | Hosts Node.js/Express REST API (Ubuntu 22.04, t2.micro) |
| **Amazon RDS** | MySQL 8.0 — stores employees, teams, reports metadata |
| **Amazon S3** | Object storage for uploaded report files (SSE-S3 encrypted) |
| **AWS Lambda** | Python 3.12 — serverless scheduled report processing |
| **Amazon EventBridge** | Cron rule triggers Lambda every hour |
| **Application Load Balancer** | Internet-facing, distributes traffic to EC2 |

---

## 📁 Project Structure

```
├── database/
│   └── schema.sql                   # MySQL schema + seed data (many-to-many)
│
├── backend/
│   ├── server.js                    # Express REST API (10 endpoints)
│   ├── config/db.js                 # RDS MySQL connection pool
│   ├── package.json                 # Node.js dependencies
│   └── .env.example                 # Environment variable template
│
├── lambda/
│   ├── report_processor.py          # Scheduled Lambda function
│   └── requirements.txt             # PyMySQL dependency
│
├── frontend/
│   ├── index.html                   # Dashboard UI
│   ├── styles.css                   # Dark theme + glassmorphism
│   └── app.js                       # Client-side JavaScript
│
├── infrastructure/
│   ├── vpc-setup.md                 # VPC & networking guide
│   ├── alb-setup.md                 # ALB + target group guide
│   └── eventbridge-rule.json        # Scheduled rule configuration
│
├── report/
│   ├── Team_Report_Management_System_Report.md     # Detailed report (2800+ lines)
│   ├── Team_Report_Management_System_Report.pdf    # PDF version (4 pages)
│   ├── Team_Report_Management_System_Report.docx   # Word version
│   └── Report_Short.md                             # Concise 4-page version
│
└── README.md
```

---

## 🗄️ Database Design

### Many-to-Many Relationship

An employee can belong to **multiple teams**, and a team can have **multiple employees** — modelled through a **junction table**.

```
EMPLOYEES (1) ──── (M) EMPLOYEE_TEAMS (M) ──── (1) TEAMS
      │                                              │
      └──────── (1) ──── (M) REPORTS (M) ──── (1) ──┘
```

| Table | Description |
|-------|-------------|
| `employees` | Employee info (name, email, designation, department) |
| `teams` | Team info (name, description) |
| `employee_teams` | **Junction table** — composite PK (employee_id, team_id) |
| `reports` | Report metadata + S3 reference + processing status |

### Seed Data
- **8 employees** across 5 departments
- **5 teams** (Cloud Infrastructure, Data Analytics, Backend Dev, Frontend Dev, DevOps)
- **15 team assignments** (employees belonging to multiple teams)
- **5 sample reports** with various statuses

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check (for ALB) |
| `GET` | `/api/employees` | List all employees with teams |
| `POST` | `/api/employees` | Create new employee |
| `GET` | `/api/teams` | List all teams with member count |
| `POST` | `/api/teams` | Create new team |
| `GET` | `/api/teams/:id/members` | Get team members |
| `POST` | `/api/reports/upload` | Upload report (S3 + RDS) |
| `GET` | `/api/reports` | List all reports |
| `GET` | `/api/reports/:id` | Get specific report |
| `GET` | `/api/dashboard/stats` | Dashboard statistics |

---

## 🚀 Quick Start (Local Development)

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/team-report-management-aws.git
cd team-report-management-aws

# 2. Setup backend
cd backend
cp .env.example .env       # Edit with your RDS credentials
npm install
npm run dev

# 3. Open browser
# Visit http://localhost:3000
```

---

## 🔒 Security

- **VPC Isolation**: RDS, EC2, Lambda in private subnets (no direct internet access)
- **Security Groups**: Least-privilege — EC2 only accepts traffic from ALB, RDS only from EC2/Lambda
- **S3 Encryption**: SSE-S3 server-side encryption + blocked public access
- **IAM Roles**: Separate roles for EC2, Lambda with minimal permissions

---

## 📊 Deployment Steps

1. **Create VPC** → Follow [`infrastructure/vpc-setup.md`](infrastructure/vpc-setup.md)
2. **Launch RDS** → MySQL 8.0 in private subnet → Run [`database/schema.sql`](database/schema.sql)
3. **Create S3 Bucket** → Enable versioning + encryption
4. **Launch EC2** → Ubuntu 22.04 → Install Node.js → Deploy backend
5. **Setup ALB** → Follow [`infrastructure/alb-setup.md`](infrastructure/alb-setup.md)
6. **Deploy Lambda** → Upload [`lambda/report_processor.py`](lambda/report_processor.py) + PyMySQL layer
7. **Create EventBridge Rule** → Hourly cron trigger for Lambda

---

## 👤 Author

**Anish Kumar**
- Registration No: 12326669
- Course: Cloud Computing
- Date: May 2026

---

## 📝 License

This project is for educational purposes as part of a Cloud Computing course assignment.
