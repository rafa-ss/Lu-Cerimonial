const mongoose = require('mongoose');

let mongoServer = null;

// Seed Function
async function seedDatabase() {
  try {
    const User = require('../models/User');
    const Event = require('../models/Event');
    const Supplier = require('../models/Supplier');
    const Staff = require('../models/Staff');
    const Guest = require('../models/Guest');
    const EventSupplier = require('../models/EventSupplier');
    const EventStaff = require('../models/EventStaff');

    // 1. Seed Super Admin and regular user
    const adminExists = await User.findOne({ email: 'admin@cerimonial.com' });
    let adminUser;
    if (!adminExists) {
      adminUser = await User.create({
        supabase_id: 'mock-admin-id-999',
        nome: 'Super Administrador',
        email: 'admin@cerimonial.com',
        role: 'super_admin',
        telefone: '(11) 99999-9999',
        empresa: 'Cerimonial Luxo e Eventos'
      });
      console.log('🌱 SEED: Usuário Super Admin cadastrado (admin@cerimonial.com)');
    } else {
      adminUser = adminExists;
    }

    const demoExists = await User.findOne({ email: 'demo@example.com' });
    if (!demoExists) {
      await User.create({
        supabase_id: 'mock-user-id-123',
        nome: 'Organizador Demo',
        email: 'demo@example.com',
        role: 'regular',
        telefone: '(11) 98888-8888',
        empresa: 'Cerimonial Easy'
      });
      console.log('🌱 SEED: Usuário Regular Demo cadastrado (demo@example.com)');
    }

    // 2. Seed Suppliers if empty
    const supplierCount = await Supplier.countDocuments();
    let seededSupplier1, seededSupplier2;
    if (supplierCount === 0) {
      seededSupplier1 = await Supplier.create({
        nome: 'DJ Marcelo e Sonorização',
        empresa: 'Som & Batida Eventos',
        servico: 'DJ',
        telefone: '(11) 91111-2222',
        whatsapp: true,
        email: 'contato@sombatida.com',
        instagram: '@djmarcelosom',
        observacoes: 'Incluso pista de led e iluminação cênica.'
      });
      seededSupplier2 = await Supplier.create({
        nome: 'Buffet Delícias Gourmet',
        empresa: 'Delícias Gourmet Ltda',
        servico: 'Buffet',
        telefone: '(11) 93333-4444',
        whatsapp: true,
        email: 'comercial@deliciasgourmet.com',
        instagram: '@buffetdeliciasgourmet',
        observacoes: 'Cardápio premium francês.'
      });
      console.log('🌱 SEED: Fornecedores de demonstração criados.');
    } else {
      const sups = await Supplier.find().limit(2);
      seededSupplier1 = sups[0];
      seededSupplier2 = sups[1];
    }

    // 3. Seed Staff if empty
    const staffCount = await Staff.countDocuments();
    let seededStaff1, seededStaff2;
    if (staffCount === 0) {
      seededStaff1 = await Staff.create({
        nome: 'Amanda Souza',
        funcao: 'Cerimonialista',
        telefone: '(11) 95555-6666',
        whatsapp: true,
        email: 'amanda@cerimonial.com',
        status: 'Ativo',
        observacoes: 'Líder de cerimonial, coordena o cronograma.'
      });
      seededStaff2 = await Staff.create({
        nome: 'Bruno Rezende',
        funcao: 'Recepcionista',
        telefone: '(11) 97777-8888',
        whatsapp: false,
        email: 'bruno@cerimonial.com',
        status: 'Ativo',
        observacoes: 'Excelente com organização de listas digitais.'
      });
      console.log('🌱 SEED: Equipe de demonstração criada.');
    } else {
      const st = await Staff.find().limit(2);
      seededStaff1 = st[0];
      seededStaff2 = st[1];
    }

    // 4. Seed Events if empty
    const eventCount = await Event.countDocuments();
    if (eventCount === 0) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 5); // 5 days from now
      
      const newEvent = await Event.create({
        nome: 'Casamento de Mariana & Eduardo',
        tipo: 'Casamento',
        data: tomorrow,
        horario: '18:00',
        local: 'Mansão das Estrelas - Salão Nobre',
        cliente: 'Mariana Noiva',
        telefone: '(11) 99123-4567',
        observacoes: 'Atenção com a rampa de acesso e buffet de doces no centro.'
      });

      console.log('🌱 SEED: Evento de demonstração criado.');

      // Add guests for this event
      await Guest.create([
        {
          nome: 'Roberto Carlos Noivo',
          telefone: '(11) 91111-2222',
          email: 'roberto@email.com',
          acompanhantes: 1,
          observacoes: 'Pai do noivo.',
          event: newEvent._id
        },
        {
          nome: 'Clara Nunes Madrinha',
          telefone: '(11) 93333-4444',
          email: 'clara@email.com',
          acompanhantes: 0,
          observacoes: 'Restrição alimentar: vegetariana.',
          event: newEvent._id
        },
        {
          nome: 'Erasmo Carlos Padrinho',
          telefone: '(11) 95555-6666',
          email: 'erasmo@email.com',
          acompanhantes: 2,
          observacoes: 'Necessita assento reservado na frente.',
          event: newEvent._id
        }
      ]);
      console.log('🌱 SEED: Convidados de demonstração adicionados.');

      // Link suppliers
      if (seededSupplier1) {
        await EventSupplier.create({ event: newEvent._id, supplier: seededSupplier1._id });
      }
      if (seededSupplier2) {
        await EventSupplier.create({ event: newEvent._id, supplier: seededSupplier2._id });
      }

      // Link staff
      if (seededStaff1) {
        await EventStaff.create({ event: newEvent._id, staff: seededStaff1._id });
      }
      if (seededStaff2) {
        await EventStaff.create({ event: newEvent._id, staff: seededStaff2._id });
      }
      console.log('🌱 SEED: Fornecedores e Equipe vinculados ao Evento.');
    }

  } catch (err) {
    console.error('❌ Erro ao semear banco de dados:', err.message);
  }
}

async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (uri) {
    console.log('Tentando conectar ao MongoDB de Produção...');
    try {
      await mongoose.connect(uri);
      console.log('Conectado com sucesso ao MongoDB!');
      await seedDatabase();
    } catch (error) {
      console.error('Erro ao conectar ao MongoDB:', error.message);
      process.exit(1);
    }
  } else {
    console.log('MONGODB_URI não fornecida. Iniciando MongoDB em Memória (mongodb-memory-server) para fins de demonstração/teste local...');
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongoServer = await MongoMemoryServer.create();
      const memoryUri = mongoServer.getUri();
      console.log(`MongoDB em Memória iniciado em: ${memoryUri}`);
      
      await mongoose.connect(memoryUri);
      console.log('Conectado com sucesso ao MongoDB em Memória!');
      await seedDatabase();
    } catch (error) {
      console.error('Erro ao iniciar ou conectar ao MongoDB em Memória:', error.message);
      process.exit(1);
    }
  }
}

async function closeDB() {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
  console.log('Conexões com o banco de dados encerradas.');
}

module.exports = { connectDB, closeDB };
