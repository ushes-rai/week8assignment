// Ushes Rai
const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON format' });
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((item) => item.message);
    return res.status(400).json({ message: messages.join(', ') });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid ID or data format' });
  }

  if (err.code === 11000) {
    return res
      .status(409)
      .json({ message: 'An account with this email already exists' });
  }

  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ message: 'Invalid authentication token' });
  }

  if (err.name === 'TokenExpiredError') {
    return res
      .status(401)
      .json({ message: 'Session expired. Please log in again.' });
  }

  res.status(500).json({
    message: 'Internal Server Error. Something went wrong on the server.',
  });
};

module.exports = errorHandler;
