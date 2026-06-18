import React from 'react';
import { Menu, Sun, Moon, LogOut } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Header = ({ setIsMobileOpen, theme, toggleTheme }) => {
  const { user, logout } = useAuth();
  const location = useLocation();

  // Determine current page title based on path
  const getPageTitle = () => {
    const path = location.pathname;
    // On Dashboard, display "Lu Cerimonial" instead
    if (path === '/dashboard') return 'Lu Cerimonial';
    if (path === '/events') return 'Gerenciamento de Eventos';
    if (path.startsWith('/events/')) return 'Detalhes do Evento';
    if (path === '/suppliers') return 'Cadastro de Fornecedores';
    if (path === '/staff') return 'Cadastro da Equipe';
    if (path === '/profile') return 'Meu Perfil';
    return 'Lu Cerimonial';
  };

  return (
    <header className="h-16 flex items-center justify-between px-6 bg-white border-b border-slate-100 dark:bg-dark-200 dark:border-dark-100 transition-colors">
      <div className="flex items-center gap-4">
        {/* Mobile Hamburger Menu */}
        <button
          onClick={() => setIsMobileOpen(prev => !prev)}
          className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:border-dark-50 dark:text-slate-400 dark:hover:bg-dark-50 dark:hover:text-slate-200 lg:hidden focus:outline-none transition-colors"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Page Title / Brand Name */}
        <div className="flex flex-col">
          <h1 
            className="text-lg font-bold text-slate-800 dark:text-gold-400 tracking-tight transition-colors"
            style={location.pathname === '/dashboard' ? { fontFamily: 'Georgia, serif' } : {}}
          >
            {getPageTitle()}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Discreet Theme Toggle Button (No borders, subtle hover effect) */}
        <button
          onClick={toggleTheme}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-650 hover:bg-slate-50 dark:text-slate-500 dark:hover:bg-dark-100 dark:hover:text-slate-200 transition-colors focus:outline-none"
          title={theme === 'light' ? 'Ativar Modo Escuro' : 'Ativar Modo Claro'}
        >
          {theme === 'light' ? (
            <Moon className="h-4 w-4 text-rose-500" />
          ) : (
            <Sun className="h-4 w-4 text-gold-400" />
          )}
        </button>

        {/* User Identity & Logout Button (Moved from sidebar to top-right) */}
        {user && (
          <div className="flex items-center gap-3 pl-3 border-l border-slate-100 dark:border-dark-100">
            <div className="flex flex-col text-right hidden sm:flex">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{user.nome || 'Usuário'}</span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">{user.funcao || 'Apoio'}</span>
            </div>
            
            {/* User Initial Avatar */}
            <div className="h-8 w-8 rounded-full bg-rose-50 border border-rose-100 dark:bg-dark-50 dark:border-dark-100 font-extrabold text-xs text-rose-500 dark:text-gold-450 flex items-center justify-center">
              {user.nome?.charAt(0).toUpperCase() || 'U'}
            </div>

            {/* Logout icon link */}
            <button
              onClick={logout}
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all focus:outline-none"
              title="Sair do Sistema"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
