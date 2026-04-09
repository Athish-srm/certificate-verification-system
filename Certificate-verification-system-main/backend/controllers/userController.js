import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Certificate from '../models/Certificate.js';

const generateToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '30d' });

// @desc    Register new user
// @route   POST /api/users/register
// @access  Public
export const registerUser = async (req, res) => {
  const { name, email, password, certificateId } = req.body;
  try {
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'An account with this email already exists' });

    // If they provide a certificateId, verify it exists
    if (certificateId) {
      const cert = await Certificate.findOne({ certificateId });
      if (!cert) return res.status(404).json({ message: 'Certificate ID not found. Please check and try again.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    const user = await User.create({ name, email, password: hashed, certificateId: certificateId || '' });
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      certificateId: user.certificateId,
      role: 'user',
      token: generateToken(user._id, 'user')
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Login user
// @route   POST /api/users/login
// @access  Public
export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: 'Invalid email or password' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid email or password' });

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      certificateId: user.certificateId,
      role: 'user',
      token: generateToken(user._id, 'user')
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get own profile & certificate
// @route   GET /api/users/profile
// @access  Private (user)
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    let certificate = null;
    if (user.certificateId) {
      certificate = await Certificate.findOne({ certificateId: user.certificateId });
    }
    res.json({ user, certificate });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update own certificate ID
// @route   PUT /api/users/profile
// @access  Private (user)
export const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const { certificateId } = req.body;
    if (certificateId) {
      const cert = await Certificate.findOne({ certificateId });
      if (!cert) return res.status(404).json({ message: 'Certificate ID not found' });
      user.certificateId = certificateId;
    }
    if (req.body.name) user.name = req.body.name;
    const updated = await user.save();
    res.json({ _id: updated._id, name: updated.name, email: updated.email, certificateId: updated.certificateId });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// ─── ADMIN ONLY ───────────────────────────────────────────
// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Delete a user
// @route   DELETE /api/users/:id
// @access  Private/Admin
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    await user.deleteOne();
    res.json({ message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};
