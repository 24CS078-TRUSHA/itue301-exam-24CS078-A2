// Global middleware. Logs: [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]
// The status code is only final once the response is sent, so we hook res.on('finish').
module.exports = function requestLogger(req, res, next) {
  const start = process.hrtime.bigint();
  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(`[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${ms.toFixed(1)} ms]`);
  });
  next();
};
