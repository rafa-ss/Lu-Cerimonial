const jwt = require('jsonwebtoken');
const supabase = require('../config/supabase');
const User = require('../models/User');
const Staff = require('../models/Staff');

async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Token de autenticação não fornecido ou inválido' });
    }

    const token = authHeader.split(' ')[1];

    // Check for mock token fallback
    if (token === 'mock-session-token' || token.startsWith('mock-')) {
      const isAdminToken = token.includes('admin') || req.headers['x-mock-role'] === 'super_admin';
      let email = isAdminToken ? 'admin@cerimonial.com' : 'demo@example.com';
      
      // Support custom logins by extracting email from mock token if encoded (e.g. mock-email-...)
      if (token.startsWith('mock-email-')) {
        email = token.replace('mock-email-', '').replace('-token', '');
      }

      const isSuperAdminEmail = email.toLowerCase() === 'admin@cerimonial.com';

      // Look up in Staff collection to see if this email belongs to a staff member
      const staffMember = await Staff.findOne({ email: email.toLowerCase() });
      const staffFuncao = staffMember ? staffMember.funcao : null;

      const supabaseId = isSuperAdminEmail ? 'mock-admin-id-999' : (staffMember ? `mock-staff-id-${staffMember._id}` : 'mock-user-id-123');
      const nome = isSuperAdminEmail ? 'Super Administrador' : (staffMember ? staffMember.nome : 'Organizador Demo');

      let user = await User.findOne({ supabase_id: supabaseId });
      if (!user) {
        user = await User.create({
          supabase_id: supabaseId,
          nome: nome,
          email: email,
          role: isSuperAdminEmail ? 'super_admin' : 'regular',
          telefone: staffMember ? staffMember.telefone : '(11) 99999-9999',
          empresa: isSuperAdminEmail ? 'Cerimonial Prime e Eventos' : ''
        });
      } else if (isSuperAdminEmail && user.role !== 'super_admin') {
        user.role = 'super_admin';
        await user.save();
      }

      req.user = {
        id: user._id,
        supabase_id: user.supabase_id,
        email: user.email,
        nome: user.nome,
        role: user.role,
        funcao: staffFuncao || (user.role === 'super_admin' ? 'Administrador' : 'Apoio')
      };
      return next();
    }

    // Real Supabase verification
    let supabaseId = null;
    let email = null;
    let nome = null;

    // Method A: Offline JWT Verification
    const jwtSecret = process.env.SUPABASE_JWT_SECRET;
    if (jwtSecret) {
      try {
        const decoded = jwt.verify(token, jwtSecret);
        supabaseId = decoded.sub;
        email = decoded.email;
        nome = decoded.user_metadata?.nome || decoded.user_metadata?.full_name || email.split('@')[0];
      } catch (jwtError) {
        console.log('Falha na validação offline do JWT. Tentando validação online...', jwtError.message);
      }
    }

    // Method B: Online validation with Supabase SDK
    if (!supabaseId && supabase) {
      const { data: { user: supabaseUser }, error } = await supabase.auth.getUser(token);
      if (error || !supabaseUser) {
        return res.status(401).json({ message: 'Sessão expirada ou token inválido no Supabase' });
      }
      supabaseId = supabaseUser.id;
      email = supabaseUser.email;
      nome = supabaseUser.user_metadata?.nome || supabaseUser.user_metadata?.full_name || email.split('@')[0];
    }

    if (!supabaseId) {
      return res.status(401).json({ message: 'Não foi possível validar o token de autenticação.' });
    }

    // Look up in Staff collection
    const staffMember = await Staff.findOne({ email: email.toLowerCase() });
    const staffFuncao = staffMember ? staffMember.funcao : null;

    // Synchronize user with MongoDB
    let user = await User.findOne({ supabase_id: supabaseId });
    const isSuperAdminEmail = email.toLowerCase() === 'admin@cerimonial.com';

    if (!user) {
      user = await User.create({
        supabase_id: supabaseId,
        nome: nome || (isSuperAdminEmail ? 'Super Administrador' : (staffMember ? staffMember.nome : 'Usuário Cerimonial')),
        email: email,
        role: isSuperAdminEmail ? 'super_admin' : 'regular',
        telefone: staffMember ? staffMember.telefone : '',
        empresa: ''
      });
    } else {
      if (isSuperAdminEmail && user.role !== 'super_admin') {
        user.role = 'super_admin';
        await user.save();
      }
    }

    req.user = {
      id: user._id,
      supabase_id: user.supabase_id,
      email: user.email,
      nome: user.nome,
      role: user.role,
      funcao: staffFuncao || (user.role === 'super_admin' ? 'Administrador' : 'Apoio')
    };

    next();
  } catch (error) {
    console.error('Erro no AuthMiddleware:', error);
    res.status(500).json({ message: 'Erro interno ao autenticar requisição.' });
  }
}

module.exports = authMiddleware;
