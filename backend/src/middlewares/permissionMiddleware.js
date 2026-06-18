const permissionMiddleware = (allowedRoles = [], allowedFuncoes = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Usuário não autenticado.' });
    }

    const { role, funcao } = req.user;

    // 1. Super Admin is always allowed to do everything
    if (role === 'super_admin') {
      return next();
    }

    // 2. Check if their database role is specifically in the list
    if (allowedRoles.includes(role)) {
      return next();
    }

    // 3. Check if their assigned staff function/role is allowed
    if (funcao && allowedFuncoes.includes(funcao)) {
      return next();
    }

    // Otherwise, block the request
    return res.status(403).json({
      message: `Acesso Negado: A sua função de equipe (${funcao || 'Apoio'}) não tem permissão para realizar esta operação.`
    });
  };
};

// Helper lists of roles
const allowedFuncoes = {
  manageMasterData: ['Administrador', 'Cerimonialista', 'Mestre de Cerimônia'],
  manageGuests: ['Administrador', 'Cerimonialista', 'Mestre de Cerimônia', 'Recepcionista', 'Portaria'],
  manageRelations: ['Administrador', 'Cerimonialista']
};

module.exports = { permissionMiddleware, allowedFuncoes };
