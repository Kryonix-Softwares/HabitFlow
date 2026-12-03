export function notFound(req, res) {
  res
    .status(404)
    .json({
      success: false,
      message: `Route not found: ${req.method} ${req.originalUrl}`,
    });
}
export function errorHandler(err, req, res, next) {
  console.error(err);
  if (err.code === 11000)
    return res
      .status(409)
      .json({
        success: false,
        message: "A record with these details already exists",
      });
  const status = err.statusCode || 500;
  res
    .status(status)
    .json({
      success: false,
      message: status === 500 ? "Internal server error" : err.message,
    });
}
