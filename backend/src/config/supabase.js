const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || '';

let supabase = null;

const isMock = !supabaseUrl || !supabaseKey || supabaseUrl === 'mock' || supabaseKey === 'mock';

if (!isMock) {
  try {
    supabase = createClient(supabaseUrl, supabaseKey);
    console.log('Supabase Client inicializado com sucesso.');
  } catch (error) {
    console.error('Erro ao inicializar Supabase Client:', error.message);
  }
} else {
  console.log('Backend iniciado em MODO DEMO/MOCK para Autenticação Supabase.');
}

module.exports = supabase;
