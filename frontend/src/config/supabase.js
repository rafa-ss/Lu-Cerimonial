import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isMockAuth = !supabaseUrl || !supabaseKey || supabaseUrl === 'mock' || supabaseKey === 'mock';

export const supabase = isMockAuth 
  ? null 
  : createClient(supabaseUrl, supabaseKey);

console.log(`[Supabase Config] Modo de autenticação: ${isMockAuth ? 'DEMO MOCK' : 'PRODUÇÃO SUPABASE'}`);
