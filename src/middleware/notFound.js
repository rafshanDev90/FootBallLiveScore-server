const { NotFoundError } = require('../errors');

const notFound = (req, _res, next) => {
  next(new NotFoundError(`Route ${req.method} ${req.originalUrl}`));
};

module.exports = notFound;
