const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const userRepo = require('../../../repositories/userRepository');
const ApiError = require('../../../utils/ApiError');
const logger   = require('../../../utils/logger');

const SALT_ROUNDS = 12;
const JWT_EXPIRY  = '7d';

const generateToken = (user) =>
  jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: JWT_EXPIRY }
  );

const formatUser = (user) => ({
  id:    user.id,
  name:  user.name,
  email: user.email,
  role:  user.role
});

const register = async ({ name, email, password }) => {
  const existing = await userRepo.findByEmail(email);
  if (existing) throw ApiError.conflict('Email already registered');

  const hashed = await bcrypt.hash(password, SALT_ROUNDS);
  const user   = await userRepo.create({
    name,
    email,
    password: hashed,
    // Citizens only. Admin account is predefined/seeded separately.
    role: 'citizen'
  });

  const token = generateToken(user);
  logger.info(`User registered: ${email} [${user.role}]`);

  return { token, user: formatUser(user) };
};

const login = async ({ email, password }) => {
  const user = await userRepo.findByEmail(email);
  if (!user) throw ApiError.unauthorized('Invalid credentials');

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw ApiError.unauthorized('Invalid credentials');

  const token = generateToken(user);
  logger.info(`User logged in: ${email} [${user.role}]`);

  return { token, user: formatUser(user) };
};

module.exports = { register, login };
