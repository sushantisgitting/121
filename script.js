document.addEventListener('DOMContentLoaded', () => {

    // Test login bypass
    const testLoginBtn = document.getElementById('test-login-btn');
    if (testLoginBtn) {
        testLoginBtn.addEventListener('click', () => {
            loginUser({ name: "Demo User", email: "demo@example.com" });
        });
    }

    setupDataBinding();

    const dlBtn = document.getElementById('download-pdf');
    if (dlBtn) {
        dlBtn.addEventListener('click', generatePDF);
    }
});

// Google Accounts ID Callback
function handleCredentialResponse(response) {
    if (response.credential) {
        // Decode JWT payload (base64url decoding)
        const base64Url = response.credential.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function (c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));

        const payload = JSON.parse(jsonPayload);

        loginUser({
            name: payload.name,
            email: payload.email,
        });
    }
}

function loginUser(user) {
    // Hide landing, show app
    document.getElementById('landing-page').classList.remove('active');
    document.getElementById('app-workspace').classList.add('active');

    // Set greeting
    document.getElementById('user-greeting').innerText = `Hello, ${user.name}`;

    // Pre-fill some info
    document.getElementById('input-name').value = user.name;
    document.getElementById('input-email').value = user.email;

    // Trigger update
    updatePreview('input-name', 'preview-name');
    updatePreview('input-email', 'preview-email');
}

// Data Binding Setup
function setupDataBinding() {
    const fieldMap = {
        'input-name': 'preview-name',
        'input-email': 'preview-email',
        'input-phone': 'preview-phone',
        'input-linkedin': 'preview-linkedin',
        'input-summary': 'preview-summary',
        'input-university': 'preview-university',
        'input-degree': 'preview-degree',
        'input-grad-year': 'preview-grad-year',
        'input-skills': 'preview-skills',
        'input-exp-title': 'preview-exp-title',
        'input-exp-company': 'preview-exp-company',
        'input-proj-title': 'preview-proj-title'
    };

    // Standard text inputs
    for (const [inputId, previewId] of Object.entries(fieldMap)) {
        const inputEl = document.getElementById(inputId);
        if (inputEl) {
            inputEl.addEventListener('input', () => updatePreview(inputId, previewId));
        }
    }

    // List based textareas
    const listMap = {
        'input-exp-desc': 'preview-exp-desc',
        'input-proj-desc': 'preview-proj-desc'
    };

    for (const [inputId, previewId] of Object.entries(listMap)) {
        const inputEl = document.getElementById(inputId);
        if (inputEl) {
            inputEl.addEventListener('input', () => updateListPreview(inputId, previewId));
        }
    }
}

function updatePreview(inputId, previewId) {
    const val = document.getElementById(inputId).value;
    const preEl = document.getElementById(previewId);
    if (preEl) {
        // If empty, put a non-breaking space to keep layout
        preEl.innerText = val.trim() === '' ? '\u00A0' : val;
    }
}

function updateListPreview(inputId, previewId) {
    const val = document.getElementById(inputId).value;
    const preEl = document.getElementById(previewId);
    if (preEl) {
        preEl.innerHTML = '';
        const lines = val.split('\n');
        lines.forEach(line => {
            line = line.replace(/^-/, '').trim();
            if (line.length > 0) {
                const li = document.createElement('li');
                li.innerText = line;
                preEl.appendChild(li);
            }
        });

        if (preEl.children.length === 0) {
            preEl.innerHTML = '<li>\u00A0</li>'; // Empty placeholder
        }
    }
}

// Generate PDF
function generatePDF() {
    const element = document.getElementById('resume-document');
    const opt = {
        margin: 0,
        filename: 'Prepify_Resume.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
    };

    // New Promise-based usage:
    html2pdf().set(opt).from(element).save();
}
