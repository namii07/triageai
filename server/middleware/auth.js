const jwt      = require('jsonwebtoken');
const userRepo = require('../repositories/userRepository');
const ApiError = require('../utils/ApiError');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return next(ApiError.unauthorized());

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user    = await userRepo.findById(decoded.id);
    if (!user) return next(ApiError.unauthorized('User not found'));

    req.user = user;
    next();
  } catch (err) {
    next(err); // JWT errors caught by errorHandler
  }
};

module.exports = { auth };
