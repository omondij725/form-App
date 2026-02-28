// Application state
let currentUser = null;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    // Load user from localStorage if exists
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showDashboard();
    }

    // Form submission handlers
    document.getElementById('loginFormElement').addEventListener('submit', handleLogin);
    document.getElementById('registerFormElement').addEventListener('submit', handleRegister);
});

// Toggle between login and register forms
function toggleForm(event) {
    event.preventDefault();
    document.getElementById('loginForm').classList.toggle('hidden');
    document.getElementById('registerForm').classList.toggle('hidden');
}

// Handle login
function handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    // Validation
    if (!email || !password) {
        showAlert('❌ Please fill in all fields', 'error');
        return;
    }

    // Get users from localStorage
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.email === email);

    if (!user) {
        showAlert('❌ User not found. Please register first.', 'error');
        return;
    }

    if (user.password !== password) {
        showAlert('❌ Incorrect password.', 'error');
        return;
    }

    // Login successful - Show personalized message
    currentUser = {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        loginDate: new Date().toLocaleString()
    };

    localStorage.setItem('currentUser', JSON.stringify(currentUser));

    // Show success message with user's name
    showAlert(`✅ Welcome back, ${currentUser.fullName}! You have successfully logged in.`, 'success');

    // Show modal confirmation
    showSuccessModal('LOGIN', currentUser.fullName, currentUser.email);

    setTimeout(() => {
        showDashboard();
    }, 2500);
}

// Handle registration
function handleRegister(e) {
    e.preventDefault();

    const fullName = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;

    // Validation
    if (!fullName || !email || !password || !confirmPassword) {
        showAlert('❌ Please fill in all fields', 'error');
        return;
    }

    if (password.length < 6) {
        showAlert('❌ Password must be at least 6 characters long', 'error');
        return;
    }

    if (password !== confirmPassword) {
        showAlert('❌ Passwords do not match', 'error');
        return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showAlert('❌ Please enter a valid email', 'error');
        return;
    }

    // Get existing users
    let users = JSON.parse(localStorage.getItem('users')) || [];

    // Check if user already exists
    if (users.find(u => u.email === email)) {
        showAlert('❌ Email already registered. Please login.', 'error');
        return;
    }

    // Create new user
    const newUser = {
        id: Date.now(),
        fullName,
        email,
        password,
        registrationDate: new Date().toLocaleString()
    };

    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    // Show success message with user's name
    showAlert(`✅ Congratulations, ${fullName}! Your account has been created successfully!`, 'success');

    // Show modal confirmation
    showSuccessModal('REGISTRATION', fullName, email);

    // Clear form
    document.getElementById('registerFormElement').reset();

    // Switch to login form
    setTimeout(() => {
        document.getElementById('registerForm').classList.add('hidden');
        document.getElementById('loginForm').classList.remove('hidden');
        document.getElementById('loginEmail').focus();
    }, 2500);
}

// Show success modal
function showSuccessModal(action, fullName, email) {
    // Create modal element
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content success-modal">
            <div class="modal-icon">
                <span class="checkmark">✓</span>
            </div>
            <h3>${action} Successful!</h3>
            <div class="modal-details">
                <p><strong>Name:</strong> <span class="credential">${fullName}</span></p>
                <p><strong>Email:</strong> <span class="credential">${email}</span></p>
                <p class="timestamp"><small>Timestamp: ${new Date().toLocaleString()}</small></p>
            </div>
            <p class="modal-message">
                ${action === 'LOGIN' 
                    ? `Welcome back, ${fullName}! You are now logged in.` 
                    : `Welcome, ${fullName}! Your account is ready to use.`}
            </p>
            <button class="modal-close-btn" onclick="closeModal()">Continue</button>
        </div>
    `;

    document.body.appendChild(modal);
    
    // Show modal with animation
    setTimeout(() => modal.classList.add('show'), 10);
}

// Close modal
function closeModal() {
    const modal = document.querySelector('.modal');
    if (modal) {
        modal.classList.remove('show');
        setTimeout(() => modal.remove(), 300);
    }
}

// Show dashboard
function showDashboard() {
    document.getElementById('authWrapper').classList.add('hidden');
    document.getElementById('dashboard').classList.remove('hidden');

    if (currentUser) {
        document.getElementById('userName').textContent = currentUser.fullName;
        document.getElementById('userEmail').textContent = currentUser.email;
        document.getElementById('memberSince').textContent = currentUser.loginDate;
    }
}

// Logout
function logout() {
    const userName = currentUser.fullName;
    localStorage.removeItem('currentUser');
    currentUser = null;

    // Reset forms
    document.getElementById('loginFormElement').reset();
    document.getElementById('registerFormElement').reset();

    // Show logout message
    showAlert(`👋 Goodbye, ${userName}! You have been logged out successfully`, 'success');

    // Show login form
    document.getElementById('dashboard').classList.add('hidden');
    document.getElementById('authWrapper').classList.remove('hidden');
    document.getElementById('loginForm').classList.remove('hidden');
    document.getElementById('registerForm').classList.add('hidden');
}

// Show alert message
function showAlert(message, type) {
    const alert = document.getElementById('alert');
    alert.innerHTML = message;
    alert.className = `alert ${type}`;
    alert.style.display = 'block';

    setTimeout(() => {
        alert.style.display = 'none';
    }, 4000);
}