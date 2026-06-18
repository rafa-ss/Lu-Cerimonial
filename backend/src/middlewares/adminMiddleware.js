function adminMiddleware(req, res, next) {
  if (!req.user || req.user.role !== 'super_admin') {
    return res.status(403).json({ 
      message: 'Acesso Negado: Apenas o Super Administrador pode realizar modificações no sistema.' 
    });
  }
  next();
}

module.exports = adminMiddleware;
