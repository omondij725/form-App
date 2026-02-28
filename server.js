const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// In-memory user storage (use database in production)
let users = [];

// Routes

// Serve index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Register endpoint
app.post('/api/register', (req, res) => {
    const { fullName, email, password, confirmPassword } = req.body;

    // Validation
    if (!fullName || !email || !password || !confirmPassword) {
        return res.status(400).json({ message: 'Please fill in all fields' });
    }

    if (password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    if (password !== confirmPassword) {
        return res.status(400).json({ message: 'Passwords do not match' });
    }

    // Check if user exists
    if (users.find(u => u.email === email)) {
        return res.status(400).json({ message: 'Email already registered' });
    }

    // Create user
    const newUser = {
        id: Date.now(),
        fullName,
        email,
        password,
        registrationDate: new Date()
    };

    users.push(newUser);
    res.status(201).json({ 
        message: 'User registered successfully', 
        user: { id: newUser.id, email: newUser.email } 
    });
});

// Login endpoint
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
        return res.status(400).json({ message: 'Please fill in all fields' });
    }

    // Find user
    const user = users.find(u => u.email === email);
    if (!user) {
        return res.status(401).json({ message: 'User not found' });
    }

    if (user.password !== password) {
        return res.status(401).json({ message: 'Incorrect password' });
    }

    res.json({ 
        message: 'Login successful', 
        user: { id: user.id, fullName: user.fullName, email: user.email } 
    });
});

// Get user endpoint
app.get('/api/user/:id', (req, res) => {
    const user = users.find(u => u.id == req.params.id);
    if (!user) {
        return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user: { id: user.id, fullName: user.fullName, email: user.email } });
});

// Error handling
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Server error', error: err.message });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});