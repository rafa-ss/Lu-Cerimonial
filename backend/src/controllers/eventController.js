const Event = require('../models/Event');
const Guest = require('../models/Guest');
const EventSupplier = require('../models/EventSupplier');
const EventStaff = require('../models/EventStaff');
const Supplier = require('../models/Supplier');
const Staff = require('../models/Staff');

// Helper function to verify if a user has scaling permissions to an event
const hasEventAccess = async (user, eventId) => {
  if (user.role === 'super_admin' || user.funcao === 'Administrador') {
    return true;
  }
  const staffMember = await Staff.findOne({ email: user.email.toLowerCase() });
  if (!staffMember) return false;

  const linked = await EventStaff.findOne({ event: eventId, staff: staffMember._id });
  return !!linked;
};

// Get all events (Filtered dynamically so staff only see their assigned events)
exports.getEvents = async (req, res, next) => {
  try {
    const { search } = req.query;
    const isSuper = req.user.role === 'super_admin' || req.user.funcao === 'Administrador';
    
    let query = {};

    if (!isSuper) {
      const staffMember = await Staff.findOne({ email: req.user.email.toLowerCase() });
      if (!staffMember) {
        return res.json([]); // Return empty list if not registered in staff collection
      }
      const linkedEvents = await EventStaff.find({ staff: staffMember._id });
      const allowedIds = linkedEvents.map(link => link.event);
      query._id = { $in: allowedIds };
    }

    if (search) {
      const searchTerms = {
        $or: [
          { nome: { $regex: search, $options: 'i' } },
          { cliente: { $regex: search, $options: 'i' } },
          { local: { $regex: search, $options: 'i' } },
          { tipo: { $regex: search, $options: 'i' } }
        ]
      };
      
      if (query._id) {
        query = { $and: [query, searchTerms] };
      } else {
        query = searchTerms;
      }
    }

    const events = await Event.find(query).sort({ data: 1 });
    res.json(events);
  } catch (error) {
    next(error);
  }
};

// Get single event
exports.getEventById = async (req, res, next) => {
  try {
    const eventId = req.params.id;
    const hasAccess = await hasEventAccess(req.user, eventId);
    if (!hasAccess) {
      return res.status(403).json({ message: 'Acesso Negado: Você não está escalado para trabalhar neste evento.' });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Evento não encontrado.' });
    }
    res.json(event);
  } catch (error) {
    next(error);
  }
};

// Create event
exports.createEvent = async (req, res, next) => {
  try {
    const { nome, tipo, data, horario, local, cliente, telefone, observacoes } = req.body;

    if (!nome || !tipo || !data || !horario || !local || !cliente || !telefone) {
      return res.status(400).json({ message: 'Preencha todos os campos obrigatórios.' });
    }

    const newEvent = await Event.create({
      nome,
      tipo,
      data,
      horario,
      local,
      cliente,
      telefone,
      observacoes: observacoes || ''
    });

    res.status(201).json(newEvent);
  } catch (error) {
    next(error);
  }
};

// Update event
exports.updateEvent = async (req, res, next) => {
  try {
    const eventId = req.params.id;
    const hasAccess = await hasEventAccess(req.user, eventId);
    if (!hasAccess) {
      return res.status(403).json({ message: 'Acesso Negado: Você não está escalado para este evento.' });
    }

    const { nome, tipo, data, horario, local, cliente, telefone, observacoes } = req.body;

    if (!nome || !tipo || !data || !horario || !local || !cliente || !telefone) {
      return res.status(400).json({ message: 'Preencha todos os campos obrigatórios.' });
    }

    const updatedEvent = await Event.findByIdAndUpdate(
      eventId,
      { nome, tipo, data, horario, local, cliente, telefone, observacoes },
      { new: true, runValidators: true }
    );

    if (!updatedEvent) {
      return res.status(404).json({ message: 'Evento não encontrado.' });
    }

    res.json(updatedEvent);
  } catch (error) {
    next(error);
  }
};

// Delete event
exports.deleteEvent = async (req, res, next) => {
  try {
    const eventId = req.params.id;
    const hasAccess = await hasEventAccess(req.user, eventId);
    if (!hasAccess) {
      return res.status(403).json({ message: 'Acesso Negado: Você não possui acesso a este evento.' });
    }

    const deletedEvent = await Event.findByIdAndDelete(eventId);
    if (!deletedEvent) {
      return res.status(404).json({ message: 'Evento não encontrado.' });
    }

    // Cascade deletion
    await Guest.deleteMany({ event: eventId });
    await EventSupplier.deleteMany({ event: eventId });
    await EventStaff.deleteMany({ event: eventId });

    res.json({ message: 'Evento e todos os registros associados excluídos com sucesso.' });
  } catch (error) {
    next(error);
  }
};

// GET /api/events/:id/suppliers
exports.getEventSuppliers = async (req, res, next) => {
  try {
    const eventId = req.params.id;
    const hasAccess = await hasEventAccess(req.user, eventId);
    if (!hasAccess) {
      return res.status(403).json({ message: 'Acesso Negado: Você não possui acesso a este evento.' });
    }

    const eventSuppliers = await EventSupplier.find({ event: eventId })
      .populate('supplier');
    
    const suppliers = eventSuppliers
      .filter(item => item.supplier)
      .map(item => ({
        _id: item.supplier._id,
        nome: item.supplier.nome,
        empresa: item.supplier.empresa,
        servico: item.supplier.servico,
        telefone: item.supplier.telefone,
        whatsapp: item.supplier.whatsapp,
        email: item.supplier.email,
        instagram: item.supplier.instagram,
        observacoes: item.supplier.observacoes,
        relationId: item._id
      }));

    res.json(suppliers);
  } catch (error) {
    next(error);
  }
};

// POST /api/events/:id/suppliers
exports.addEventSupplier = async (req, res, next) => {
  try {
    const eventId = req.params.id;
    const hasAccess = await hasEventAccess(req.user, eventId);
    if (!hasAccess) {
      return res.status(403).json({ message: 'Acesso Negado.' });
    }

    const { supplierId } = req.body;

    if (!supplierId) {
      return res.status(400).json({ message: 'ID do fornecedor é obrigatório.' });
    }

    const supplierExists = await Supplier.findById(supplierId);
    if (!supplierExists) {
      return res.status(404).json({ message: 'Fornecedor não encontrado.' });
    }

    const alreadyAssigned = await EventSupplier.findOne({ event: eventId, supplier: supplierId });
    if (alreadyAssigned) {
      return res.status(400).json({ message: 'Este fornecedor já está vinculado a este evento.' });
    }

    await EventSupplier.create({ event: eventId, supplier: supplierId });

    res.status(201).json({ message: 'Fornecedor adicionado ao evento com sucesso!' });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/events/:id/suppliers/:supplierId
exports.removeEventSupplier = async (req, res, next) => {
  try {
    const eventId = req.params.id;
    const hasAccess = await hasEventAccess(req.user, eventId);
    if (!hasAccess) {
      return res.status(403).json({ message: 'Acesso Negado.' });
    }

    const supplierId = req.params.supplierId;

    const deleted = await EventSupplier.findOneAndDelete({ event: eventId, supplier: supplierId });
    if (!deleted) {
      return res.status(404).json({ message: 'Vinculação não encontrada para este evento.' });
    }

    res.json({ message: 'Fornecedor removido do evento com sucesso.' });
  } catch (error) {
    next(error);
  }
};

// GET /api/events/:id/staff
exports.getEventStaff = async (req, res, next) => {
  try {
    const eventId = req.params.id;
    const hasAccess = await hasEventAccess(req.user, eventId);
    if (!hasAccess) {
      return res.status(403).json({ message: 'Acesso Negado: Você não possui acesso a este evento.' });
    }

    const eventStaffs = await EventStaff.find({ event: eventId })
      .populate('staff');

    const staffMembers = eventStaffs
      .filter(item => item.staff)
      .map(item => ({
        _id: item.staff._id,
        nome: item.staff.nome,
        funcao: item.staff.funcao,
        telefone: item.staff.telefone,
        whatsapp: item.staff.whatsapp,
        email: item.staff.email,
        observacoes: item.staff.observacoes,
        status: item.staff.status,
        relationId: item._id
      }));

    res.json(staffMembers);
  } catch (error) {
    next(error);
  }
};

// POST /api/events/:id/staff
exports.addEventStaff = async (req, res, next) => {
  try {
    const eventId = req.params.id;
    const hasAccess = await hasEventAccess(req.user, eventId);
    if (!hasAccess) {
      return res.status(403).json({ message: 'Acesso Negado.' });
    }

    const { staffId } = req.body;

    if (!staffId) {
      return res.status(400).json({ message: 'ID do membro da equipe é obrigatório.' });
    }

    const staffExists = await Staff.findById(staffId);
    if (!staffExists) {
      return res.status(404).json({ message: 'Membro da equipe não encontrado.' });
    }

    const alreadyAssigned = await EventStaff.findOne({ event: eventId, staff: staffId });
    if (alreadyAssigned) {
      return res.status(400).json({ message: 'Este membro da equipe já está vinculado a este evento.' });
    }

    await EventStaff.create({ event: eventId, staff: staffId });

    res.status(201).json({ message: 'Membro da equipe adicionado ao evento com sucesso!' });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/events/:id/staff/:staffId
exports.removeEventStaff = async (req, res, next) => {
  try {
    const eventId = req.params.id;
    const hasAccess = await hasEventAccess(req.user, eventId);
    if (!hasAccess) {
      return res.status(403).json({ message: 'Acesso Negado.' });
    }

    const staffId = req.params.staffId;

    const deleted = await EventStaff.findOneAndDelete({ event: eventId, staff: staffId });
    if (!deleted) {
      return res.status(404).json({ message: 'Vinculação não encontrada para este evento.' });
    }

    res.json({ message: 'Membro da equipe removido do evento com sucesso.' });
  } catch (error) {
    next(error);
  }
};

// GET /api/dashboard (Counts and upcoming events filtered dynamically)
exports.getDashboardData = async (req, res, next) => {
  try {
    const isSuper = req.user.role === 'super_admin' || req.user.funcao === 'Administrador';
    
    let totalEvents = 0;
    let upcomingEvents = [];
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (isSuper) {
      totalEvents = await Event.countDocuments();
      upcomingEvents = await Event.find({ data: { $gte: today } })
        .sort({ data: 1 })
        .limit(5);
    } else {
      const staffMember = await Staff.findOne({ email: req.user.email.toLowerCase() });
      if (staffMember) {
        const linkedEvents = await EventStaff.find({ staff: staffMember._id });
        const allowedIds = linkedEvents.map(link => link.event);
        
        totalEvents = allowedIds.length;
        upcomingEvents = await Event.find({ _id: { $in: allowedIds }, data: { $gte: today } })
          .sort({ data: 1 })
          .limit(5);
      }
    }

    const totalSuppliers = await Supplier.countDocuments();
    const totalStaff = await Staff.countDocuments();

    res.json({
      totalEvents,
      totalSuppliers,
      totalStaff,
      upcomingEvents
    });
  } catch (error) {
    next(error);
  }
};
