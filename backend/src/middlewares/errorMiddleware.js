function errorMiddleware(err, req, res, next) {
  console.error('Erro Capturado no Express:', err);

  // Mongoose validation errors
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(val => val.message);
    return res.status(400).json({
      message: 'Erro de validação de dados',
      errors: messages
    });
  }

  // Mongoose Duplicate Key error (e.g. Unique constraint)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {}).join(', ');
    return res.status(400).json({
      message: `Erro: Valor duplicado para o campo: ${field || 'único'}`
    });
  }

  // CastError (e.g., invalid ObjectId)
  if (err.name === 'CastError') {
    return res.status(400).json({
      message: `Formato de ID inválido para o campo: ${err.path}`
    });
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Ocorreu um erro interno no servidor';

  res.status(statusCode).json({
    message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack
  });
}

module.exports = errorMiddleware;
