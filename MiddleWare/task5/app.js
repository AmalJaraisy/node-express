const express = require('express');
const logger = require('./logger');

const app = express();
const port = 3000;

app.use(express.json());

const users = [
    { username: 'admin123', password: 'admin123', role: 'admin' },
    { username: 'admin234', password: 'admin234', role: 'admin' },
    { username: 'user123', password: 'user123', role: 'user' },
    { username: 'user678', password: 'user678', role: 'user' },
];

let currentUser = null;

function checkUserParameter(req, res, next) {
    const { username, password } = req.body ?? {};

    if (!username || !password) {
        return res.status(400).json({ message: 'Missing required parameters' });
    }

    const user = users.find(
        (entry) => entry.username === username && entry.password === password
    );

    if (!user) {
        return res.status(401).json({ message: 'Invalid login or password' });
    }

    currentUser = { username: user.username, role: user.role };
    next();
}

function authMiddleware(req, res, next) {
    if (!currentUser) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    next();
}

app.post('/login', checkUserParameter, (req, res) => {
    return res.status(200).json({
        message: 'Login successful',
        user: currentUser,
    });
});

app.get('/logout', authMiddleware, (req, res) => {
    currentUser = null;
    return res.status(200).json({ message: 'Logout successful' });
});

app.use('/admin', authMiddleware);

app.get('/admin', (req, res) => {
    if (currentUser.role !== 'admin') {
        return res.status(403).json({ 'Access denied': 'Insufficient rights' });
    }

    return res.status(200).json({ message: 'Welcome to the admin panel' });
});

app.get('/user/profile', authMiddleware, (req, res) => {
    if (currentUser.role !== 'user' && currentUser.role !== 'admin') {
        return res.status(403).json({ 'Access denied': 'Insufficient rights' });
    }

    return res.status(200).send(
        `Welcome, ${currentUser.username}. This is your profile.`
    );
});

app.get('/', (req, res) => {
  if (currentUser) {
    // If the user is logged in
    res.send('Main page. <a href="/logout">Logout</a>');
  } else {
    // If the user is not logged in
    res.send('Main page. <a href="/login">Login</a>');
  }
});

app.listen(port, () => {
    console.log(`The application is running on port ${port}`);
});