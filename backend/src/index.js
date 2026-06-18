const app = require('./app');

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`===================================================`);
  console.log(`Servidor rodando com sucesso na porta ${PORT}`);
  console.log(`API URL: http://localhost:${PORT}/api`);
  console.log(`Ambiente: ${process.env.NODE_ENV || 'development'}`);
  console.log(`===================================================`);
});

// Handling unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error(`Erro não tratado (Unhandled Rejection): ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});
