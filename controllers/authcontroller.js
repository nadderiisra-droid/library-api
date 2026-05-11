const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const User = require('../models/User');

const generateToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });

const register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });
  try {
    const { name, email, password } = req.body;
    if (await User.findOne({ email }))
      return res.status(400).json({ message: 'Email déjà utilisé.' });
    const user = await User.create({ name, email, password });
    res.status(201).json({ token: generateToken(user._id, user.role), data: { id: user._id, name: user.name, role: user.role } });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
    res.status(200).json({ token: generateToken(user._id, user.role), data: { id: user._id, name: user.name, role: user.role } });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { register, login };