import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Calendar, 
  Briefcase, 
  Users, 
  UserCircle, 
  Sparkles,
  Search
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isMobileOpen, setIsMobileOpen }) => {
  const { user } = useAuth();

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
    if (item.name === 'Dashboard') {
      return isSuper || isReception;
    }
    if (item.name === 'Fornecedores' || item.name === 'Equipe') {
      return isSuper;
    }
    if (item.name === 'Recepção') {
      return isSuper || isReception;
    }
    return true; // 'Eventos' and 'Perfil' are visible to everyone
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

      {/* Permanently Slim & Narrow Sidebar (w-20) */}
      <aside 
        className={`
          fixed inset-y-0 left-0 z-40 flex flex-col bg-white border-r border-slate-150 transition-all duration-300 ease-in-out
          dark:bg-dark-200 dark:border-dark-100 w-20 overflow-visible
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          lg:static lg:h-screen shrink-0
        `}
      >
        {/* Sidebar Header - Only the Premium Wedding Logo */}
        <div className="flex h-16 items-center justify-center border-b border-slate-100 dark:border-dark-100 transition-colors overflow-visible">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-gold-400 text-white shadow-md shadow-rose-500/10">
            <Sparkles className="h-5.5 w-5.5 animate-pulse" />
          </div>
        </div>

        {/* Sidebar Navigation - Overflow Visible to let absolute popup tooltips display perfectly */}
        <nav className="flex-1 space-y-3 px-3 py-6 overflow-visible flex flex-col items-center">
          {filteredMenuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={handleLinkClick}
                className={({ isActive }) => `
                  flex items-center justify-center h-11 w-11 rounded-xl text-sm font-semibold transition-all group relative overflow-visible
                  ${isActive 
                    ? 'bg-rose-50 text-rose-500 dark:bg-rose-950/20 dark:text-gold-400 border border-rose-100 dark:border-gold-900/30' 
                    : 'text-slate-450 dark:text-slate-400 hover:text-rose-500 dark:hover:text-gold-400 hover:bg-rose-50/30 dark:hover:bg-dark-100'
                  }
                `}
              >
                <Icon className="h-5 w-5 shrink-0 transition-colors" />
                
                {/* 
                  PREMIUM FLOATING POPUP TOOLTIP
                  Positioned outside the w-20 boundary at left-16, with a matching pointer arrow
                */}
                <span className="absolute left-16 z-50 rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white opacity-0 pointer-events-none group-hover:opacity-100 transition-all duration-200 transform group-hover:translate-x-1 whitespace-nowrap shadow-xl border border-gold-400/20 dark:bg-dark-100 dark:text-gold-400 dark:border-dark-50">
                  {item.name}
                  {/* Left pointing arrow */}
                  <span className="absolute top-1/2 -translate-y-1/2 -left-1 w-2 h-2 bg-slate-900 dark:bg-dark-100 rotate-45 border-l border-b border-gold-400/20 dark:border-dark-50" />
                </span>
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
