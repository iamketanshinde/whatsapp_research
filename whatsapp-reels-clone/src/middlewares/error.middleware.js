const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  console.error(err.stack || err);

  const uploadErrors = {
    LIMIT_FILE_SIZE: { status: 413, message: 'Video file is too large.' },
    LIMIT_FILE_COUNT: { status: 400, message: 'Too many files uploaded.' },
    LIMIT_UNEXPECTED_FILE: { status: 400, message: 'Unexpected upload field.' },
  };
  const uploadError = uploadErrors[err.code];
  const statusCode = uploadError?.status || err.statusCode || err.status || 500;

  res.status(statusCode).json({
    success: false,
    message: uploadError?.message || err.message || 'Internal Server Error',
  });
};

module.exports = errorHandler;