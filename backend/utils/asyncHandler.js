// Wraps an async controller so rejected promises reach the global error handler via next(err).
module.exports = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
