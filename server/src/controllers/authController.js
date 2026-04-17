const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { OAuth2Client } = require('google-auth-library');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ message: 'Please add all fields' });
    }

    // Check if user exists
    const userExists = await User.findOne({ email });

    if (userExists) {
        return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create({
        username,
        email,
        password: hashedPassword,
    });

    if (user) {
        res.status(201).json({
            _id: user.id,
            username: user.username,
            email: user.email,
            roles: user.roles,
            token: generateToken(user.id),
        });
    } else {
        res.status(400).json({ message: 'Invalid user data' });
    }
};

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
    const { email, password } = req.body;

    // Check for user email
    const user = await User.findOne({ email });

    if (user && (await bcrypt.compare(password, user.password))) {
        res.json({
            _id: user.id,
            username: user.username,
            email: user.email,
            roles: user.roles,
            token: generateToken(user.id),
        });
    } else {
        res.status(400).json({ message: 'Invalid credentials' });
    }
};

// @desc    Authenticate with Google
// @route   POST /api/auth/google
// @access  Public
const googleLogin = async (req, res) => {
    const { token } = req.body;

    if (!token) {
        return res.status(400).json({ message: 'Google Token is required' });
    }

    try {
        const ticket = await client.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        
        if (!payload) {
            return res.status(400).json({ message: 'Invalid Google Token' });
        }

        const { email, name, picture, sub: googleId } = payload;

        // Check if user exists
        let user = await User.findOne({ email });

        if (!user) {
            // Generate a random password for Google-authenticated users
            const randomPassword = Math.random().toString(36).slice(-10) + Math.random().toString(36).slice(-10);
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(randomPassword, salt);
            
            // Create a username from email
            let baseUsername = email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
            let usernameExists = await User.findOne({ username: baseUsername });
            let username = baseUsername;
            let counter = 1;
            while(usernameExists) {
                username = `${baseUsername}${counter}`;
                usernameExists = await User.findOne({ username });
                counter++;
            }

            user = await User.create({
                username,
                email,
                password: hashedPassword,
                googleId,
                avatar: picture,
            });
        } else {
            // Link Google account to existing user if not linked yet
            let isModified = false;
            if (!user.googleId) {
                user.googleId = googleId;
                isModified = true;
            }
            if (!user.avatar && picture) {
                user.avatar = picture;
                isModified = true;
            }
            if (isModified) await user.save();
        }

        res.json({
            _id: user.id,
            username: user.username,
            email: user.email,
            avatar: user.avatar,
            roles: user.roles,
            token: generateToken(user.id),
        });

    } catch (error) {
        console.error("Google Login Error:", error);
        res.status(400).json({ message: 'Google Authentication Failed' });
    }
};

module.exports = {
    registerUser,
    loginUser,
    googleLogin,
};
