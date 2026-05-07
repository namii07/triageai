const express    = require('express');
const { register, login }                    = require('./auth.controller');
const { registerValidator, loginValidator }  = require('./auth.validator');
const validate                               = require('../../../middleware/validate');
const auditMiddleware                        = require('../../../middleware/auditMiddleware');

const router = express.Router();

router.post('/register', registerValidator, validate, auditMiddleware('REGISTER'), register);
router.post('/login',    loginValidator,    validate, auditMiddleware('LOGIN'),    login);

module.exports = router;
