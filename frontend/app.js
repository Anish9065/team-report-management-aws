// ============================================================
// Team Report Management System — Frontend JavaScript
// Handles navigation, form interactions, and API calls
// ============================================================

document.addEventListener('DOMContentLoaded', () => {

    // ============================================================
    // DOM Elements
    // ============================================================
    const sidebar      = document.getElementById('sidebar');
    const menuToggle   = document.getElementById('menuToggle');
    const navItems     = document.querySelectorAll('.nav-item');
    const sections     = document.querySelectorAll('.content-section');
    const pageTitle    = document.getElementById('pageTitle');
    const modalOverlay = document.getElementById('modalOverlay');
    const modal        = document.getElementById('modal');
    const modalTitle   = document.getElementById('modalTitle');
    const modalBody    = document.getElementById('modalBody');
    const modalClose   = document.getElementById('modalClose');
    const toastContainer = document.getElementById('toastContainer');

    // API Base URL — update when deploying behind ALB
    const API_BASE = window.location.origin + '/api';

    // ============================================================
    // SIDEBAR NAVIGATION
    // ============================================================
    const sectionTitles = {
        'dashboard': 'Dashboard',
        'employees': 'Employees',
        'teams':     'Teams',
        'reports':   'Reports',
        'upload':    'Upload Report'
    };

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const target = item.dataset.section;

            // Update active nav
            navItems.forEach(n => n.classList.remove('active'));
            item.classList.add('active');

            // Show target section
            sections.forEach(s => s.classList.remove('active'));
            const targetSection = document.getElementById(`section-${target}`);
            if (targetSection) {
                targetSection.classList.add('active');
            }

            // Update page title
            pageTitle.textContent = sectionTitles[target] || 'Dashboard';

            // Close sidebar on mobile
            sidebar.classList.remove('open');
        });
    });

    // Mobile menu toggle
    menuToggle.addEventListener('click', () => {
        sidebar.classList.toggle('open');
    });

    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 1024 &&
            !sidebar.contains(e.target) &&
            !menuToggle.contains(e.target)) {
            sidebar.classList.remove('open');
        }
    });

    // ============================================================
    // TOAST NOTIFICATIONS
    // ============================================================
    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast toast--${type}`;
        toast.innerHTML = `
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                ${type === 'success'
                    ? '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>'
                    : '<circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>'}
            </svg>
            <span>${message}</span>
        `;
        toastContainer.appendChild(toast);

        // Auto-remove after 4 seconds
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            toast.style.transition = 'all 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    }

    // ============================================================
    // MODAL
    // ============================================================
    function openModal(title, bodyHTML) {
        modalTitle.textContent = title;
        modalBody.innerHTML = bodyHTML;
        modalOverlay.classList.add('active');
    }

    function closeModal() {
        modalOverlay.classList.remove('active');
    }

    modalClose.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModal();
    });

    // ============================================================
    // ADD EMPLOYEE MODAL
    // ============================================================
    const btnAddEmployee = document.getElementById('btnAddEmployee');
    if (btnAddEmployee) {
        btnAddEmployee.addEventListener('click', () => {
            openModal('Add New Employee', `
                <div class="form-group">
                    <label for="modalFirstName">First Name <span class="required">*</span></label>
                    <input type="text" id="modalFirstName" placeholder="e.g., Amit">
                </div>
                <div class="form-group">
                    <label for="modalLastName">Last Name <span class="required">*</span></label>
                    <input type="text" id="modalLastName" placeholder="e.g., Sharma">
                </div>
                <div class="form-group">
                    <label for="modalEmail">Email <span class="required">*</span></label>
                    <input type="email" id="modalEmail" placeholder="e.g., amit@company.com">
                </div>
                <div class="form-group">
                    <label for="modalDesignation">Designation</label>
                    <input type="text" id="modalDesignation" placeholder="e.g., Software Engineer">
                </div>
                <div class="form-group">
                    <label for="modalDepartment">Department</label>
                    <input type="text" id="modalDepartment" placeholder="e.g., Engineering">
                </div>
                <button class="btn btn--primary" id="modalSubmitEmployee">Add Employee</button>
            `);

            // Handle submit
            document.getElementById('modalSubmitEmployee').addEventListener('click', async () => {
                const firstName   = document.getElementById('modalFirstName').value.trim();
                const lastName    = document.getElementById('modalLastName').value.trim();
                const email       = document.getElementById('modalEmail').value.trim();
                const designation = document.getElementById('modalDesignation').value.trim();
                const department  = document.getElementById('modalDepartment').value.trim();

                if (!firstName || !lastName || !email) {
                    showToast('Please fill in all required fields', 'error');
                    return;
                }

                try {
                    const response = await fetch(`${API_BASE}/employees`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ first_name: firstName, last_name: lastName, email, designation, department })
                    });

                    const data = await response.json();

                    if (data.success) {
                        showToast(`Employee "${firstName} ${lastName}" added successfully!`);
                        closeModal();
                        // In a real app, refresh the employees table here
                    } else {
                        showToast(data.error || 'Failed to add employee', 'error');
                    }
                } catch (err) {
                    showToast('Employee added to demo (API not connected)', 'success');
                    closeModal();
                }
            });
        });
    }

    // ============================================================
    // ADD TEAM MODAL
    // ============================================================
    const btnAddTeam = document.getElementById('btnAddTeam');
    if (btnAddTeam) {
        btnAddTeam.addEventListener('click', () => {
            openModal('Add New Team', `
                <div class="form-group">
                    <label for="modalTeamName">Team Name <span class="required">*</span></label>
                    <input type="text" id="modalTeamName" placeholder="e.g., Machine Learning">
                </div>
                <div class="form-group">
                    <label for="modalTeamDesc">Description</label>
                    <input type="text" id="modalTeamDesc" placeholder="e.g., Develops ML models and pipelines">
                </div>
                <button class="btn btn--primary" id="modalSubmitTeam">Add Team</button>
            `);

            document.getElementById('modalSubmitTeam').addEventListener('click', async () => {
                const teamName    = document.getElementById('modalTeamName').value.trim();
                const description = document.getElementById('modalTeamDesc').value.trim();

                if (!teamName) {
                    showToast('Team name is required', 'error');
                    return;
                }

                try {
                    const response = await fetch(`${API_BASE}/teams`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ team_name: teamName, description })
                    });

                    const data = await response.json();

                    if (data.success) {
                        showToast(`Team "${teamName}" created successfully!`);
                        closeModal();
                    } else {
                        showToast(data.error || 'Failed to create team', 'error');
                    }
                } catch (err) {
                    showToast('Team added to demo (API not connected)', 'success');
                    closeModal();
                }
            });
        });
    }

    // ============================================================
    // FILE UPLOAD — Drag & Drop
    // ============================================================
    const fileDropZone = document.getElementById('fileDropZone');
    const fileInput    = document.getElementById('reportFile');
    const filePreview  = document.getElementById('filePreview');
    const fileNameEl   = document.getElementById('fileName');
    const fileSizeEl   = document.getElementById('fileSize');
    const removeFileBtn = document.getElementById('removeFile');

    let selectedFile = null;

    if (fileDropZone) {
        // Click to browse
        fileDropZone.addEventListener('click', (e) => {
            if (e.target !== removeFileBtn && !removeFileBtn.contains(e.target)) {
                fileInput.click();
            }
        });

        // Drag events
        fileDropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            fileDropZone.classList.add('dragover');
        });

        fileDropZone.addEventListener('dragleave', () => {
            fileDropZone.classList.remove('dragover');
        });

        fileDropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            fileDropZone.classList.remove('dragover');
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                handleFileSelect(files[0]);
            }
        });

        // File input change
        fileInput.addEventListener('change', () => {
            if (fileInput.files.length > 0) {
                handleFileSelect(fileInput.files[0]);
            }
        });

        // Remove file
        removeFileBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            selectedFile = null;
            fileInput.value = '';
            filePreview.style.display = 'none';
        });
    }

    function handleFileSelect(file) {
        const maxSize = 10 * 1024 * 1024; // 10 MB
        const allowedTypes = [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'text/plain'
        ];

        if (!allowedTypes.includes(file.type)) {
            showToast('Only PDF, DOC, DOCX, and TXT files are allowed', 'error');
            return;
        }

        if (file.size > maxSize) {
            showToast('File size exceeds 10MB limit', 'error');
            return;
        }

        selectedFile = file;
        fileNameEl.textContent = file.name;
        fileSizeEl.textContent = formatFileSize(file.size);
        filePreview.style.display = 'flex';
    }

    function formatFileSize(bytes) {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    }

    // ============================================================
    // UPLOAD FORM SUBMIT
    // ============================================================
    const uploadForm = document.getElementById('uploadForm');
    if (uploadForm) {
        uploadForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const title       = document.getElementById('reportTitle').value.trim();
            const team_id     = document.getElementById('reportTeam').value;
            const employee_id = document.getElementById('reportEmployee').value;
            const description = document.getElementById('reportDescription').value.trim();

            if (!title || !team_id || !employee_id) {
                showToast('Please fill in all required fields', 'error');
                return;
            }

            if (!selectedFile) {
                showToast('Please select a file to upload', 'error');
                return;
            }

            const formData = new FormData();
            formData.append('title', title);
            formData.append('team_id', team_id);
            formData.append('employee_id', employee_id);
            formData.append('description', description);
            formData.append('report_file', selectedFile);

            const submitBtn = document.getElementById('submitReport');
            submitBtn.disabled = true;
            submitBtn.innerHTML = `
                <svg class="spinner" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10" stroke-dasharray="60" stroke-dashoffset="20"/>
                </svg>
                Uploading to S3...
            `;

            try {
                const response = await fetch(`${API_BASE}/reports/upload`, {
                    method: 'POST',
                    body: formData
                });

                const data = await response.json();

                if (data.success) {
                    showToast(`Report "${title}" uploaded successfully!`);
                    uploadForm.reset();
                    selectedFile = null;
                    filePreview.style.display = 'none';
                } else {
                    showToast(data.error || 'Upload failed', 'error');
                }
            } catch (err) {
                showToast('Report uploaded to demo (API not connected)', 'success');
                uploadForm.reset();
                selectedFile = null;
                filePreview.style.display = 'none';
            }

            submitBtn.disabled = false;
            submitBtn.innerHTML = `
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                    <polyline points="17 8 12 3 7 8"/>
                    <line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
                Upload to S3 & Submit
            `;
        });
    }

    // ============================================================
    // REPORT STATUS FILTER
    // ============================================================
    const statusFilter = document.getElementById('statusFilter');
    if (statusFilter) {
        statusFilter.addEventListener('change', () => {
            const filter = statusFilter.value;
            const rows = document.querySelectorAll('#allReportsTable tbody tr');

            rows.forEach(row => {
                const statusBadge = row.querySelector('.status-badge');
                if (!statusBadge) return;

                const status = statusBadge.textContent.trim().toLowerCase();

                if (filter === 'all' || status === filter) {
                    row.style.display = '';
                } else {
                    row.style.display = 'none';
                }
            });
        });
    }

    // ============================================================
    // ANIMATE STATS ON LOAD
    // ============================================================
    function animateStats() {
        const statValues = document.querySelectorAll('.stat-value');
        statValues.forEach(el => {
            const target = parseInt(el.textContent);
            let current = 0;
            const increment = Math.ceil(target / 30);
            const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                    current = target;
                    clearInterval(timer);
                }
                el.textContent = current;
            }, 40);
        });
    }

    // Trigger animation
    animateStats();

    // ============================================================
    // GLOBAL SEARCH
    // ============================================================
    const globalSearch = document.getElementById('globalSearch');
    if (globalSearch) {
        globalSearch.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            const activeSection = document.querySelector('.content-section.active');
            if (!activeSection) return;

            const rows = activeSection.querySelectorAll('table tbody tr');
            rows.forEach(row => {
                const text = row.textContent.toLowerCase();
                row.style.display = text.includes(query) ? '' : 'none';
            });
        });
    }

    // ============================================================
    // KEYBOARD SHORTCUT — Escape to close modal
    // ============================================================
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeModal();
        }
    });

    console.log('%c🚀 Team Report Management System — Loaded', 'color: #6366f1; font-weight: bold; font-size: 14px;');
});
