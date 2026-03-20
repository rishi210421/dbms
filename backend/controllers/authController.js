import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { query } from '../config/database.js';
const isValidName = (name) => /^[A-Za-z\s]+$/.test(name);

const isValidPhone = (phone) => /^[0-9]{10}$/.test(phone);

const isValidDepartment = (dept) => /^[A-Za-z\s]+$/.test(dept);

const isValidSubject = (sub) => /^[A-Za-z\s]+$/.test(sub);
dotenv.config();

export const registerApplicant = async (req, res) => {
  try {
    const { email, password, name, marks_12th, ...profileData } = req.body;

    // Check if marks_12th is >= 35%
    if (marks_12th < 35) {
      return res.status(400).json({ error: 'Registration blocked: 12th marks must be at least 35%' });
    }

    // Check if user already exists
    const existingUser = await query('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUser.length > 0) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, 10);

    // Create user
    const userResult = await query(
  'INSERT INTO users (role, name, email, password_hash, is_active) VALUES (?, ?, ?, ?, ?)',
  ['applicant', name, email, password_hash, 1]
);

const userId = userResult.insertId;

// Create applicant profile
await query(
  `INSERT INTO applicant_profiles (user_id, marks_12th)
   VALUES (?, ?)`,
  [userId, marks_12th]
);

    // Log activity
    await query(
      'INSERT INTO activity_logs (user_id, action, status) VALUES (?, ?, ?)',
      [userId, 'REGISTER', 'SUCCESS']
    );

    res.status(201).json({ 
      message: 'Registration successful',
    userId
   });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
};
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const users = await query('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = users[0];

    // Check if user is active
    if (!user.is_active) {
      return res.status(403).json({ error: 'Account is disabled' });
    }

    // Verify password
    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate JWT
    const token = jwt.sign(
      { id: user.id, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Log activity
    await query(
      'INSERT INTO activity_logs (user_id, action, status, ip_address) VALUES (?, ?, ?, ?)',
      [user.id, 'LOGIN', 'SUCCESS', req.ip]
    );

    // Get user profile based on role
    let profile = {};
    if (user.role === 'applicant') {
      const profiles = await query('SELECT * FROM applicant_profiles WHERE user_id = ?', [user.id]);
      profile = profiles[0] || {};
    } else if (user.role === 'faculty') {
      const profiles = await query('SELECT * FROM faculty_profiles WHERE user_id = ?', [user.id]);
      profile = profiles[0] || {};
    }

    res.json({
      token,
      user: {
        id: user.id,
        role: user.role,
        name: user.name,
        email: user.email,
        profile
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    const users = await query('SELECT id, role, name, email, is_active, created_at FROM users WHERE id = ?', [req.user.id]);
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = users[0];
    let profile = {};

    if (user.role === 'applicant') {
      const profiles = await query('SELECT * FROM applicant_profiles WHERE user_id = ?', [user.id]);
      profile = profiles[0] || {};
    } else if (user.role === 'faculty') {
      const profiles = await query('SELECT * FROM faculty_profiles WHERE user_id = ?', [user.id]);
      profile = profiles[0] || {};
    }

    res.json({ user: { ...user, profile } });
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({ error: 'Failed to get user' });
  }
};
export const updateApplicantProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const {
      dob,
      phone,
      address,
      city,
      state,
      zip,
      preferred_department,
      highest_qualification,
      institution,
      graduation_year,
      marks_10th,
      emergency_contact,
      emergency_email
    } = req.body;

    if (!/^[0-9]{10}$/.test(phone)) {
      return res.status(400).json({ error: 'Phone number must be exactly 10 digits' });
    }

    if (emergency_contact && !/^[0-9]{10}$/.test(emergency_contact)) {
      return res.status(400).json({ error: 'Emergency contact must be exactly 10 digits' });
    }

    await query(
      `UPDATE applicant_profiles
       SET dob = ?, phone = ?, address = ?, city = ?, state = ?, zip = ?,
           preferred_department = ?, highest_qualification = ?, institution = ?,
           graduation_year = ?, marks_10th = ?, emergency_contact = ?, emergency_email = ?
       WHERE user_id = ?`,
      [
        dob || null,
        phone || null,
        address || null,
        city || null,
        state || null,
        zip || null,
        preferred_department || null,
        highest_qualification || null,
        institution || null,
        graduation_year || null,
        marks_10th || null,
        emergency_contact || null,
        emergency_email || null,
        userId
      ]
    );

    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Update applicant profile error:', error);
    res.status(500).json({ error: 'Failed to update applicant profile' });
  }
};
