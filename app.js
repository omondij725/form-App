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
        showAlert('Please fill in all fields', 'error');
        return;
    }

    // Get users from localStorage
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.email === email);

    if (!user) {
        showAlert('User not found. Please register first.', 'error');
        return;
    }

    if (user.password !== password) {
        showAlert('Incorrect password.', 'error');
        return;
    }

    // Login successful
    currentUser = {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        loginDate: new Date().toLocaleString()
    };

    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    showAlert(`Welcome back, ${currentUser.fullName}!`, 'success');

    setTimeout(() => {
        showDashboard();
    }, 1000);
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
        showAlert('Please fill in all fields', 'error');
        return;
    }

    if (password.length < 6) {
        showAlert('Password must be at least 6 characters long', 'error');
        return;
    }

    if (password !== confirmPassword) {
        showAlert('Passwords do not match', 'error');
        return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showAlert('Please enter a valid email', 'error');
        return;
    }

    // Get existing users
    let users = JSON.parse(localStorage.getItem('users')) || [];

    // Check if user already exists
    if (users.find(u => u.email === email)) {
        showAlert('Email already registered. Please login.', 'error');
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

    showAlert(`Account created successfully! Please login.`, 'success');

    // Clear form
    document.getElementById('registerFormElement').reset();

    // Switch to login form
    setTimeout(() => {
        document.getElementById('registerForm').classList.add('hidden');
        document.getElementById('loginForm').classList.remove('hidden');
    }, 1500);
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
    localStorage.removeItem('currentUser');
    currentUser = null;

    // Reset forms
    document.getElementById('loginFormElement').reset();
    document.getElementById('registerFormElement').reset();

    // Show login form
    document.getElementById('dashboard').classList.add('hidden');
    document.getElementById('authWrapper').classList.remove('hidden');
    document.getElementById('loginForm').classList.remove('hidden');
    document.getElementById('registerForm').classList.add('hidden');

    showAlert('Logged out successfully', 'success');
}

// Show alert message
function showAlert(message, type) {
    const alert = document.getElementById('alert');
    alert.textContent = message;
    alert.className = `alert ${type}`;
    alert.style.display = 'block';

    setTimeout(() => {
        alert.style.display = 'none';
    }, 3000);
}