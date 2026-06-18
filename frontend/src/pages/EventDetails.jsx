import React, { useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import * as XLSX from 'xlsx';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  User, 
  Phone, 
  ArrowLeft, 
  Info, 
  Users, 
  Briefcase, 
  Award,
  Check, 
  AlertCircle,
  Plus,
  Trash2,
  Edit,
  Search,
  Upload,
  FileSpreadsheet,
  X,
  ShieldCheck
} from 'lucide-react';
import api from '../services/api';
import Button from '../components/Button';
import Input from '../components/Input';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);

  const { user } = useAuth();
  const isAdmin = user?.role === 'super_admin';

  // Active Tab: 'info', 'guests', 'suppliers', 'staff'
  const [activeTab, setActiveTab] = useState('info');

  // Search parameters
  const [guestSearch, setGuestSearch] = useState('');

  // Modals status
  const [isGuestModalOpen, setIsGuestModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isAddSupplierModalOpen, setIsAddSupplierModalOpen] = useState(false);
  const [isAddStaffModalOpen, setIsAddStaffModalOpen] = useState(false);

  // Editing state for guests
  const [editingGuest, setEditingGuest] = useState(null);

  // Success / Error alerts
  const [toastSuccess, setToastSuccess] = useState('');
  const [toastError, setToastError] = useState('');

  // Import Results State
  const [importResults, setImportResults] = useState(null);

  // React Hook Forms
  const { register: regEvent, handleSubmit: handleSubEvent, setValue: setValEvent, formState: { errors: errEvent } } = useForm();
  const { register: regGuest, handleSubmit: handleSubGuest, setValue: setValGuest, reset: resetGuestForm, formState: { errors: errGuest } } = useForm();

  // Selected supplier & staff values
  const [selectedSupplierId, setSelectedSupplierId] = useState('');
  const [selectedStaffId, setSelectedStaffId] = useState('');

  // ==========================================
  // 1. DATA FETCHING (TanStack Query)
  // ==========================================

  // A. Fetch Event Details
  const { data: event, isLoading: isEventLoading, error: eventError } = useQuery({
    queryKey: ['event', id],
    queryFn: async () => {
      const response = await api.get(`/events/${id}`);
      const evt = response.data;
      
      setValEvent('nome', evt.nome);
      setValEvent('tipo', evt.tipo);
      setValEvent('data', evt.data ? new Date(evt.data).toISOString().split('T')[0] : '');
      setValEvent('horario', evt.horario);
      setValEvent('local', evt.local);
      setValEvent('cliente', evt.cliente);
      setValEvent('telefone', evt.telefone);
      setValEvent('observacoes', evt.observacoes);
      return evt;
    }
  });

  // B. Fetch Event Guests
  const { data: guests = [] } = useQuery({
    queryKey: ['event-guests', id, guestSearch],
    queryFn: async () => {
      const response = await api.get(`/events/${id}/guests`, { params: { search: guestSearch } });
      return response.data;
    }
  });

  // C. Fetch Event Suppliers
  const { data: eventSuppliers = [] } = useQuery({
    queryKey: ['event-suppliers', id],
    queryFn: async () => {
      const response = await api.get(`/events/${id}/suppliers`);
      return response.data;
    }
  });

  // D. Fetch Event Staff
  const { data: eventStaff = [] } = useQuery({
    queryKey: ['event-staff', id],
    queryFn: async () => {
      const response = await api.get(`/events/${id}/staff`);
      return response.data;
    }
  });

  // E. Fetch General Suppliers list
  const { data: allSuppliers = [] } = useQuery({
    queryKey: ['all-suppliers'],
    queryFn: async () => {
      const response = await api.get('/suppliers');
      return response.data;
    }
  });

  // F. Fetch General Staff list
  const { data: allStaff = [] } = useQuery({
    queryKey: ['all-staff'],
    queryFn: async () => {
      const response = await api.get('/staff');
      return response.data;
    }
  });

  // ==========================================
  // 2. MUTATIONS
  // ==========================================

  const showSuccess = (msg) => {
    setToastSuccess(msg);
    setTimeout(() => setToastSuccess(''), 3000);
  };

  const showError = (msg) => {
    setToastError(msg);
    setTimeout(() => setToastError(''), 5000);
  };

  // Mutation: Update Event Information
  const updateEventMutation = useMutation({
    mutationFn: async (data) => {
      if (!isAdmin) return;
      const response = await api.put(`/events/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['event', id] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      showSuccess('Informações do evento atualizadas com sucesso!');
    },
    onError: (err) => {
      showError(err.response?.data?.message || 'Falha ao atualizar informações do evento.');
    }
  });

  // Mutation: Create or Update Guest
  const saveGuestMutation = useMutation({
    mutationFn: async (data) => {
      const isRecep = ['Recepcionista', 'Portaria'].includes(user?.funcao);
      if (editingGuest && !isAdmin) {
        throw new Error('Apenas administradores podem editar convidados.');
      }
      if (!editingGuest && !isAdmin && !isRecep) {
        throw new Error('Você não possui permissão para cadastrar convidados.');
      }

      if (editingGuest) {
        const response = await api.put(`/guests/${editingGuest._id}`, data);
        return response.data;
      } else {
        const response = await api.post(`/events/${id}/guests`, data);
        return response.data;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['event-guests', id] });
      showSuccess(editingGuest ? 'Convidado atualizado!' : 'Convidado adicionado!');
      handleCloseGuestModal();
    },
    onError: (err) => {
      showError(err.response?.data?.message || 'Erro ao salvar convidado.');
    }
  });

  // Mutation: Delete Guest
  const deleteGuestMutation = useMutation({
    mutationFn: async (guestId) => {
      if (!isAdmin) return;
      await api.delete(`/guests/${guestId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['event-guests', id] });
      showSuccess('Convidado removido.');
    },
    onError: (err) => {
      showError(err.response?.data?.message || 'Falha ao remover convidado.');
    }
  });

  // Mutation: Bulk Import Guests
  const importGuestsMutation = useMutation({
    mutationFn: async (guestsList) => {
      if (!isAdmin) return;
      const response = await api.post(`/events/${id}/guests/import`, { guestsList });
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['event-guests', id] });
      setImportResults(data);
    },
    onError: (err) => {
      showError(err.response?.data?.message || 'Falha ao importar planilha de convidados.');
    }
  });

  // Mutation: Assign Supplier to Event
  const assignSupplierMutation = useMutation({
    mutationFn: async (supplierId) => {
      if (!isAdmin) return;
      await api.post(`/events/${id}/suppliers`, { supplierId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['event-suppliers', id] });
      showSuccess('Fornecedor vinculado ao evento!');
      setIsAddSupplierModalOpen(false);
      setSelectedSupplierId('');
    },
    onError: (err) => {
      showError(err.response?.data?.message || 'Falha ao vincular fornecedor.');
    }
  });

  // Mutation: Remove Supplier from Event
  const removeSupplierMutation = useMutation({
    mutationFn: async (supplierId) => {
      if (!isAdmin) return;
      await api.delete(`/events/${id}/suppliers/${supplierId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['event-suppliers', id] });
      showSuccess('Fornecedor desvinculado do evento.');
    },
    onError: (err) => {
      showError(err.response?.data?.message || 'Falha ao desvincular fornecedor.');
    }
  });

  // Mutation: Assign Staff to Event
  const assignStaffMutation = useMutation({
    mutationFn: async (staffId) => {
      if (!isAdmin) return;
      await api.post(`/events/${id}/staff`, { staffId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['event-staff', id] });
      showSuccess('Membro da equipe vinculado ao evento!');
      setIsAddStaffModalOpen(false);
      setSelectedStaffId('');
    },
    onError: (err) => {
      showError(err.response?.data?.message || 'Falha ao vincular membro da equipe.');
    }
  });

  // Mutation: Remove Staff from Event
  const removeStaffMutation = useMutation({
    mutationFn: async (staffId) => {
      if (!isAdmin) return;
      await api.delete(`/events/${id}/staff/${staffId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['event-staff', id] });
      showSuccess('Membro da equipe desvinculado do evento.');
    },
    onError: (err) => {
      showError(err.response?.data?.message || 'Falha ao desvincular membro.');
    }
  });

  // Mutation: Toggle Guest Check-in status
  const toggleCheckInMutation = useMutation({
    mutationFn: async ({ id, checkedIn }) => {
      const response = await api.patch(`/guests/${id}/checkin`, { checkedIn });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['event-guests', id] });
    },
    onError: (err) => {
      showError(err.response?.data?.message || 'Erro ao realizar check-in.');
    }
  });

  const handleCheckInToggle = (guestId, currentStatus) => {
    toggleCheckInMutation.mutate({ id: guestId, checkedIn: !currentStatus });
  };

  // ==========================================
  // 3. EVENT HANDLERS & HELPERS
  // ==========================================

  const handleUpdateEvent = (data) => {
    if (!isAdmin) return;
    updateEventMutation.mutate(data);
  };

  const handleOpenAddGuest = () => {
    if (!isAdmin) return;
    setEditingGuest(null);
    resetGuestForm();
    setIsGuestModalOpen(true);
  };

  const handleOpenEditGuest = (guest) => {
    if (!isAdmin) return;
    setEditingGuest(guest);
    resetGuestForm();
    setValGuest('nome', guest.nome);
    setValGuest('telefone', guest.telefone);
    setValGuest('email', guest.email);
    setValGuest('acompanhantes', guest.acompanhantes);
    setValGuest('mesa', guest.mesa || '');
    setValGuest('observacoes', guest.observacoes);
    setIsGuestModalOpen(true);
  };

  const handleCloseGuestModal = () => {
    setIsGuestModalOpen(false);
    setEditingGuest(null);
    resetGuestForm();
  };

  const handleSaveGuestSubmit = (data) => {
    saveGuestMutation.mutate(data);
  };

  const handleDeleteGuest = (guestId, guestName) => {
    if (!isAdmin) return;
    if (window.confirm(`Remover o convidado "${guestName}" da lista?`)) {
      deleteGuestMutation.mutate(guestId);
    }
  };

  const handleExcelUpload = (e) => {
    if (!isAdmin) return;
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const bstr = event.target.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const jsonData = XLSX.utils.sheet_to_json(ws);

        if (jsonData.length === 0) {
          showError('A planilha selecionada está vazia.');
          return;
        }

        const mappedList = jsonData.map(row => {
          // Normaliza todas as chaves do objeto para minúsculo, sem acentos, sem símbolos
          const normalizedRow = {};
          Object.keys(row).forEach(key => {
            const cleanKey = String(key)
              .toLowerCase()
              .trim()
              .normalize("NFD")
              .replace(/[\u0300-\u036f]/g, "") // remove acentos como ã, á, ç
              .replace(/[^a-z0-9\s]/g, "");    // remove símbolos como °, º, ª
            normalizedRow[cleanKey] = row[key];
          });

          // Busca flexível por substrings das palavras chave
          const findValueByKeyword = (keywords) => {
            const matchingKey = Object.keys(normalizedRow).find(key => 
              keywords.some(keyword => key.includes(keyword))
            );
            return matchingKey ? normalizedRow[matchingKey] : '';
          };

          return {
            nome: findValueByKeyword(['nome', 'convidado', 'guest', 'name', 'cliente']),
            telefone: findValueByKeyword(['telefone', 'celular', 'phone', 'tel', 'whatsapp']),
            email: findValueByKeyword(['email', 'mail']),
            acompanhantes: findValueByKeyword(['acompanhantes', 'acompanhante', 'qtd', 'quantidade', 'guests']),
            mesa: findValueByKeyword(['mesa', 'table', 'lugar']),
            observacoes: findValueByKeyword(['observacoes', 'observacao', 'notas', 'obs'])
          };
        });

        importGuestsMutation.mutate(mappedList);
      } catch (err) {
        showError(`Erro ao ler o arquivo Excel: ${err.message}`);
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleCloseImportModal = () => {
    setIsImportModalOpen(false);
    setImportResults(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const getUnassignedSuppliers = () => {
    const assignedIds = new Set(suppliersList.map(s => s._id));
    return allSuppliers.filter(s => !assignedIds.has(s._id));
  };

  const getUnassignedStaff = () => {
    const assignedIds = new Set(staffList.map(s => s._id));
    return allStaff.filter(s => s.status === 'Ativo' && !assignedIds.has(s._id));
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return 'Data inválida';
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(d);
  };

  if (isEventLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500" />
      </div>
    );
  }

  if (eventError || !event) {
    return (
      <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
        <p className="text-sm font-medium text-red-700">Erro: O evento solicitado não existe ou foi excluído.</p>
        <button onClick={() => navigate('/events')} className="mt-2 text-xs font-bold text-rose-500 hover:underline inline-flex items-center gap-1">
          <ArrowLeft className="h-4 w-4" /> Voltar para Eventos
        </button>
      </div>
    );
  }

  const guestsList = Array.isArray(guests) ? guests : [];
  const suppliersList = Array.isArray(eventSuppliers) ? eventSuppliers : [];
  const staffList = Array.isArray(eventStaff) ? eventStaff : [];

  // Dynamic Tab Filtering based on staff function
  const getFilteredTabs = () => {
    const funcao = user?.funcao || 'Apoio';
    const isSuper = user?.role === 'super_admin' || ['Administrador', 'Cerimonialista', 'Mestre de Cerimônia'].includes(funcao);
    
    const baseTabs = [
      { id: 'info', label: 'Informações', icon: Info },
      { id: 'guests', label: `Convidados (${guestsList.length})`, icon: Users },
      { id: 'suppliers', label: `Fornecedores (${suppliersList.length})`, icon: Briefcase },
      { id: 'staff', label: `Equipe (${staffList.length})`, icon: Award }
    ];

    if (isSuper) {
      return baseTabs;
    }
    
    if (['Recepcionista', 'Portaria'].includes(funcao)) {
      return [
        { id: 'info', label: 'Informações', icon: Info },
        { id: 'guests', label: `Convidados (${guestsList.length})`, icon: Users }
      ];
    }
    
    return [
      { id: 'info', label: 'Informações', icon: Info }
    ];
  };

  const filteredTabs = getFilteredTabs();

  return (
    <div className="space-y-6">
      {/* Breadcrumb and Role Status badge */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/events')}
            className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:border-dark-50 dark:text-slate-400 dark:hover:bg-dark-100 transition-colors"
          >
            <ArrowLeft className="h-4.5 w-4.5" />
          </button>
          <div>
            <p className="text-xs font-bold text-slate-450 dark:text-slate-500 uppercase tracking-wider">Gestão do Evento</p>
            <h2 className="text-xl font-extrabold text-slate-800 dark:text-white tracking-tight">{event.nome}</h2>
          </div>
        </div>

        {isAdmin ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-500 border border-rose-100 dark:bg-rose-950/20 dark:text-gold-400 dark:border-gold-900/30 uppercase tracking-wider shadow-sm">
            <ShieldCheck className="h-4 w-4" /> Modo Administrador ({user?.funcao || 'Administrador'})
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 dark:bg-dark-200 dark:border-dark-100 dark:text-gold-450 uppercase tracking-wider shadow-sm">
            <AlertCircle className="h-4.5 w-4.5 text-amber-600 dark:text-gold-450 shrink-0" />
            <span>Modo Leitor ({user?.funcao || 'Apoio'})</span>
          </span>
        )}
      </div>

      {/* Floating Status Bar */}
      <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex flex-wrap gap-x-8 gap-y-3 text-xs font-semibold text-slate-500 dark:bg-dark-200 dark:border-dark-100 transition-colors">
        <div className="flex items-center gap-2">
          <Calendar className="h-4.5 w-4.5 text-rose-500 dark:text-gold-400 shrink-0" />
          <span className="text-slate-800 dark:text-slate-200 font-bold">{formatDate(event.data)}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="h-4.5 w-4.5 text-rose-500 dark:text-gold-400 shrink-0" />
          <span className="dark:text-slate-350">{event.horario}</span>
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="h-4.5 w-4.5 text-rose-500 dark:text-gold-400 shrink-0" />
          <span className="truncate max-w-[200px] dark:text-slate-350" title={event.local}>{event.local}</span>
        </div>
        <div className="flex items-center gap-2">
          <User className="h-4.5 w-4.5 text-rose-500 dark:text-gold-400 shrink-0" />
          <span className="dark:text-slate-350">Cliente: <strong className="text-slate-700 dark:text-slate-100">{event.cliente}</strong></span>
        </div>
      </div>

      {/* Toast Notifications */}
      {toastSuccess && (
        <div className="bg-emerald-50 border-l-4 border-emerald-500 p-3 rounded-lg text-xs font-semibold text-emerald-700 flex items-center gap-1.5 animate-fadeIn">
          <Check className="h-4.5 w-4.5 text-emerald-600 shrink-0" />
          <span>{toastSuccess}</span>
        </div>
      )}

      {toastError && (
        <div className="bg-red-50 border-l-4 border-red-500 p-3 rounded-lg text-xs font-semibold text-red-700 flex items-center gap-1.5">
          <AlertCircle className="h-4.5 w-4.5 text-red-600 shrink-0" />
          <span>{toastError}</span>
        </div>
      )}

      {/* Tabs Selector Navigation */}
      <div className="border-b border-slate-150 dark:border-dark-100 transition-colors">
        <nav className="flex gap-2 overflow-x-auto">
          {filteredTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex items-center gap-2 px-4 py-3 border-b-2 text-sm font-semibold transition-all shrink-0
                  ${isActive 
                    ? 'border-rose-500 text-rose-500 dark:border-gold-400 dark:text-gold-400 font-bold' 
                    : 'border-transparent text-slate-500 dark:text-slate-450 hover:text-rose-500 dark:hover:text-gold-400'
                  }
                `}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* ==========================================
          TAB 1: INFORMAÇÕES (Edit/View event data)
          ========================================== */}
      {activeTab === 'info' && (
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm dark:bg-dark-200 dark:border-dark-100 transition-colors">
          <div className="mb-5 border-b border-slate-100 dark:border-dark-100 pb-3">
            <h3 className="text-base font-bold text-slate-800 dark:text-white">
              {isAdmin ? 'Editar Dados do Evento' : 'Informações do Evento'}
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              {isAdmin ? 'Modifique as informações gerais, local, horário e contatos do cliente.' : 'Informações detalhadas gravadas no sistema.'}
            </p>
          </div>

          <form onSubmit={handleSubEvent(handleUpdateEvent)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Nome do Evento *"
                name="nome"
                disabled={!isAdmin}
                placeholder="Ex: Casamento Marina & Eduardo"
                error={errEvent.nome?.message}
                {...regEvent('nome', { required: 'Nome é obrigatório' })}
              />
              <Input
                label="Tipo do Evento *"
                name="tipo"
                type="select"
                disabled={!isAdmin}
                options={[
                  { value: 'Casamento', label: 'Casamento' },
                  { value: '15 anos', label: '15 anos' },
                  { value: '1 ano', label: '1 ano' },
                  { value: 'Formatura', label: 'Formatura' },
                  { value: 'Corporativo', label: 'Corporativo' },
                  { value: 'Outro', label: 'Outro' }
                ]}
                error={errEvent.tipo?.message}
                {...regEvent('tipo', { required: 'Tipo do evento é obrigatório' })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Data do Evento *"
                name="data"
                type="date"
                disabled={!isAdmin}
                error={errEvent.data?.message}
                {...regEvent('data', { required: 'Data é obrigatória' })}
              />
              <Input
                label="Horário *"
                name="horario"
                disabled={!isAdmin}
                placeholder="Ex: 19:30"
                error={errEvent.horario?.message}
                {...regEvent('horario', { required: 'Horário é obrigatório' })}
              />
            </div>

            <Input
              label="Local *"
              name="local"
              disabled={!isAdmin}
              placeholder="Ex: Chácara Recanto Verde, Salão Nobre"
              error={errEvent.local?.message}
              {...regEvent('local', { required: 'Local é obrigatório' })}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Nome do Cliente Responsável *"
                name="cliente"
                disabled={!isAdmin}
                placeholder="Ex: Marina Noiva"
                error={errEvent.cliente?.message}
                {...regEvent('cliente', { required: 'Cliente é obrigatório' })}
              />
              <Input
                label="Telefone de Contato *"
                name="telefone"
                disabled={!isAdmin}
                placeholder="Ex: (11) 98888-7777"
                error={errEvent.telefone?.message}
                {...regEvent('telefone', { required: 'Telefone é obrigatório' })}
              />
            </div>

            <Input
              label="Observações Gerais do Cerimonial"
              name="observacoes"
              type="textarea"
              disabled={!isAdmin}
              placeholder="Notas gerais sobre o andamento e exigências especiais do evento..."
              error={errEvent.observacoes?.message}
              {...regEvent('observacoes')}
            />

            {isAdmin && (
              <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-dark-100">
                <Button type="submit" loading={updateEventMutation.isPending}>
                  Salvar Alterações
                </Button>
              </div>
            )}
          </form>
        </div>
      )}

      {/* ==========================================
          TAB 2: CONVIDADOS (Guests lists, excel, manual)
          ========================================== */}
      {activeTab === 'guests' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative max-w-xs flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar convidado..."
                value={guestSearch}
                onChange={(e) => setGuestSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-rose-450 dark:bg-dark-200 dark:border-dark-100 dark:text-slate-100 dark:placeholder-slate-500 shadow-sm"
              />
            </div>

            {/* Action buttons (Visible based on granular permissions) */}
            <div className="flex items-center gap-2.5">
              {isAdmin && (
                <Button 
                  variant="outline" 
                  onClick={() => setIsImportModalOpen(true)}
                  icon={FileSpreadsheet}
                  className="text-emerald-700 hover:text-emerald-800 border-emerald-100 dark:border-emerald-900/50 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 bg-emerald-50/10"
                >
                  Importar Excel
                </Button>
              )}
              {(isAdmin || ['Recepcionista', 'Portaria'].includes(user?.funcao)) ? (
                <Button 
                  variant="primary" 
                  onClick={handleOpenAddGuest}
                  icon={Plus}
                >
                  Adicionar Convidado
                </Button>
              ) : (
                <div className="text-xs font-semibold text-slate-400 dark:text-slate-500 italic">
                  Apenas Leitura
                </div>
              )}
            </div>
          </div>

          {/* Table list */}
          <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden dark:bg-dark-200 dark:border-dark-100 transition-colors">
            {guestsList.length === 0 ? (
              <div className="p-12 text-center">
                <Users className="h-10 w-10 text-slate-300 dark:text-slate-650 mx-auto mb-3" />
                <p className="text-sm text-slate-400 dark:text-slate-500 font-medium">Nenhum convidado encontrado.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/50 text-xs font-bold uppercase tracking-wider text-slate-400 dark:bg-dark-100 dark:text-slate-400 dark:border-dark-100">
                      <th className="px-6 py-4">Nome do Convidado</th>
                      <th className="px-6 py-4">Nº da Mesa</th>
                      <th className="px-6 py-4">Observações</th>
                      <th className="px-6 py-4 text-center">Presença</th>
                      {isAdmin && <th className="px-6 py-4 text-right">Ações</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm dark:divide-dark-100">
                    {[...guestsList].filter(g => g && g.nome).sort((a, b) => String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR')).map((guest) => (
                      <tr key={guest._id} className="hover:bg-slate-50/30 dark:hover:bg-dark-100/30 transition-colors">
                        <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-200">{guest.nome}</td>
                        <td className="px-6 py-4 text-slate-600 dark:text-slate-400 font-semibold">{guest.mesa || <span className="text-slate-350 dark:text-slate-600 italic">-</span>}</td>
                        <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-450 truncate max-w-[250px]" title={guest.observacoes}>
                          {guest.observacoes || <span className="text-slate-350 dark:text-slate-600 italic">-</span>}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() => handleCheckInToggle(guest._id, guest.checkedIn)}
                            disabled={!(isAdmin || ['Recepcionista', 'Portaria'].includes(user?.funcao))}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold transition-all focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed ${
                              guest.checkedIn 
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-450 border border-emerald-200 dark:border-emerald-900/30' 
                                : 'bg-slate-100 text-slate-500 dark:bg-dark-100 dark:text-slate-400 border border-transparent hover:bg-rose-50/50 hover:text-rose-500 hover:border-rose-100 dark:hover:bg-rose-950/10'
                            }`}
                          >
                            {guest.checkedIn ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-450 shrink-0" />
                                <span>Presente</span>
                              </>
                            ) : (
                              <span>Confirmar</span>
                            )}
                          </button>
                        </td>
                        {isAdmin && (
                          <td className="px-6 py-4 text-right">
                            <div className="inline-flex gap-1">
                              <button
                                onClick={() => handleOpenEditGuest(guest)}
                                className="p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-450 dark:hover:bg-dark-100 dark:hover:text-slate-200 rounded-lg transition-colors"
                                title="Editar"
                              >
                                <Edit className="h-4 w-4 shrink-0" />
                              </button>
                              <button
                                onClick={() => handleDeleteGuest(guest._id, guest.nome)}
                                className="p-1.5 text-red-500 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/20 rounded-lg transition-colors"
                                title="Remover"
                              >
                                <Trash2 className="h-4 w-4 shrink-0" />
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Guest Modal Add/Edit */}
          {(isAdmin || ['Recepcionista', 'Portaria'].includes(user?.funcao)) && isGuestModalOpen && (
            <Modal
              isOpen={isGuestModalOpen}
              onClose={handleCloseGuestModal}
              title={editingGuest ? 'Editar Convidado' : 'Adicionar Convidado'}
              size="md"
            >
              <form onSubmit={handleSubGuest(handleSaveGuestSubmit)} className="space-y-4">
                <Input
                  label="Nome Completo *"
                  name="nome"
                  placeholder="Ex: Pedro de Alcantara"
                  error={errGuest.nome?.message}
                  {...regGuest('nome', { required: 'Nome é obrigatório' })}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Telefone"
                    name="telefone"
                    placeholder="Ex: (11) 98888-8888"
                    error={errGuest.telefone?.message}
                    {...regGuest('telefone')}
                  />
                  <Input
                    label="E-mail"
                    name="email"
                    type="email"
                    placeholder="pedro@email.com"
                    error={errGuest.email?.message}
                    {...regGuest('email')}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Nº da Mesa"
                    name="mesa"
                    placeholder="Ex: 10, Padrinhos, VIP..."
                    error={errGuest.mesa?.message}
                    {...regGuest('mesa')}
                  />
                  <Input
                    label="Acompanhantes *"
                    name="acompanhantes"
                    type="number"
                    placeholder="Ex: 2"
                    error={errGuest.acompanhantes?.message}
                    {...regGuest('acompanhantes', { 
                      required: 'Quantidade é obrigatória',
                      min: { value: 0, message: 'Mínimo é 0' }
                    })}
                  />
                </div>

                <Input
                  label="Observações / Restrições do Convidado"
                  name="observacoes"
                  type="textarea"
                  placeholder="Ex: Vegetariano, necessita de cadeira de rodas, parente próximo do noivo..."
                  error={errGuest.observacoes?.message}
                  {...regGuest('observacoes')}
                />

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-dark-100">
                  <Button variant="outline" onClick={handleCloseGuestModal}>
                    Cancelar
                  </Button>
                  <Button type="submit" loading={saveGuestMutation.isPending}>
                    {editingGuest ? 'Salvar Alterações' : 'Adicionar Convidado'}
                  </Button>
                </div>
              </form>
            </Modal>
          )}

          {/* Import Excel Modal */}
          {isAdmin && isImportModalOpen && (
            <Modal
              isOpen={isImportModalOpen}
              onClose={handleCloseImportModal}
              title="Importar Lista de Convidados (.xlsx)"
              size="md"
            >
              <div className="space-y-4">
                {!importResults ? (
                  <>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      Sua planilha Excel deve possuir pelo menos uma coluna chamada <strong>"Nome"</strong>. 
                      Colunas adicionais suportadas: <strong>"Telefone", "Email", "Acompanhantes"</strong> e <strong>"Observações"</strong>.
                    </p>

                    <div className="border-2 border-dashed border-slate-200 dark:border-dark-50 rounded-2xl p-8 text-center bg-slate-50/50 hover:bg-slate-50 dark:bg-dark-100 dark:hover:bg-dark-150 transition-colors cursor-pointer relative flex flex-col items-center">
                      <input 
                        type="file"
                        ref={fileInputRef}
                        onChange={handleExcelUpload}
                        accept=".xlsx, .xls"
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                      <Upload className="h-10 w-10 text-slate-450 dark:text-slate-500 mb-3" />
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Selecione ou Arraste o arquivo Excel</p>
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Formatos suportados: .xlsx, .xls</p>
                    </div>
                  </>
                ) : (
                  <div className="space-y-4">
                    <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl flex items-start gap-3 dark:bg-emerald-950/20 dark:border-emerald-900/30">
                      <Check className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-bold text-emerald-800 dark:text-emerald-400 text-sm">Importação Concluída!</h4>
                        <p className="text-xs text-emerald-700 dark:text-emerald-500 mt-0.5">
                          Importados com sucesso: <strong>{importResults.successCount}</strong> convidados.
                        </p>
                      </div>
                    </div>

                    {importResults.errors && importResults.errors.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-xs font-bold text-slate-450 dark:text-slate-500 uppercase tracking-wider">
                          Linhas puladas / Mensagens registradas ({importResults.errors.length}):
                        </p>
                        <div className="max-h-40 overflow-y-auto border border-slate-100 bg-slate-50 dark:border-dark-100 dark:bg-dark-300 rounded-xl p-3 space-y-1 text-xs font-mono text-slate-600 dark:text-slate-400">
                          {importResults.errors.map((err, index) => (
                            <div key={index} className="flex gap-1.5 py-0.5 items-start">
                              <span className="text-red-500 shrink-0">⚠</span>
                              <span>{err}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex justify-end pt-2">
                      <Button onClick={handleCloseImportModal}>
                        Concluir
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </Modal>
          )}
        </div>
      )}

      {/* ==========================================
          TAB 3: FORNECEDORES (Add existing, remove relations)
          ========================================== */}
      {activeTab === 'suppliers' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-base font-bold text-slate-800 dark:text-white">Fornecedores do Evento</h3>
            {isAdmin ? (
              <Button 
                variant="primary" 
                onClick={() => setIsAddSupplierModalOpen(true)}
                icon={Plus}
              >
                Vincular Fornecedor
              </Button>
            ) : (
              <span className="text-xs text-slate-400 dark:text-slate-500 font-semibold italic">Modo Leitor: Vinculações gerenciadas pelo Super Adm</span>
            )}
          </div>

          <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden dark:bg-dark-200 dark:border-dark-100 transition-colors">
            {suppliersList.length === 0 ? (
              <div className="p-12 text-center">
                <Briefcase className="h-10 w-10 text-slate-300 dark:text-slate-655 mx-auto mb-3" />
                <p className="text-sm text-slate-400 dark:text-slate-500 font-medium">Nenhum fornecedor vinculado a este evento.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/50 text-xs font-bold uppercase tracking-wider text-slate-400 dark:bg-dark-100 dark:text-slate-400 dark:border-dark-100">
                      <th className="px-6 py-4">Nome / Empresa</th>
                      <th className="px-6 py-4">Serviço</th>
                      <th className="px-6 py-4">Contatos</th>
                      <th className="px-6 py-4">Instagram</th>
                      {isAdmin && <th className="px-6 py-4 text-right">Ação</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm dark:divide-dark-100">
                    {suppliersList.map((supplier) => (
                      <tr key={supplier._id} className="hover:bg-slate-50/30 dark:hover:bg-dark-100/30 transition-colors">
                        <td className="px-6 py-4">
                          <div>
                            <p className="font-bold text-slate-800 dark:text-slate-200">{supplier.nome}</p>
                            <p className="text-xs text-slate-400 dark:text-slate-550 font-semibold">{supplier.empresa}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-500 dark:bg-rose-950/20 dark:text-gold-400 border dark:border-gold-900/30">
                            {supplier.servico}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-600 dark:text-slate-400">
                          <div className="space-y-0.5 text-xs">
                            {supplier.telefone && <p>📞 {supplier.telefone}</p>}
                            {supplier.email && <p>✉ {supplier.email}</p>}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-500 dark:text-slate-450 font-semibold">
                          {supplier.instagram || '-'}
                        </td>
                        {isAdmin && (
                          <td className="px-6 py-4 text-right">
                            <button
                              onClick={() => {
                                if (window.confirm(`Desvincular o fornecedor "${supplier.nome}" deste evento?`)) {
                                  removeSupplierMutation.mutate(supplier._id);
                                }
                              }}
                              className="p-1.5 text-red-500 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/20 rounded-lg transition-colors text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1"
                              title="Desvincular fornecedor"
                            >
                              <Trash2 className="h-4.5 w-4.5" />
                              <span>Desvincular</span>
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Assign Supplier Modal */}
          {isAdmin && isAddSupplierModalOpen && (
            <Modal
              isOpen={isAddSupplierModalOpen}
              onClose={() => setIsAddSupplierModalOpen(false)}
              title="Vincular Fornecedor ao Evento"
              size="md"
            >
              <div className="space-y-4">
                <p className="text-xs text-slate-450">
                  Selecione abaixo um fornecedor existente no sistema para vinculá-lo ao evento "{event.nome}".
                </p>

                {getUnassignedSuppliers().length === 0 ? (
                  <div className="text-center py-6">
                    <p className="text-sm font-medium text-slate-550 dark:text-slate-500">Todos os fornecedores cadastrados já estão vinculados a este evento.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex flex-col">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-gold-400 mb-1.5">Selecione o Fornecedor *</label>
                      <select
                        value={selectedSupplierId}
                        onChange={(e) => setSelectedSupplierId(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 dark:border-dark-50 bg-white dark:bg-dark-100 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-rose-500 dark:focus:ring-gold-400"
                      >
                        <option value="">Escolha um Fornecedor...</option>
                        {getUnassignedSuppliers().map((sup) => (
                          <option key={sup._id} value={sup._id}>
                            {sup.nome} - {sup.empresa} ({sup.servico})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                      <Button variant="outline" onClick={() => setIsAddSupplierModalOpen(false)}>
                        Cancelar
                      </Button>
                      <Button 
                        onClick={() => assignSupplierMutation.mutate(selectedSupplierId)}
                        disabled={!selectedSupplierId}
                        loading={assignSupplierMutation.isPending}
                      >
                        Confirmar Vinculação
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </Modal>
          )}
        </div>
      )}

      {/* ==========================================
          TAB 4: EQUIPE (Add existing, remove relations)
          ========================================== */}
      {activeTab === 'staff' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-base font-bold text-slate-800 dark:text-white">Membros Escalados da Equipe</h3>
            {isAdmin ? (
              <Button 
                variant="primary" 
                onClick={() => setIsAddStaffModalOpen(true)}
                icon={Plus}
              >
                Escalar Equipe
              </Button>
            ) : (
              <span className="text-xs text-slate-400 dark:text-slate-500 font-semibold italic">Modo Leitor: Escalas gerenciadas pelo Super Adm</span>
            )}
          </div>

          <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden dark:bg-dark-200 dark:border-dark-100 transition-colors">
            {staffList.length === 0 ? (
              <div className="p-12 text-center">
                <Award className="h-10 w-10 text-slate-300 dark:text-slate-655 mx-auto mb-3" />
                <p className="text-sm text-slate-400 dark:text-slate-500 font-medium">Nenhum integrante escalado para este evento.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/50 text-xs font-bold uppercase tracking-wider text-slate-400 dark:bg-dark-100 dark:text-slate-400 dark:border-dark-100">
                      <th className="px-6 py-4">Nome do Integrante</th>
                      <th className="px-6 py-4">Função Escalada</th>
                      <th className="px-6 py-4">Contatos</th>
                      {isAdmin && <th className="px-6 py-4 text-right">Ação</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm dark:divide-dark-100">
                    {staffList.map((member) => (
                      <tr key={member._id} className="hover:bg-slate-50/30 dark:hover:bg-dark-100/30 transition-colors">
                        <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-200">{member.nome}</td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-500 dark:bg-rose-950/20 dark:text-gold-400 border dark:border-gold-900/30">
                            {member.funcao}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-600 dark:text-slate-400">
                          <div className="space-y-0.5 text-xs">
                            {member.telefone && <p>📞 {member.telefone}</p>}
                            {member.email && <p>✉ {member.email}</p>}
                          </div>
                        </td>
                        {isAdmin && (
                          <td className="px-6 py-4 text-right">
                            <button
                              onClick={() => {
                                if (window.confirm(`Desvincular o membro "${member.nome}" deste evento?`)) {
                                  removeStaffMutation.mutate(member._id);
                                }
                              }}
                              className="p-1.5 text-red-500 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/20 rounded-lg transition-colors text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1"
                              title="Desvincular integrante"
                            >
                              <Trash2 className="h-4.5 w-4.5" />
                              <span>Desvincular</span>
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Assign Staff Modal */}
          {isAdmin && isAddStaffModalOpen && (
            <Modal
              isOpen={isAddStaffModalOpen}
              onClose={() => setIsAddStaffModalOpen(false)}
              title="Escalar Integrante ao Evento"
              size="md"
            >
              <div className="space-y-4">
                <p className="text-xs text-slate-450">
                  Selecione abaixo um profissional com status Ativo para adicioná-lo à assessoria do evento "{event.nome}".
                </p>

                {getUnassignedStaff().length === 0 ? (
                  <div className="text-center py-6">
                    <p className="text-sm font-medium text-slate-550 dark:text-slate-500">Todos os membros ativos estão escalados ou não há membros cadastrados.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex flex-col">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-gold-400 mb-1.5">Selecione o Integrante *</label>
                      <select
                        value={selectedStaffId}
                        onChange={(e) => setSelectedStaffId(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 dark:border-dark-50 bg-white dark:bg-dark-100 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-rose-500 dark:focus:ring-gold-400"
                      >
                        <option value="">Escolha um Integrante...</option>
                        {getUnassignedStaff().map((st) => (
                          <option key={st._id} value={st._id}>
                            {st.nome} ({st.funcao})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                      <Button variant="outline" onClick={() => setIsAddStaffModalOpen(false)}>
                        Cancelar
                      </Button>
                      <Button 
                        onClick={() => assignStaffMutation.mutate(selectedStaffId)}
                        disabled={!selectedStaffId}
                        loading={assignStaffMutation.isPending}
                      >
                        Confirmar Escala
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </Modal>
          )}
        </div>
      )}

    </div>
  );
};

export default EventDetails;
