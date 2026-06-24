const AppError = require('./AppError');

class ExternalApiError extends AppError {
  constructor(message = 'External service unavailable') {
    super(message, 502, 'EXTERNAL_API_ERROR');
  }
}

module.exports = ExternalApiError;
