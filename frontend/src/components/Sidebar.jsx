import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Calendar, 
  Briefcase, 
  Users, 
  UserCircle, 
  ChevronLeft, 
  ChevronRight,
  LogOut,
  Sparkles,
  Search
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isCollapsed, setIsCollapsed, isMobileOpen, setIsMobileOpen }) => {
  const { logout, user } = manageSidebarAuth();

  function manageSidebarAuth() {
    return useAuth();
  }

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Eventos', path: '/events', icon: Calendar },
    { name: 'Recepção', path: '/reception', icon: Search },
    { name: 'Fornecedores', path: '/suppliers', icon: Briefcase },
    { name: 'Equipe', path: '/staff', icon: Users },
    { name: 'Perfil', path: '/profile', icon: UserCircle },
  ];

  const funcao = user?.funcao || 'Apoio';
  const isSuper = user?.role === 'super_admin' || ['Administrador', 'Cerimonialista', 'Mestre de Cerimônia'].includes(funcao);
  const isReception = ['Recepcionista', 'Portaria'].includes(funcao);

  // Filter sidebar options based on role/function
  const filteredMenuItems = menuItems.filter(item => {
    // 1. Dashboard is visible to Admins, Cerimonialistas, and Recepcionistas
    if (item.name === 'Dashboard') {
      return isSuper || isReception;
    }
    // 2. Fornecedores and Equipe are only for Super Admins / Master Data managers
    if (item.name === 'Fornecedores' || item.name === 'Equipe') {
      return isSuper;
    }
    // 3. Recepção is visible to Super Admins, Cerimonialistas, Recepcionistas, and Portarias
    if (item.name === 'Recepção') {
      return isSuper || isReception;
    }
    // 4. 'Eventos' and 'Perfil' are visible to everyone
    return true;
  });

  const handleLinkClick = () => {
    setIsMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Sidebar Overlay */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-955/20 backdrop-blur-sm lg:hidden dark:bg-black/60"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside 
        className={`
          fixed inset-y-0 left-0 z-40 flex flex-col bg-white border-r border-slate-150 transition-all duration-300 ease-in-out
          dark:bg-dark-200 dark:border-dark-100
          ${isCollapsed ? 'w-20' : 'w-64'}
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          lg:static lg:h-screen
        `}
      >
        {/* Sidebar Header */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-slate-100 dark:border-dark-100 transition-colors">
          <div className="flex items-center gap-2.5 overflow-hidden pl-1.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-gold-400 text-white shadow-md shadow-rose-500/10">
              <Sparkles className="h-5 w-5" />
            </div>
            {!isCollapsed && (
              <span className="text-base font-bold tracking-tight text-slate-800 dark:text-white whitespace-nowrap">
                Cerimonial<span className="text-gold-400 font-bold dark:text-gold-400">Gold</span>
              </span>
            )}
          </div>

          {/* Collapse Button (Desktop only) */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-400 hover:text-slate-650 hover:bg-slate-50 dark:bg-dark-200 dark:border-dark-50 dark:text-slate-400 dark:hover:bg-dark-50 dark:hover:text-slate-200 shadow-sm"
          >
            {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {/* Sidebar Navigation */}
        <nav className="flex-1 space-y-1.5 px-3 py-4 overflow-y-auto">
          {filteredMenuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={handleLinkClick}
                className={({ isActive }) => `
                  flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all group relative
                  ${isActive 
                    ? 'bg-rose-50 text-rose-500 border-l-4 border-rose-500 dark:bg-rose-950/20 dark:text-gold-400 dark:border-gold-400' 
                    : 'text-slate-500 dark:text-slate-400 hover:text-rose-500 dark:hover:text-gold-400 hover:bg-rose-50/50 dark:hover:bg-dark-100'
                  }
                `}
              >
                <Icon className={`h-5 w-5 shrink-0 transition-colors ${isCollapsed ? 'mx-auto' : ''}`} />
                {!isCollapsed && <span className="truncate">{item.name}</span>}
                {isCollapsed && (
                  <span className="absolute left-20 z-50 rounded-md bg-slate-900 px-2 py-1.5 text-xs font-semibold text-white opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-md dark:bg-dark-50 dark:text-gold-400">
                    {item.name}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Sidebar Footer User & Logout */}
        <div className="border-t border-slate-100 dark:border-dark-100 p-3 space-y-2.5 transition-colors">
          {!isCollapsed && user && (
            <div className="flex items-center gap-3 px-3 py-1">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-50 border border-rose-100 font-extrabold text-sm text-rose-500 dark:bg-dark-50 dark:border-dark-100 dark:text-gold-400">
                {user.nome?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                  {user.nome || 'Usuário Cerimonial'}
                </p>
                <p className="text-[10px] text-slate-400 dark:text-slate-550 truncate">
                  {user.funcao || 'Apoio'}
                </p>
              </div>
            </div>
          )}

          <button
            onClick={logout}
            className={`
              flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-red-500 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/20 dark:hover:text-red-400 transition-all group relative
              ${isCollapsed ? 'justify-center' : ''}
            `}
          >
            <LogOut className="h-5 w-5 shrink-0" />
            {!isCollapsed && <span>Sair do Sistema</span>}
            {isCollapsed && (
              <span className="absolute left-20 z-50 rounded-md bg-red-600 px-2 py-1.5 text-xs font-semibold text-white opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-md">
                Sair
              </span>
            )}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
