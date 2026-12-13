const { validationResult } = require('express-validator');
const { AppError } = require('./errorHandler');

/**
 * Collects express-validator errors and forwards a formatted 400 AppError
 * to the centralized error handler.
 */
const validateRequest = (req, res, next) => {
  const result = validationResult(req);

  if (result.isEmpty()) {
    return next();
  }

  const formattedErrors = result.array({ onlyFirstError: true }).map((err) => ({
    field: err.path || err.param,
    message: err.msg,
  }));

  return next(new AppError('Validation failed', 400, formattedErrors));
};

module.exports = validateRequest;
