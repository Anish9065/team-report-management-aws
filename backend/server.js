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
const { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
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
            return res.status(400).json({ success: false, error: 'first_name, last_name, and email are required' });
        }

        const [result] = await pool.query(
            'INSERT INTO employees (first_name, last_name, email, designation, department) VALUES (?, ?, ?, ?, ?)',
            [first_name, last_name, email, designation || null, department || null]
        );

        res.status(201).json({
            success: true,
            data: { employee_id: result.insertId, first_name, last_name, email, designation, department }
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ success: false, error: 'Employee with this email already exists' });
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
            return res.status(400).json({ success: false, error: 'team_name is required' });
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
            'INSERT INTO employee_teams (employee_id, team_id, role_in_team) VALUES (?, ?, ?)',
            [employee_id, team_id, role_in_team || 'Member']
        );

        res.status(201).json({ success: true, message: 'Employee assigned to team' });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ success: false, error: 'Employee is already in this team' });
        }
        console.error('Error assigning member:', error);
        res.status(500).json({ success: false, error: 'Failed to assign employee to team' });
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

// GET /api/reports/:id — Get specific report details
app.get('/api/reports/:id', async (req, res) => {
    try {
        const [reports] = await pool.query(`
            SELECT r.*, 
                   CONCAT(e.first_name, ' ', e.last_name) AS uploaded_by,
                   e.email AS uploader_email,
                   t.team_name
            FROM reports r
            JOIN employees e ON r.employee_id = e.employee_id
            JOIN teams t ON r.team_id = t.team_id
            WHERE r.report_id = ?
        `, [req.params.id]);

        if (reports.length === 0) {
            return res.status(404).json({ success: false, error: 'Report not found' });
        }

        res.json({ success: true, data: reports[0] });
    } catch (error) {
        console.error('Error fetching report:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch report' });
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
                'uploaded-by': employee_id.toString(),
                'team-id':     team_id.toString(),
                'original-name': file.originalname
            }
        };

        await s3Client.send(new PutObjectCommand(uploadParams));
        console.log(`✅ File uploaded to S3: s3://${S3_BUCKET}/${s3Key}`);

        // Save report metadata to RDS
        const [result] = await pool.query(
            `INSERT INTO reports (title, description, employee_id, team_id, 
                                  s3_bucket, s3_key, file_name, file_size_bytes, file_type, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
            [title, description || null, employee_id, team_id,
             S3_BUCKET, s3Key, file.originalname, file.size, file.mimetype]
        );

        res.status(201).json({
            success: true,
            data: {
                report_id:  result.insertId,
                title,
                file_name:  file.originalname,
                file_size:  file.size,
                s3_location: `s3://${S3_BUCKET}/${s3Key}`,
                status:     'pending'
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
        res.status(500).json({ success: false, error: 'Failed to generate download URL' });
    }
});

// GET /api/dashboard/stats — Dashboard statistics
app.get('/api/dashboard/stats', async (req, res) => {
    try {
        const [[{ total_employees }]] = await pool.query('SELECT COUNT(*) as total_employees FROM employees');
        const [[{ total_teams }]]     = await pool.query('SELECT COUNT(*) as total_teams FROM teams');
        const [[{ total_reports }]]   = await pool.query('SELECT COUNT(*) as total_reports FROM reports');
        const [[{ pending_reports }]] = await pool.query("SELECT COUNT(*) as pending_reports FROM reports WHERE status = 'pending'");
        const [[{ processed_reports }]] = await pool.query("SELECT COUNT(*) as processed_reports FROM reports WHERE status = 'processed'");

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
        res.status(500).json({ success: false, error: 'Failed to fetch dashboard stats' });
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
            return res.status(400).json({ success: false, error: 'File size exceeds 10MB limit' });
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
