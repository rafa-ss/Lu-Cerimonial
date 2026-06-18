const Supplier = require('../models/Supplier');
const EventSupplier = require('../models/EventSupplier');

// List suppliers with optional search
exports.getSuppliers = async (req, res, next) => {
  try {
    const { search } = req.query;
    let query = {};

    if (search) {
      query = {
        $or: [
          { nome: { $regex: search, $options: 'i' } },
          { empresa: { $regex: search, $options: 'i' } },
          { servico: { $regex: search, $options: 'i' } }
        ]
      };
    }

    const suppliers = await Supplier.find(query).sort({ nome: 1 });
    res.json(suppliers);
  } catch (error) {
    next(error);
  }
};

// Get single supplier
exports.getSupplierById = async (req, res, next) => {
  try {
    const supplier = await Supplier.findById(req.params.id);
    if (!supplier) {
      return res.status(404).json({ message: 'Fornecedor não encontrado.' });
    }
    res.json(supplier);
  } catch (error) {
    next(error);
  }
};

// Create supplier
exports.createSupplier = async (req, res, next) => {
  try {
    const { nome, empresa, servico, telefone, whatsapp, email, instagram, observacoes } = req.body;

    if (!nome || !empresa || !servico) {
      return res.status(400).json({ message: 'Nome, Empresa e Serviço são campos obrigatórios.' });
    }

    const newSupplier = await Supplier.create({
      nome,
      empresa,
      servico,
      telefone: telefone || '',
      whatsapp: whatsapp || '',
      email: email || '',
      instagram: instagram || '',
      observacoes: observacoes || ''
    });

    res.status(201).json(newSupplier);
  } catch (error) {
    next(error);
  }
};

// Update supplier
exports.updateSupplier = async (req, res, next) => {
  try {
    const { nome, empresa, servico, telefone, whatsapp, email, instagram, observacoes } = req.body;

    if (!nome || !empresa || !servico) {
      return res.status(400).json({ message: 'Nome, Empresa e Serviço são campos obrigatórios.' });
    }

    const updatedSupplier = await Supplier.findByIdAndUpdate(
      req.params.id,
      { nome, empresa, servico, telefone, whatsapp, email, instagram, observacoes },
      { new: true, runValidators: true }
    );

    if (!updatedSupplier) {
      return res.status(404).json({ message: 'Fornecedor não encontrado.' });
    }

    res.json(updatedSupplier);
  } catch (error) {
    next(error);
  }
};

// Delete supplier
exports.deleteSupplier = async (req, res, next) => {
  try {
    const supplierId = req.params.id;

    const deletedSupplier = await Supplier.findByIdAndDelete(supplierId);
    if (!deletedSupplier) {
      return res.status(404).json({ message: 'Fornecedor não encontrado.' });
    }

    // Clean up event_suppliers assignments
    await EventSupplier.deleteMany({ supplier: supplierId });

    res.json({ message: 'Fornecedor e suas vinculações excluídos com sucesso.' });
  } catch (error) {
    next(error);
  }
};
