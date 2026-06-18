import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isMockAuth } from '../config/supabase';
import axios from 'axios';

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  // Helper to fetch MongoDB profile and merge with Supabase user
  const syncMongoDBProfile = async (accessToken, supabaseUser) => {
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(`${apiUrl}/users/profile`, {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });
      const dbProfile = response.data;
      setUser({
        ...supabaseUser,
        role: dbProfile.role || 'regular',
        funcao: dbProfile.funcao || 'Apoio',
        nome: dbProfile.nome,
        empresa: dbProfile.empresa,
        telefone: dbProfile.telefone
      });
    } catch (e) {
      console.error('Erro ao sincronizar perfil do MongoDB:', e.message);
      // Fallback if backend has an issue
      const isSuperAdminEmail = supabaseUser.email?.toLowerCase() === 'admin@cerimonial.com';
      setUser({
        ...supabaseUser,
        role: isSuperAdminEmail ? 'super_admin' : 'regular',
        funcao: isSuperAdminEmail ? 'Administrador' : 'Apoio'
      });
    }
  };

  // Initialize Auth state
  useEffect(() => {
    if (isMockAuth) {
      // Mock Mode Initialization
      const storedSession = localStorage.getItem('mock_session');
      if (storedSession) {
        try {
          const parsed = JSON.parse(storedSession);
          setSession(parsed);
          syncMongoDBProfile(parsed.access_token, parsed.user);
        } catch (e) {
          localStorage.removeItem('mock_session');
        }
      }
      setLoading(false);
    } else {
      // Supabase Real Initialization
      supabase.auth.getSession().then(({ data: { session: sbSession } }) => {
        if (sbSession) {
          setSession(sbSession);
          syncMongoDBProfile(sbSession.access_token, sbSession.user);
        } else {
          // Fallback to local session check if mock fallback token exists
          const localSession = localStorage.getItem('mock_session');
          if (localSession) {
            try {
              const parsed = JSON.parse(localSession);
              setSession(parsed);
              setUser(parsed.user);
            } catch (e) {
              localStorage.removeItem('mock_session');
            }
          } else {
            setUser(null);
          }
        }
        setLoading(false);
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, sbSession) => {
        if (sbSession) {
          setSession(sbSession);
          await syncMongoDBProfile(sbSession.access_token, sbSession.user);
        } else {
          const hasLocalMock = localStorage.getItem('mock_session');
          if (!hasLocalMock) {
            setUser(null);
            setSession(null);
          }
        }
        setLoading(false);
      });

      return () => subscription.unsubscribe();
    }
  }, []);

  // Sign In: PRIMARILY uses Supabase Auth, falls back to Backend only if offline/mock
  const login = async (email, password) => {
    setLoading(true);
    try {
      const isSuperAdminEmail = email.toLowerCase() === 'admin@cerimonial.com';

      // 1. If in mock mode, bypass immediately
      if (isMockAuth) {
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
        const response = await axios.post(`${apiUrl}/users/login`, { email, password });
        const data = response.data;
        localStorage.setItem('mock_session', JSON.stringify(data));
        setSession(data);
        setUser(data.user);
        return { data, error: null };
      }

      // 2. Real Supabase Auth login
      try {
        console.log('[Supabase Auth] Tentando login oficial...');
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        
        if (data.session) {
          localStorage.removeItem('mock_session'); // clear mock
          setSession(data.session);
          await syncMongoDBProfile(data.session.access_token, data.user);
          return { data, error: null };
        }
      } catch (sbError) {
        console.warn('[Supabase Auth] Falhou ou rejeitou. Tentando validação de contingência local...', sbError.message);
        
        // 3. Contingency check: If Supabase failed (or user was created locally in MongoDB instead),
        // we authenticate them against our backend local credentials (like admin@cerimonial.com / admin123 or registered staff)
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
        const response = await axios.post(`${apiUrl}/users/login`, { email, password });
        const data = response.data;
        
        localStorage.setItem('mock_session', JSON.stringify(data));
        setSession(data);
        setUser(data.user);
        return { data, error: null };
      }
    } catch (error) {
      console.error('Falha completa no login:', error);
      const errMsg = error.response?.data?.message || error.message || 'E-mail ou Senha incorretos. Verifique suas credenciais.';
      return { data: null, error: new Error(errMsg) };
    } finally {
      setLoading(false);
    }
  };

  // Logout / Sign Out
  const logout = async () => {
    setLoading(true);
    try {
      localStorage.removeItem('mock_session');
      if (!isMockAuth && supabase) {
        await supabase.auth.signOut();
      }
      setUser(null);
      setSession(null);
    } catch (error) {
      console.error('Erro ao sair:', error);
    } finally {
      setLoading(false);
    }
  };

  // Password Recovery Reset Request
  const resetPassword = async (email) => {
    try {
      if (isMockAuth) {
        console.log(`[Mock Reset] Email de redefinição enviado para: ${email}`);
        return { error: null };
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        return { error: null };
      }
    } catch (error) {
      console.error('Erro ao redefinir senha:', error);
      return { error };
    }
  };

  // Update password
  const updatePassword = async (newPassword) => {
    try {
      if (isMockAuth) {
        console.log('[Mock Update] Senha atualizada com sucesso');
        return { error: null };
      } else {
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        if (error) throw error;
        return { error: null };
      }
    } catch (error) {
      console.error('Erro ao atualizar senha:', error);
      return { error };
    }
  };

  const getAccessToken = () => {
    return session?.access_token || null;
  };

  return (
    <AuthContext.Provider value={{
      user,
      session,
      loading,
      login,
      register: async () => ({ data: null, error: new Error('Registro manual desativado.') }),
      logout,
      resetPassword,
      updatePassword,
      getAccessToken,
      isMock: isMockAuth
    }}>
      {children}
    </AuthContext.Provider>
  );
};
export { AuthContext };
