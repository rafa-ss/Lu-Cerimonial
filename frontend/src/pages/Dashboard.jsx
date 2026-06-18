import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Calendar, Briefcase, Users, CalendarCheck, ArrowRight, Eye, Sparkles } from 'lucide-react';
import api from '../services/api';

const Dashboard = () => {
  const navigate = useNavigate();

  // Fetch Dashboard Stats
  const { data: stats, isLoading, error } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const response = await api.get('/events/dashboard');
      return response.data;
    },
    refetchInterval: 10000 // refetch every 10 seconds to keep stats live
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-lg">
        <p className="text-sm font-medium text-red-700">Erro ao carregar dados do painel: {error.message}</p>
      </div>
    );
  }

  const { totalEvents = 0, totalSuppliers = 0, totalStaff = 0, upcomingEvents = [] } = stats || {};

  const statCards = [
    {
      title: 'Total de Eventos',
      value: totalEvents,
      icon: Calendar,
      iconBg: 'bg-rose-50 text-rose-500 dark:bg-rose-950/20 dark:text-gold-400'
    },
    {
      title: 'Total de Fornecedores',
      value: totalSuppliers,
      icon: Briefcase,
      iconBg: 'bg-gold-50 text-gold-500 dark:bg-gold-950/20 dark:text-gold-450'
    },
    {
      title: 'Integrantes da Equipe',
      value: totalStaff,
      icon: Users,
      iconBg: 'bg-rose-50/50 text-rose-500 dark:bg-dark-100 dark:text-gold-400'
    }
  ];

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(new Date(dateStr));
  };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-rose-500 to-gold-400 text-white rounded-2xl p-6 shadow-md shadow-rose-500/10 relative overflow-hidden dark:from-dark-200 dark:to-dark-100 dark:border dark:border-dark-100 transition-colors">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-white/5 rounded-full pointer-events-none" />
        <div className="absolute right-20 bottom-0 translate-y-12 w-48 h-48 bg-white/5 rounded-full pointer-events-none" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <Sparkles className="h-5 w-5 text-gold-200 dark:text-gold-400 animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-wider text-rose-100 dark:text-slate-400">Painel de Controle</span>
            </div>
            <h2 className="text-xl md:text-2xl font-bold tracking-tight dark:text-gold-400">Seja bem-vindo de volta!</h2>
            <p className="text-sm text-rose-50 dark:text-slate-300 mt-1">Sua empresa de cerimonial de luxo está totalmente integrada. Veja os destaques dos seus agendamentos abaixo.</p>
          </div>
        </div>
      </div>

      {/* Summary Statistics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div 
              key={idx}
              className="flex items-center justify-between p-6 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md transition-all dark:bg-dark-200 dark:border-dark-100"
            >
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider dark:text-slate-500">{card.title}</span>
                <p className="text-3xl font-extrabold text-slate-800 dark:text-gold-400 transition-colors">{card.value}</p>
              </div>
              <div className={`p-3 rounded-xl ${card.iconBg} shrink-0`}>
                <Icon className="h-6 w-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Upcoming Events Section */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden dark:bg-dark-200 dark:border-dark-100 transition-colors">
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-dark-100">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-rose-50 text-rose-500 rounded-lg shrink-0 dark:bg-dark-100 dark:text-gold-400">
              <CalendarCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-white">Próximos Eventos</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mt-0.5">Calendário da assessoria</p>
            </div>
          </div>
          <button 
            onClick={() => navigate('/events')}
            className="inline-flex items-center gap-1 text-xs font-bold text-rose-500 hover:text-rose-600 dark:text-gold-400 dark:hover:text-gold-300 transition-colors uppercase tracking-wider"
          >
            <span>Ver Todos</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {upcomingEvents.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm text-slate-400 dark:text-slate-500 font-medium">Nenhum evento agendado para os próximos dias.</p>
            <button 
              onClick={() => navigate('/events')}
              className="mt-4 text-xs font-bold text-rose-500 dark:text-gold-400 hover:underline"
            >
              Criar um novo evento agora
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-xs font-bold uppercase tracking-wider text-slate-400 dark:bg-dark-100 dark:text-slate-400 dark:border-dark-100">
                  <th className="px-6 py-4">Evento / Cliente</th>
                  <th className="px-6 py-4">Tipo</th>
                  <th className="px-6 py-4">Data e Hora</th>
                  <th className="px-6 py-4">Local</th>
                  <th className="px-6 py-4 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm dark:divide-dark-100">
                {upcomingEvents.map((event) => (
                  <tr key={event._id} className="hover:bg-slate-50/50 dark:hover:bg-dark-100/50 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-bold text-slate-800 dark:text-slate-200">{event.nome}</p>
                        <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold">{event.cliente}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-gold-400 border dark:border-gold-900/30">
                        {event.tipo}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-bold text-slate-700 dark:text-slate-300">{formatDate(event.data)}</p>
                        <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold">{event.horario}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400 truncate max-w-[200px]">
                      {event.local}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => navigate(`/events/${event._id}`)}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 dark:text-gold-400 dark:hover:bg-dark-100 rounded-lg transition-colors inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider"
                      >
                        <Eye className="h-4 w-4 shrink-0" />
                        <span>Gerenciar</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
