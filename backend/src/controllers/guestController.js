const Guest = require('../models/Guest');
const Event = require('../models/Event');
const Staff = require('../models/Staff');
const EventStaff = require('../models/EventStaff');

// Helper to escape regex special characters
function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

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

// GET /api/events/:id/guests - Get guests for an event
exports.getGuestsByEvent = async (req, res, next) => {
  try {
    const eventId = req.params.id;
    const hasAccess = await hasEventAccess(req.user, eventId);
    if (!hasAccess) {
      return res.status(403).json({ message: 'Acesso Negado: Você não está escalado para este evento.' });
    }

    const { search } = req.query;
    let query = { event: eventId };

    if (search) {
      const escapedSearch = escapeRegExp(search);
      query.$and = [
        { event: eventId },
        {
          $or: [
            { nome: { $regex: escapedSearch, $options: 'i' } },
            { email: { $regex: escapedSearch, $options: 'i' } },
            { mesa: { $regex: escapedSearch, $options: 'i' } },
            { observacoes: { $regex: escapedSearch, $options: 'i' } }
          ]
        }
      ];
    }

    const guests = await Guest.find(query).sort({ nome: 1 });
    res.json(guests);
  } catch (error) {
    next(error);
  }
};

// POST /api/events/:id/guests - Create guest manually
exports.createGuest = async (req, res, next) => {
  try {
    const eventId = req.params.id;
    const hasAccess = await hasEventAccess(req.user, eventId);
    if (!hasAccess) {
      return res.status(403).json({ message: 'Acesso Negado: Você não está escalado para este evento.' });
    }

    const { nome, telefone, email, acompanhantes, mesa, observacoes } = req.body;

    if (!nome) {
      return res.status(400).json({ message: 'O nome do convidado é obrigatório.' });
    }

    // Verify if event exists
    const eventExists = await Event.findById(eventId);
    if (!eventExists) {
      return res.status(404).json({ message: 'Evento não encontrado.' });
    }

    // Check for duplicate guest
    const normalizedName = nome.trim().toLowerCase();
    const existingGuest = await Guest.findOne({
      event: eventId,
      nome: { $regex: new RegExp(`^${escapeRegExp(normalizedName)}$`, 'i') }
    });

    if (existingGuest) {
      return res.status(400).json({ message: `O convidado "${nome}" já está cadastrado neste evento.` });
    }

    const guest = await Guest.create({
      nome: nome.trim(),
      telefone: telefone || '',
      email: email || '',
      acompanhantes: Number(acompanhantes) || 0,
      mesa: mesa ? String(mesa).trim() : '',
      observacoes: observacoes || '',
      checkedIn: false,
      event: eventId
    });

    res.status(201).json(guest);
  } catch (error) {
    next(error);
  }
};

// PUT /api/guests/:id - Update guest details
exports.updateGuest = async (req, res, next) => {
  try {
    const { nome, telefone, email, acompanhantes, mesa, observacoes, checkedIn } = req.body;

    if (!nome) {
      return res.status(400).json({ message: 'O nome do convidado é obrigatório.' });
    }

    const guest = await Guest.findById(req.params.id);
    if (!guest) {
      return res.status(404).json({ message: 'Convidado não encontrado.' });
    }

    // Verify event scaling permission
    const hasAccess = await hasEventAccess(req.user, guest.event);
    if (!hasAccess) {
      return res.status(403).json({ message: 'Acesso Negado: Você não está escalado para este evento.' });
    }

    const normalizedName = nome.trim().toLowerCase();
    const duplicate = await Guest.findOne({
      event: guest.event,
      _id: { $ne: guest._id },
      nome: { $regex: new RegExp(`^${escapeRegExp(normalizedName)}$`, 'i') }
    });

    if (duplicate) {
      return res.status(400).json({ message: `Outro convidado com o nome "${nome}" já existe neste evento.` });
    }

    guest.nome = nome.trim();
    guest.telefone = telefone || '';
    guest.email = email || '';
    guest.acompanhantes = Number(acompanhantes) || 0;
    guest.mesa = mesa ? String(mesa).trim() : '';
    guest.observacoes = observacoes || '';
    if (checkedIn !== undefined) {
      guest.checkedIn = !!checkedIn;
      guest.checkedInAt = guest.checkedIn ? new Date() : null;
    }

    await guest.save();

    res.json(guest);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/guests/:id/checkin - Toggle guest check-in status
exports.checkInGuest = async (req, res, next) => {
  try {
    const { checkedIn } = req.body;
    const guestId = req.params.id;

    const guest = await Guest.findById(guestId);
    if (!guest) {
      return res.status(404).json({ message: 'Convidado não encontrado.' });
    }

    // Verify event scaling permission
    const hasAccess = await hasEventAccess(req.user, guest.event);
    if (!hasAccess) {
      return res.status(403).json({ message: 'Acesso Negado: Você não está escalado para este evento.' });
    }

    guest.checkedIn = checkedIn === undefined ? !guest.checkedIn : !!checkedIn;
    guest.checkedInAt = guest.checkedIn ? new Date() : null;

    await guest.save();

    res.json({
      message: guest.checkedIn ? 'Check-in realizado com sucesso!' : 'Check-in desfeito.',
      guest
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/guests/:id - Delete guest
exports.deleteGuest = async (req, res, next) => {
  try {
    const guest = await Guest.findById(req.params.id);
    if (!guest) {
      return res.status(404).json({ message: 'Convidado não encontrado.' });
    }

    // Verify event scaling permission
    const hasAccess = await hasEventAccess(req.user, guest.event);
    if (!hasAccess) {
      return res.status(403).json({ message: 'Acesso Negado.' });
    }

    await Guest.findByIdAndDelete(req.params.id);
    res.json({ message: 'Convidado removido com sucesso.' });
  } catch (error) {
    next(error);
  }
};

// POST /api/events/:id/guests/import - Import guests in bulk
exports.importGuests = async (req, res, next) => {
  try {
    const eventId = req.params.id;
    const hasAccess = await hasEventAccess(req.user, eventId);
    if (!hasAccess) {
      return res.status(403).json({ message: 'Acesso Negado: Você não está escalado para este evento.' });
    }

    const { guestsList } = req.body;

    if (!Array.isArray(guestsList)) {
      return res.status(400).json({ message: 'Dados de importação inválidos. Esperava-se uma lista.' });
    }

    const eventExists = await Event.findById(eventId);
    if (!eventExists) {
      return res.status(404).json({ message: 'Evento não encontrado.' });
    }

    const existingGuests = await Guest.find({ event: eventId });
    const existingNamesSet = new Set(existingGuests.map(g => g.nome.trim().toLowerCase()));

    const errors = [];
    const importPromises = [];
    let successCount = 0;
    const seenInBatch = new Set();

    for (let i = 0; i < guestsList.length; i++) {
      const rowNum = i + 1;
      const row = guestsList[i];

      if (!row || !row.nome || !row.nome.trim()) {
        errors.push(`Linha ${rowNum}: Ignorada (Nome do convidado em branco ou linha vazia).`);
        continue;
      }

      const nome = row.nome.trim();
      const normalizedName = nome.toLowerCase();

      if (seenInBatch.has(normalizedName)) {
        errors.push(`Linha ${rowNum}: Convidado duplicado no próprio arquivo ("${nome}").`);
        continue;
      }
      seenInBatch.add(normalizedName);

      if (existingNamesSet.has(normalizedName)) {
        errors.push(`Linha ${rowNum}: Convidado "${nome}" já está cadastrado neste evento.`);
        continue;
      }

      // Safe parse for all fields to prevent NaN or schema type issues
      const telefone = row.telefone ? String(row.telefone).trim() : '';
      const email = row.email ? String(row.email).trim() : '';
      const mesa = row.mesa ? String(row.mesa).trim() : '';
      const observacoes = row.observacoes ? String(row.observacoes).trim() : '';
      
      // Defend against NaN parsing when companions is missing
      let acompanhantes = 0;
      if (row.acompanhantes !== undefined && row.acompanhantes !== null && row.acompanhantes !== '') {
        const parsed = parseInt(row.acompanhantes, 10);
        if (!isNaN(parsed)) {
          acompanhantes = Math.max(0, parsed);
        }
      }

      importPromises.push(
        Guest.create({
          nome,
          telefone,
          email,
          acompanhantes,
          mesa,
          observacoes,
          checkedIn: false,
          event: eventId
        }).then(() => {
          successCount++;
        }).catch(err => {
          errors.push(`Linha ${rowNum}: Erro ao salvar no banco de dados (${err.message}).`);
        })
      );
    }

    await Promise.all(importPromises);

    res.json({
      message: `Importação concluída. ${successCount} convidados importados.`,
      successCount,
      errors
    });
  } catch (error) {
    next(error);
  }
};
