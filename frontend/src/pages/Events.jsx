import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { 
  Plus, 
  Search, 
  Calendar, 
  Clock, 
  MapPin, 
  User, 
  Phone, 
  Sparkles, 
  Trash2, 
  Edit, 
  ArrowRight,
  Check,
  AlertCircle,
  ShieldCheck,
  Eye
} from 'lucide-react';
import api from '../services/api';
import Button from '../components/Button';
import Input from '../components/Input';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';

const Events = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === 'super_admin' || ['Administrador', 'Cerimonialista', 'Mestre de Cerimônia'].includes(user?.funcao);

  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm();

  // Fetch Events
  const { data: events = [], isLoading } = useQuery({
    queryKey: ['events', search],
    queryFn: async () => {
      const response = await api.get('/events', { params: { search } });
      return response.data;
    }
  });

  // Create or Update Event Mutation
  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (editingEvent) {
        const response = await api.put(`/events/${editingEvent._id}`, data);
        return response.data;
      } else {
        const response = await api.post('/events', data);
        return response.data;
      }
    },
    onSuccess: (savedData) => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      setSuccessMessage(editingEvent ? 'Evento atualizado com sucesso!' : 'Evento criado com sucesso!');
      setTimeout(() => setSuccessMessage(''), 3000);
      handleCloseModal();
      
      if (!editingEvent && savedData?._id) {
        navigate(`/events/${savedData._id}`);
      }
    },
    onError: (err) => {
      setErrorMessage(err.response?.data?.message || 'Ocorreu um erro ao salvar o evento.');
      setTimeout(() => setErrorMessage(''), 5000);
    }
  });

  // Delete Event Mutation
  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const response = await api.delete(`/events/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      setSuccessMessage('Evento excluído com sucesso.');
      setTimeout(() => setSuccessMessage(''), 3000);
    },
    onError: (err) => {
      setErrorMessage(err.response?.data?.message || 'Ocorreu um erro ao excluir o evento.');
      setTimeout(() => setErrorMessage(''), 5000);
    }
  });

  const handleOpenAddModal = () => {
    if (!isAdmin) return;
    setEditingEvent(null);
    reset();
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (e, event) => {
    e.stopPropagation();
    if (!isAdmin) return;
    setEditingEvent(event);
    reset();
    setValue('nome', event.nome);
    setValue('tipo', event.tipo);
    const formattedDate = event.data ? new Date(event.data).toISOString().split('T')[0] : '';
    setValue('data', formattedDate);
    setValue('horario', event.horario);
    setValue('local', event.local);
    setValue('cliente', event.cliente);
    setValue('telefone', event.telefone);
    setValue('observacoes', event.observacoes);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingEvent(null);
    reset();
  };

  const handleDelete = (e, id, name) => {
    e.stopPropagation();
    if (!isAdmin) return;
    if (window.confirm(`ATENÇÃO: Você tem certeza que deseja excluir o evento "${name}"?\nTodos os convidados, fornecedores e equipe vinculados serão apagados permanentemente.`)) {
      deleteMutation.mutate(id);
    }
  };

  const onSubmit = (data) => {
    saveMutation.mutate(data);
  };

  const tipoOptions = [
    { value: 'Casamento', label: 'Casamento' },
    { value: '15 anos', label: '15 anos' },
    { value: '1 ano', label: '1 ano' },
    { value: 'Formatura', label: 'Formatura' },
    { value: 'Corporativo', label: 'Corporativo' },
    { value: 'Outro', label: 'Outro' }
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
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white">Meus Eventos</h2>
            {isAdmin && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-50 text-rose-500 border border-rose-100 dark:bg-rose-950/20 dark:text-gold-400 dark:border-gold-900/30 uppercase tracking-wider">
                <ShieldCheck className="h-3 w-3" /> Super Adm
              </span>
            )}
          </div>
          <p className="text-sm text-slate-400 dark:text-slate-500 font-medium">Gerencie e configure todos os casamentos, recepções e cerimoniais.</p>
        </div>
        {isAdmin ? (
          <Button 
            variant="primary" 
            onClick={handleOpenAddModal}
            icon={Plus}
            className="shadow-sm shrink-0"
          >
            Novo Evento
          </Button>
        ) : (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm dark:bg-dark-200 dark:border-dark-100 dark:text-gold-400">
            <AlertCircle className="h-4.5 w-4.5 text-amber-600 dark:text-gold-450 shrink-0" />
            <span>Modo Leitor: Apenas o Super Adm pode criar eventos</span>
          </div>
        )}
      </div>

      {/* Notifications */}
      {successMessage && (
        <div className="bg-emerald-50 border-l-4 border-emerald-500 p-3 rounded-lg text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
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

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          type="text"
          placeholder="Pesquisar evento por nome, cliente ou local..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-rose-400 focus:border-rose-450 dark:bg-dark-200 dark:border-dark-100 dark:text-slate-100 dark:placeholder-slate-500 shadow-sm"
        />
      </div>

      {/* Events Grid */}
      {isLoading ? (
        <div className="flex justify-center items-center h-48">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500" />
        </div>
      ) : events.length === 0 ? (
        <div className="bg-white border border-slate-100 p-12 text-center rounded-2xl shadow-sm dark:bg-dark-200 dark:border-dark-100 transition-colors">
          <Calendar className="h-10 w-10 text-slate-300 dark:text-slate-650 mx-auto mb-3" />
          <p className="text-sm text-slate-400 dark:text-slate-500 font-medium">Nenhum evento cadastrado.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => (
            <div 
              key={event._id}
              onClick={() => navigate(`/events/${event._id}`)}
              className="group relative bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between dark:bg-dark-200 dark:border-dark-100"
            >
              <div>
                {/* Event Type & Action buttons */}
                <div className="flex justify-between items-center mb-4">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-500 dark:bg-rose-950/20 dark:text-gold-400 border dark:border-gold-900/30">
                    {event.tipo}
                  </span>
                  {isAdmin && (
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => handleOpenEditModal(e, event)}
                        className="p-1 text-slate-450 hover:text-slate-700 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-dark-100 rounded transition-colors"
                        title="Editar informações do evento"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={(e) => handleDelete(e, event._id, event.nome)}
                        className="p-1 text-red-400 hover:text-red-650 hover:bg-red-50 dark:hover:bg-red-950/20 rounded transition-colors"
                        title="Excluir evento"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Event Name */}
                <h3 className="text-base font-bold text-slate-800 dark:text-slate-200 tracking-tight group-hover:text-rose-500 dark:group-hover:text-gold-400 transition-colors mb-4">
                  {event.nome}
                </h3>

                {/* Event Details */}
                <div className="space-y-2.5 text-xs text-slate-500 dark:text-slate-400 font-semibold">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-rose-400 dark:text-gold-400 shrink-0" />
                    <span className="text-slate-750 dark:text-slate-200 font-bold">{formatDate(event.data)}</span>
                    <span className="text-slate-300 dark:text-dark-50">|</span>
                    <Clock className="h-4 w-4 text-rose-450 dark:text-gold-450 shrink-0" />
                    <span>{event.horario}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-rose-400 dark:text-gold-400 shrink-0" />
                    <span className="truncate" title={event.local}>{event.local}</span>
                  </div>

                  <div className="flex items-center gap-2 border-t border-slate-50 dark:border-dark-100 pt-2.5 mt-2.5">
                    <User className="h-4 w-4 text-rose-400 dark:text-gold-400 shrink-0" />
                    <span className="text-slate-650 dark:text-slate-300 font-bold">{event.cliente}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-rose-400 dark:text-gold-400 shrink-0" />
                    <span>{event.telefone}</span>
                  </div>
                </div>
              </div>

              {/* Card Footer action */}
              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-dark-100 flex items-center justify-between text-xs font-bold text-rose-500 dark:text-gold-400 group-hover:text-rose-600 dark:group-hover:text-gold-300 transition-colors uppercase tracking-wider">
                <span>{isAdmin ? 'Gerenciar Evento' : 'Visualizar Evento'}</span>
                <ArrowRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {isAdmin && isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          title={editingEvent ? 'Editar Informações do Evento' : 'Criar Novo Evento'}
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
                options={tipoOptions}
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
              <Button variant="outline" onClick={handleCloseModal}>
                Cancelar
              </Button>
              <Button type="submit" loading={saveMutation.isPending}>
                {editingEvent ? 'Salvar Alterações' : 'Criar Evento'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Events;
