import React from 'react';
import { Menu, CalendarDays, Sun, Moon } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const Header = ({ setIsMobileOpen, theme, toggleTheme }) => {
  const location = useLocation();

  // Determine current page title based on path
  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/dashboard') return 'Dashboard';
    if (path === '/events') return 'Gerenciamento de Eventos';
    if (path.startsWith('/events/')) return 'Detalhes do Evento';
    if (path === '/suppliers') return 'Cadastro de Fornecedores';
    if (path === '/staff') return 'Cadastro da Equipe';
    if (path === '/profile') return 'Meu Perfil';
    return 'Cerimonial & Eventos';
  };

  const getTodayFormatted = () => {
    return new Intl.DateTimeFormat('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(new Date());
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

        {/* Page Title */}
        <div className="flex flex-col">
          <h1 className="text-lg font-bold text-slate-800 dark:text-gold-400 tracking-tight transition-colors">
            {getPageTitle()}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-dark-50 dark:text-slate-400 dark:hover:bg-dark-50 dark:hover:text-slate-250 transition-colors focus:outline-none"
          title={theme === 'light' ? 'Ativar Modo Escuro' : 'Ativar Modo Claro'}
        >
          {theme === 'light' ? (
            <Moon className="h-4.5 w-4.5 text-rose-500" />
          ) : (
            <Sun className="h-4.5 w-4.5 text-gold-400" />
          )}
        </button>

        {/* Date Display (Desktop only) */}
        <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider transition-colors">
          <CalendarDays className="h-4 w-4 shrink-0 text-rose-400 dark:text-gold-400" />
          <span>{getTodayFormatted()}</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
