const User = require('../models/User');
const Staff = require('../models/Staff');

// POST /api/users/login - Authentication endpoint for Super Admin and Staff
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'E-mail e Senha são obrigatórios.' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // 1. Check if logging in as Super Admin
    if (normalizedEmail === 'admin@cerimonial.com' && password === 'admin123') {
      // Find or create admin user in users collection
      let adminUser = await User.findOne({ supabase_id: 'mock-admin-id-999' });
      if (!adminUser) {
        adminUser = await User.create({
          supabase_id: 'mock-admin-id-999',
          nome: 'Super Administrador',
          email: 'admin@cerimonial.com',
          role: 'super_admin',
          telefone: '(11) 99999-9999',
          empresa: 'Cerimonial Prime'
        });
      }

      return res.json({
        access_token: 'mock-session-token-admin-999',
        user: {
          id: adminUser.supabase_id,
          email: adminUser.email,
          nome: adminUser.nome,
          role: 'super_admin',
          funcao: 'Administrador'
        }
      });
    }

    // 2. Check if logging in as a Staff member in MongoDB
    const staffMember = await Staff.findOne({ email: normalizedEmail, senha: password });
    if (!staffMember) {
      return res.status(401).json({ message: 'E-mail ou Senha inválidos. Verifique as credenciais.' });
    }

    if (staffMember.status === 'Inativo') {
      return res.status(403).json({ message: 'Acesso bloqueado: Este usuário da equipe está Inativo no momento.' });
    }

    // Find or create corresponding user in general Users collection
    let user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      user = await User.create({
        supabase_id: `mock-staff-id-${staffMember._id}`,
        nome: staffMember.nome,
        email: staffMember.email,
        role: 'regular',
        telefone: staffMember.telefone,
        empresa: ''
      });
    }

    // Return mock access token containing email to be resolved by authMiddleware
    res.json({
      access_token: `mock-email-${normalizedEmail}-token`,
      user: {
        id: user.supabase_id,
        email: user.email,
        nome: user.nome,
        role: user.role,
        funcao: staffMember.funcao
      }
    });

  } catch (error) {
    next(error);
  }
};

// GET /api/users/profile - Get profile of authenticated user
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'Perfil não encontrado.' });
    }
    
    res.json({
      _id: user._id,
      supabase_id: user.supabase_id,
      nome: user.nome,
      email: user.email,
      telefone: user.telefone,
      empresa: user.empresa,
      role: user.role,
      funcao: req.user.funcao || 'Apoio'
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/users/profile - Update profile of authenticated user
exports.updateProfile = async (req, res, next) => {
  try {
    const { nome, telefone, empresa } = req.body;

    if (!nome) {
      return res.status(400).json({ message: 'O nome é obrigatório.' });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { nome, telefone: telefone || '', empresa: empresa || '' },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ message: 'Perfil não encontrado.' });
    }

    res.json({
      _id: user._id,
      supabase_id: user.supabase_id,
      nome: user.nome,
      email: user.email,
      telefone: user.telefone,
      empresa: user.empresa,
      role: user.role,
      funcao: req.user.funcao || 'Apoio'
    });
  } catch (error) {
    next(error);
  }
};
