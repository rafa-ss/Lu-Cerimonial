import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { 
  Calendar as CalendarIcon, 
  Briefcase, 
  Users, 
  CalendarCheck, 
  ArrowRight, 
  Eye, 
  Sparkles, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Check, 
  AlertCircle 
} from 'lucide-react';
import api from '../services/api';
import Button from '../components/Button';
import Input from '../components/Input';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const isAdmin = user?.role === 'super_admin' || ['Administrador', 'Cerimonialista', 'Mestre de Cerimônia'].includes(user?.funcao);
  const showStats = user?.role === 'super_admin' || ['Administrador', 'Mestre de Cerimônia'].includes(user?.funcao);

  // Calendar Navigation State
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(null); // format: { day, month, year }
  
  // Event Creation Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [prefilledDate, setPrefilledDate] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm();

  // 1. Fetch Dashboard general stats
  const { data: stats, isLoading: isStatsLoading, error: statsError } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const response = await api.get('/events/dashboard');
      return response.data;
    }
  });

  // 2. Fetch all events (to highlight and list on the calendar)
  const { data: allEvents = [] } = useQuery({
    queryKey: ['dashboard-all-events'],
    queryFn: async () => {
      const response = await api.get('/events');
      return Array.isArray(response.data) ? response.data : [];
    }
  });

  // 3. Create Event Mutation
  const createEventMutation = useMutation({
    mutationFn: async (data) => {
      const response = await api.post('/events', data);
      return response.data;
    },
    onSuccess: (savedData) => {
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-all-events'] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      setSuccessMessage('Evento agendado com sucesso!');
      setTimeout(() => setSuccessMessage(''), 3000);
      setIsCreateModalOpen(false);
      reset();
      
      // Optionally redirect to newly created event
      if (savedData?._id) {
        navigate(`/events/${savedData._id}`);
      }
    },
    onError: (err) => {
      setErrorMessage(err.response?.data?.message || 'Falha ao agendar evento.');
      setTimeout(() => setErrorMessage(''), 5000);
    }
  });

  if (isStatsLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500" />
      </div>
    );
  }

  if (statsError) {
    return (
      <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-lg">
        <p className="text-sm font-medium text-red-700">Erro ao carregar dados do painel: {statsError.message}</p>
      </div>
    );
  }

  const { totalEvents = 0, totalSuppliers = 0, totalStaff = 0, upcomingEvents = [] } = stats || {};

  const statCards = [
    {
      title: 'Total de Eventos',
      value: totalEvents,
      icon: CalendarIcon,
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

  // ==========================================
  // CUSTOM CALENDAR LOGIC
  // ==========================================

  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const daysOfWeek = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();

  // Create list of days for calendar render
  const calendarCells = [];
  for (let i = 0; i < firstDayIndex; i++) {
    calendarCells.push(null); // empty prefix padding
  }
  for (let day = 1; day <= daysInMonth; day++) {
    calendarCells.push(day);
  }

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Find events on a specific day
  const getEventsForDay = (day, m, y) => {
    return allEvents.filter(evt => {
      const d = new Date(evt.data);
      return (
        d.getFullYear() === y &&
        d.getMonth() === m &&
        d.getDate() === day
      );
    });
  };

  // Handle clicking a day in the calendar
  const handleDayClick = (day) => {
    if (!day) return;
    const clickedDay = { day, month, year };
    setSelectedDay(clickedDay);

    // Format clicked date to YYYY-MM-DD for pre-filling create event input
    const formattedMonth = String(month + 1).padStart(2, '0');
    const formattedDay = String(day).padStart(2, '0');
    const dateStr = `${year}-${formattedMonth}-${formattedDay}`;
    setPrefilledDate(dateStr);

    if (isAdmin) {
      // Pre-fill react hook form date input and open create event modal
      setValue('data', dateStr);
      setIsCreateModalOpen(true);
    }
  };

  const onSubmit = (data) => {
    createEventMutation.mutate(data);
  };

  const formatEventDate = (dateStr) => {
    if (!dateStr) return '';
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(new Date(dateStr));
  };

  // Selected day event details
  const selectedDayEvents = selectedDay 
    ? getEventsForDay(selectedDay.day, selectedDay.month, selectedDay.year)
    : [];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-rose-500 to-gold-400 text-white rounded-2xl p-6 shadow-md shadow-rose-500/10 relative overflow-hidden dark:from-dark-200 dark:to-dark-100 dark:border dark:border-dark-100 transition-colors">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-white/5 rounded-full pointer-events-none" />
        <div className="absolute right-20 bottom-0 translate-y-12 w-48 h-48 bg-white/5 rounded-full pointer-events-none" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <Sparkles className="h-5 w-5 text-gold-250 animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-wider text-rose-100 dark:text-slate-400">Painel de Controle</span>
            </div>
            <h2 className="text-xl md:text-2xl font-bold tracking-tight dark:text-gold-400">Seja bem-vindo de volta!</h2>
            <p className="text-sm text-rose-50 dark:text-slate-300 mt-1">Lu Cerimonial está operando com sucesso. Clique em qualquer dia do calendário para agendar um novo cerimonial.</p>
          </div>
        </div>
      </div>

      {/* Summary Statistics Grid */}
      {showStats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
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
      )}

      {/* Toast Notifications */}
      {successMessage && (
        <div className="bg-emerald-50 border-l-4 border-emerald-500 p-3 rounded-lg text-xs font-semibold text-emerald-700 flex items-center gap-1.5 animate-fadeIn">
          <Check className="h-4.5 w-4.5 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="bg-red-50 border-l-4 border-red-500 p-3 rounded-lg text-xs font-semibold text-red-700 flex items-center gap-1.5">
          <AlertCircle className="h-4.5 w-4.5 text-red-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Two-Column Layout: Main stats on left, Luxury Interactive Calendar on right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Upcoming Events List */}
        <div className="lg:col-span-2 space-y-6">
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
                {isAdmin && (
                  <button 
                    onClick={() => {
                      setPrefilledDate('');
                      setValue('data', '');
                      setIsCreateModalOpen(true);
                    }}
                    className="mt-4 text-xs font-bold text-rose-500 dark:text-gold-400 hover:underline"
                  >
                    Criar um novo evento agora
                  </button>
                )}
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
                            <p className="font-bold text-slate-700 dark:text-slate-300">{formatEventDate(event.data)}</p>
                            <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold">{event.horario}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-600 dark:text-slate-400 truncate max-w-[180px]">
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

        {/* Right Column: Interactive Luxury Calendar */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm dark:bg-dark-200 dark:border-dark-100 transition-colors">
            {/* Calendar Header with Navigation */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-dark-100 mb-4">
              <h3 className="font-extrabold text-slate-800 dark:text-white text-sm">
                {monthNames[month]} <span className="text-gold-500 dark:text-gold-450 font-bold">{year}</span>
              </h3>
              <div className="flex gap-1">
                <button
                  onClick={handlePrevMonth}
                  className="p-1 rounded border border-slate-200 hover:bg-slate-50 text-slate-500 dark:border-dark-50 dark:hover:bg-dark-100 dark:text-slate-400"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={handleNextMonth}
                  className="p-1 rounded border border-slate-200 hover:bg-slate-50 text-slate-500 dark:border-dark-50 dark:hover:bg-dark-100 dark:text-slate-400"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Days of Week Header */}
            <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-slate-400 dark:text-gold-400/80 mb-2">
              {daysOfWeek.map((day, idx) => (
                <div key={idx} className="py-1">{day}</div>
              ))}
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-1.5 text-center text-sm font-semibold">
              {calendarCells.map((day, idx) => {
                if (day === null) {
                  return <div key={`empty-${idx}`} className="p-2" />; // padding cell
                }

                // Check if this day has events
                const dayEvents = getEventsForDay(day, month, year);
                const hasEvents = dayEvents.length > 0;
                
                // Highlight today
                const today = new Date();
                const isToday = today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;

                return (
                  <button
                    key={`day-${day}`}
                    onClick={() => handleDayClick(day)}
                    className={`
                      p-2 rounded-xl transition-all relative group flex items-center justify-center h-9 w-full font-bold
                      ${isToday 
                        ? 'bg-rose-500 text-white shadow shadow-rose-500/20' 
                        : hasEvents 
                          ? 'bg-rose-50 text-rose-500 dark:bg-rose-950/20 dark:text-gold-400 border border-rose-100 dark:border-gold-900/20' 
                          : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-dark-100'
                      }
                    `}
                  >
                    <span>{day}</span>
                    {/* Golden dot representing scheduled events */}
                    {hasEvents && !isToday && (
                      <span className="absolute bottom-1 h-1.5 w-1.5 rounded-full bg-gold-400 dark:bg-gold-400" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Info notice */}
            {isAdmin && (
              <p className="text-[10px] text-slate-400 dark:text-slate-500 text-center font-semibold mt-4">
                💡 Clique em qualquer dia para agendar um novo cerimonial para essa data.
              </p>
            )}
          </div>

          {/* Selected Day Event List Detail Card */}
          {selectedDay && (
            <div className="bg-rose-50/20 border border-rose-100/40 rounded-2xl p-4 space-y-3 dark:bg-dark-200 dark:border-dark-100 transition-colors animate-fadeIn">
              <div className="flex justify-between items-center pb-2 border-b border-rose-100/20 dark:border-dark-100">
                <p className="text-xs font-extrabold uppercase tracking-widest text-rose-500 dark:text-gold-400">
                  Agenda do dia: {String(selectedDay.day).padStart(2, '0')}/{String(selectedDay.month + 1).padStart(2, '0')}/{selectedDay.year}
                </p>
                <button onClick={() => setSelectedDay(null)} className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-white">Fechar</button>
              </div>

              {selectedDayEvents.length === 0 ? (
                <div className="text-center py-4">
                  <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold">Nenhum evento agendado para esta data.</p>
                  {isAdmin && (
                    <Button 
                      variant="link" 
                      onClick={() => setIsCreateModalOpen(true)} 
                      className="mt-1.5 text-xs font-bold text-rose-500 dark:text-gold-400"
                    >
                      Agendar agora
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {selectedDayEvents.map(evt => (
                    <div 
                      key={evt._id}
                      onClick={() => navigate(`/events/${evt._id}`)}
                      className="bg-white p-3 rounded-xl border border-slate-100 dark:bg-dark-100 dark:border-dark-50 shadow-sm hover:shadow-md cursor-pointer transition-all flex justify-between items-center"
                    >
                      <div className="overflow-hidden pr-2">
                        <p className="font-bold text-xs text-slate-800 dark:text-white truncate">{evt.nome}</p>
                        <p className="text-[10px] text-slate-450 dark:text-slate-400 font-semibold truncate">Local: {evt.local}</p>
                      </div>
                      <Eye className="h-4 w-4 text-rose-500 dark:text-gold-400 shrink-0" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

      </div>

      {/* Create Event Modal */}
      {isAdmin && isCreateModalOpen && (
        <Modal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title={`Agendar Novo Cerimonial (${prefilledDate ? formatEventDate(prefilledDate) : 'Nova Data'})`}
          size="lg"
        >
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Nome do Evento *"
                name="nome"
                placeholder="Ex: Casamento de Marina & Eduardo"
                error={errors.nome?.message}
                {...register('nome', { required: 'Nome do evento é obrigatório' })}
              />
              <Input
                label="Tipo do Evento *"
                name="tipo"
                type="select"
                placeholder="Selecione o Tipo"
                options={[
                  { value: 'Casamento', label: 'Casamento' },
                  { value: '15 anos', label: '15 anos' },
                  { value: '1 ano', label: '1 ano' },
                  { value: 'Formatura', label: 'Formatura' },
                  { value: 'Corporativo', label: 'Corporativo' },
                  { value: 'Outro', label: 'Outro' }
                ]}
                error={errors.tipo?.message}
                {...register('tipo', { required: 'Tipo do evento é obrigatório' })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Data do Evento *"
                name="data"
                type="date"
                error={errors.data?.message}
                {...register('data', { required: 'Data é obrigatória' })}
              />
              <Input
                label="Horário de Início *"
                name="horario"
                placeholder="Ex: 19:00"
                error={errors.horario?.message}
                {...register('horario', { required: 'Horário de início é obrigatório' })}
              />
            </div>

            <Input
              label="Local do Evento *"
              name="local"
              placeholder="Ex: Mansão das Flores, Salão de Festas, Chácara Recanto..."
              error={errors.local?.message}
              {...register('local', { required: 'Local do evento é obrigatório' })}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Nome do Cliente Responsável *"
                name="cliente"
                placeholder="Ex: Marina de Souza (Noiva)"
                error={errors.cliente?.message}
                {...register('cliente', { required: 'Nome do cliente é obrigatório' })}
              />
              <Input
                label="Telefone de Contato *"
                name="telefone"
                placeholder="Ex: (11) 99999-8888"
                error={errors.telefone?.message}
                {...register('telefone', { required: 'Telefone de contato é obrigatório' })}
              />
            </div>

            <Input
              label="Observações do Evento"
              name="observacoes"
              type="textarea"
              placeholder="Ex: Cerimônia no local. Exige atenção especial com a rampa de acesso dos padrinhos. Mesa de doces posicionada no centro..."
              error={errors.observacoes?.message}
              {...register('observacoes')}
            />

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-dark-100">
              <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" loading={createEventMutation.isPending}>
                Agendar e Criar Evento
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Dashboard;
