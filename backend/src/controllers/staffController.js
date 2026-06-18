const Staff = require('../models/Staff');
const EventStaff = require('../models/EventStaff');

// List staff with optional search
exports.getStaff = async (req, res, next) => {
  try {
    const { search, status } = req.query;
    let query = {};

    if (status) {
      query.status = status;
    }

    if (search) {
      query.$and = query.$and || [];
      query.$and.push({
        $or: [
          { nome: { $regex: search, $options: 'i' } },
          { funcao: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ]
      });
    }

    const staff = await Staff.find(query).sort({ nome: 1 });
    res.json(staff);
  } catch (error) {
    next(error);
  }
};

// Get single staff member
exports.getStaffById = async (req, res, next) => {
  try {
    const staffMember = await Staff.findById(req.params.id);
    if (!staffMember) {
      return res.status(404).json({ message: 'Integrante da equipe não encontrado.' });
    }
    res.json(staffMember);
  } catch (error) {
    next(error);
  }
};

// Create staff member (includes Email and Senha for direct platform login)
exports.createStaff = async (req, res, next) => {
  try {
    const { nome, funcao, telefone, whatsapp, email, senha, observacoes, status } = req.body;

    if (!nome || !funcao || !email) {
      return res.status(400).json({ message: 'Nome, Função e E-mail são campos obrigatórios.' });
    }

    const validFuncoes = [
      'Administrador',
      'Mestre de Cerimônia',
      'Cerimonialista',
      'Recepcionista',
      'Dama de Companhia',
      'Portaria',
      'Apoio'
    ];

    if (!validFuncoes.includes(funcao)) {
      return res.status(400).json({ message: `Função inválida. Escolha uma das seguintes: ${validFuncoes.join(', ')}` });
    }

    // Check for email duplicates
    const emailExists = await Staff.findOne({ email: email.toLowerCase().trim() });
    if (emailExists) {
      return res.status(400).json({ message: 'Este e-mail já está cadastrado para outro membro da equipe.' });
    }

    const newStaff = await Staff.create({
      nome,
      funcao,
      telefone: telefone || '',
      whatsapp: !!whatsapp,
      email: email.toLowerCase().trim(),
      senha: senha || '123456',
      observacoes: observacoes || '',
      status: status || 'Ativo'
    });

    res.status(201).json(newStaff);
  } catch (error) {
    next(error);
  }
};

// Update staff member (updates Name, Funcao, Email, Senha, Status, etc.)
exports.updateStaff = async (req, res, next) => {
  try {
    const { nome, funcao, telefone, whatsapp, email, senha, observacoes, status } = req.body;

    if (!nome || !funcao || !email) {
      return res.status(400).json({ message: 'Nome, Função e E-mail são campos obrigatórios.' });
    }

    const validFuncoes = [
      'Administrador',
      'Mestre de Cerimônia',
      'Cerimonialista',
      'Recepcionista',
      'Dama de Companhia',
      'Portaria',
      'Apoio'
    ];

    if (!validFuncoes.includes(funcao)) {
      return res.status(400).json({ message: `Função inválida. Escolha uma das seguintes: ${validFuncoes.join(', ')}` });
    }

    // Check duplicate email for other members
    const duplicate = await Staff.findOne({ 
      email: email.toLowerCase().trim(), 
      _id: { $ne: req.params.id } 
    });
    if (duplicate) {
      return res.status(400).json({ message: 'Este e-mail já está cadastrado para outro membro da equipe.' });
    }

    const updatedStaff = await Staff.findByIdAndUpdate(
      req.params.id,
      { 
        nome, 
        funcao, 
        telefone, 
        whatsapp: !!whatsapp, 
        email: email.toLowerCase().trim(), 
        senha: senha || '123456', 
        observacoes, 
        status 
      },
      { new: true, runValidators: true }
    );

    if (!updatedStaff) {
      return res.status(404).json({ message: 'Integrante da equipe não encontrado.' });
    }

    res.json(updatedStaff);
  } catch (error) {
    next(error);
  }
};

// Delete staff member
exports.deleteStaff = async (req, res, next) => {
  try {
    const staffId = req.params.id;

    const deletedStaff = await Staff.findByIdAndDelete(staffId);
    if (!deletedStaff) {
      return res.status(404).json({ message: 'Integrante da equipe não encontrado.' });
    }

    // Clean up event_staff assignments
    await EventStaff.deleteMany({ staff: staffId });

    res.json({ message: 'Integrante da equipe e suas vinculações excluídos com sucesso.' });
  } catch (error) {
    next(error);
  }
};
