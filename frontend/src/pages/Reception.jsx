import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Calendar, Users, Award, Sparkles, MapPin, UserCheck, AlertCircle, X, Check } from 'lucide-react';
import api from '../services/api';
import Button from '../components/Button';

const Reception = () => {
  const queryClient = useQueryClient();
  const [selectedEventId, setSelectedEventId] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [successAlert, setSuccessAlert] = useState('');

  // 1. Fetch Events list
  const { data: events = [], isLoading: isEventsLoading } = useQuery({
    queryKey: ['reception-events'],
    queryFn: async () => {
      const response = await api.get('/events');
      return Array.isArray(response.data) ? response.data : [];
    }
  });

  // 2. Fetch Guests for Selected Event
  const { data: guests = [], isLoading: isGuestsLoading } = useQuery({
    queryKey: ['reception-guests', selectedEventId],
    queryFn: async () => {
      if (!selectedEventId) return [];
      const response = await api.get(`/events/${selectedEventId}/guests`);
      return Array.isArray(response.data) ? response.data : [];
    },
    enabled: !!selectedEventId
  });

  // 3. Mutation to toggle guest check-in
  const toggleCheckInMutation = useMutation({
    mutationFn: async ({ id, checkedIn }) => {
      const response = await api.patch(`/guests/${id}/checkin`, { checkedIn });
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['reception-guests', selectedEventId] });
      queryClient.invalidateQueries({ queryKey: ['event-guests', selectedEventId] });
      setSuccessAlert(data.message);
      setTimeout(() => setSuccessAlert(''), 3000);
    },
    onError: (err) => {
      alert(err.response?.data?.message || 'Erro ao realizar check-in.');
    }
  });

  const selectedEvent = Array.isArray(events) ? events.find(e => e._id === selectedEventId) : null;

  // 4. Split guests into pending vs confirmed, filter, and sort both in strict alphabetical order (A-Z)
  const getProcessedLists = () => {
    const term = String(searchTerm).toLowerCase().trim();
    const allGuests = Array.isArray(guests) ? guests : [];

    // Filter pending guests (checkedIn === false)
    const pendingGuests = allGuests.filter(g => g && !g.checkedIn && (
      !term || 
      String(g.nome || '').toLowerCase().includes(term) ||
      String(g.mesa || '').toLowerCase().includes(term) ||
      String(g.observacoes || '').toLowerCase().includes(term)
    ));

    // Filter confirmed guests (checkedIn === true)
    const confirmedGuests = allGuests.filter(g => g && g.checkedIn && (
      !term || 
      String(g.nome || '').toLowerCase().includes(term) ||
      String(g.mesa || '').toLowerCase().includes(term) ||
      String(g.observacoes || '').toLowerCase().includes(term)
    ));

    // Sort both A-Z alphabetically using Portuguese rules
    const sortedPending = [...pendingGuests].sort((a, b) => 
      String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR')
    );

    const sortedConfirmed = [...confirmedGuests].sort((a, b) => 
      String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR')
    );

    return { pending: sortedPending, confirmed: sortedConfirmed };
  };

  const { pending: pendingSorted, confirmed: confirmedSorted } = getProcessedLists();

  // Calculate totals safely
  const totalGuestsCount = Array.isArray(guests) ? guests.length : 0;
  const totalCheckedInCount = Array.isArray(guests) ? guests.filter(g => g && g.checkedIn).length : 0;
  const totalCompanionsExpected = Array.isArray(guests) 
    ? guests.reduce((sum, g) => sum + (g ? Number(g.acompanhantes || 0) : 0), 0) 
    : 0;
  
  // Confirmed people count (Checked in guests + companions of checked-in guests)
  const totalCheckedInPeople = Array.isArray(guests)
    ? guests.filter(g => g && g.checkedIn).reduce((sum, g) => sum + 1 + Number(g.acompanhantes || 0), 0)
    : 0;

  const totalExpectedPeople = totalGuestsCount + totalCompanionsExpected;

  // Helper to extract table info from notes - 100% crash proof
  const getTableHighlight = (obs) => {
    if (!obs) return null;
    const obsStr = String(obs).trim();
    if (!obsStr) return null;
    
    const match = obsStr.match(/(mesa\s*\d+|mesa\s+[a-zA-Záéíóúâêîôûãõç\s]+)/i);
    return match ? match[0] : null;
  };

  // Safe Date Formatter to avoid RangeError crashes
  const formatEventDate = (dateVal) => {
    if (!dateVal) return 'Data não definida';
    const d = new Date(dateVal);
    return isNaN(d.getTime()) ? 'Data inválida' : d.toLocaleDateString('pt-BR');
  };

  // Safe Time Formatter for check-in to avoid RangeError crashes
  const formatCheckInTime = (dateVal) => {
    if (!dateVal) return 'Check-in Ativo';
    const d = new Date(dateVal);
    return isNaN(d.getTime()) ? 'Check-in Ativo' : `Entrada: ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
  };

  const handleCheckInToggle = (guestId, currentStatus) => {
    toggleCheckInMutation.mutate({ id: guestId, checkedIn: !currentStatus });
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <Sparkles className="h-5.5 w-5.5 text-gold-400 animate-pulse" />
            <span>Recepção e Check-in de Convidados</span>
          </h2>
          <p className="text-sm text-slate-400 dark:text-slate-500 font-medium">Controle de portaria eletrônica e check-in integrado de mesas reservadas.</p>
        </div>
      </div>

      {/* Floating toast notification */}
      {successAlert && (
        <div className="bg-emerald-50 border-l-4 border-emerald-500 p-3 rounded-lg text-xs font-semibold text-emerald-700 flex items-center gap-1.5 animate-fadeIn fixed bottom-5 right-5 z-50 shadow-lg">
          <Check className="h-4.5 w-4.5 text-emerald-600 shrink-0" />
          <span>{successAlert}</span>
        </div>
      )}

      {/* Selector of Active Event */}
      <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm dark:bg-dark-200 dark:border-dark-100 transition-colors">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-gold-400/80 mb-2">
          Selecione o Evento Ativo na Portaria *
        </label>
        {isEventsLoading ? (
          <div className="h-10 bg-slate-100 animate-pulse rounded-lg dark:bg-dark-100" />
        ) : events.length === 0 ? (
          <div className="p-4 text-center text-sm text-slate-450 dark:text-slate-500 font-medium border border-dashed rounded-xl dark:border-dark-50">
            Nenhum evento disponível no momento.
          </div>
        ) : (
          <select
            value={selectedEventId}
            onChange={(e) => {
              setSelectedEventId(e.target.value);
              setSearchTerm('');
            }}
            className="w-full px-3 py-2.5 border border-slate-300 dark:border-dark-50 bg-white dark:bg-dark-100 rounded-lg text-sm font-semibold focus:outline-none focus:ring-1 focus:ring-rose-450 dark:focus:ring-gold-400 text-slate-700 dark:text-slate-200"
          >
            <option value="">Selecione um evento para iniciar...</option>
            {events.map((evt) => (
              <option key={evt._id} value={evt._id}>
                {evt.nome} - Cliente: {evt.cliente} ({formatEventDate(evt.data)})
              </option>
            ))}
          </select>
        )}

        {selectedEvent && (
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-dark-100 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <Calendar className="h-4.5 w-4.5 text-rose-500 dark:text-gold-400 shrink-0" />
              <span>Data: <strong className="text-slate-700 dark:text-slate-200">{formatEventDate(selectedEvent.data)}</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4.5 w-4.5 text-rose-500 dark:text-gold-400 shrink-0" />
              <span className="truncate">Local: <strong className="text-slate-700 dark:text-slate-200">{selectedEvent.local}</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4.5 w-4.5 text-rose-500 dark:text-gold-400 shrink-0" />
              <span>Presentes: <strong className="text-slate-750 dark:text-slate-200">{totalCheckedInPeople}</strong> de <strong className="text-slate-700 dark:text-slate-300">{totalExpectedPeople}</strong> ({totalCheckedInCount} de {totalGuestsCount} convites)</span>
            </div>
          </div>
        )}
      </div>

      {/* Main Search Interface */}
      {selectedEventId ? (
        <div className="space-y-8">
          {/* Large centered search input */}
          <div className="max-w-2xl mx-auto space-y-2 text-center pt-2">
            <h3 className="text-sm font-bold text-slate-450 uppercase tracking-wider text-slate-400 dark:text-gold-400/80">Digite o Nome do Convidado para Conferência</h3>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5.5 w-5.5 text-rose-500 dark:text-gold-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value || '')}
                placeholder="Busque por Nome do convidado, Nº da mesa ou Observações..."
                className="w-full pl-12 pr-12 py-3.5 border-2 border-slate-200 dark:border-dark-100 bg-white dark:bg-dark-200 text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 rounded-xl text-base font-bold focus:outline-none focus:border-rose-450 dark:focus:border-gold-400 shadow-md transition-all"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-655 dark:hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>
          </div>

          {/* ==========================================
              SECTION A: LISTA DE CONVIDADOS PENDENTES (A-Z)
              ========================================== */}
          <div className="space-y-4">
            <div className="border-b border-slate-100 dark:border-dark-100 pb-2 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-700 dark:text-gold-400/80 uppercase tracking-wider flex items-center gap-1.5">
                <Users className="h-4.5 w-4.5 text-rose-500 dark:text-gold-400" />
                <span>Resultados de Busca / Convidados Pendentes ({pendingSorted.length})</span>
              </h3>
            </div>

            {isGuestsLoading ? (
              <div className="flex justify-center py-8 height">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500" />
              </div>
            ) : pendingSorted.length === 0 ? (
              <div className="text-center py-8 bg-white/40 dark:bg-dark-200/20 rounded-2xl border border-dashed dark:border-dark-100">
                <p className="text-sm text-slate-400 dark:text-slate-500 font-medium">Nenhum convidado pendente com os termos pesquisados.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {pendingSorted.slice(0, 4).map((guest) => {
                  const tableHighlight = guest.mesa || getTableHighlight(guest.observacoes);
                  return (
                    <div
                      key={guest._id}
                      className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between dark:bg-dark-200 dark:border-dark-100 relative overflow-hidden"
                    >
                      {tableHighlight && (
                        <div className="absolute right-0 top-0 bg-gold-400 text-slate-900 font-extrabold text-[10px] px-3 py-1 rounded-bl-xl uppercase tracking-widest shadow-sm">
                          {String(tableHighlight).startsWith('Mesa') ? tableHighlight : `Mesa ${tableHighlight}`}
                        </div>
                      )}

                      <div className="space-y-4">
                        <div>
                          <h4 className="text-lg font-extrabold text-slate-800 dark:text-white tracking-tight leading-snug">
                            {guest.nome}
                          </h4>
                          
                        </div>

                      

                        {guest.observacoes && (
                          <div className="pt-3 border-t border-slate-50 dark:border-dark-100 space-y-1 text-xs text-slate-600 dark:text-slate-400">
                            <p className="font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest text-[9px]">Notas:</p>
                            <p className="bg-slate-50/60 dark:bg-dark-100/50 p-2 rounded-lg border border-slate-100 dark:border-dark-50 italic">
                              {guest.observacoes}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="mt-5 pt-3 border-t border-slate-100 dark:border-dark-100 flex items-center justify-between text-xs">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Aguardando</span>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleCheckInToggle(guest._id, false)}
                          loading={toggleCheckInMutation.isPending && toggleCheckInMutation.variables?.id === guest._id}
                        >
                          Confirmar Entrada
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* ==========================================
              SECTION B: LISTA DE CONVIDADOS CONFIRMADOS (A-Z)
              ========================================== */}
          <div className="space-y-4 pt-4">
            <div className="border-b border-emerald-100 dark:border-emerald-950 pb-2 flex items-center justify-between">
              <h3 className="text-sm font-bold text-emerald-800 dark:text-emerald-450 uppercase tracking-wider flex items-center gap-1.5">
                <UserCheck className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-450" />
                <span>Entradas Confirmadas (Ordem Alfabética A-Z) ({confirmedSorted.length})</span>
              </h3>
            </div>

            {confirmedSorted.length === 0 ? (
              <div className="text-center py-8 bg-slate-50/50 dark:bg-dark-200/10 rounded-2xl border border-dashed dark:border-dark-100">
                <p className="text-sm text-slate-400 dark:text-slate-500 font-medium">Nenhuma entrada confirmada registrada ainda.</p>
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-emerald-200 dark:border-emerald-900">
  <div className="grid grid-cols-12 bg-emerald-100 dark:bg-emerald-950/30 px-4 py-3 text-xs font-bold uppercase tracking-wider">
    <div className="col-span-4">Nome</div>
    <div className="col-span-2">Mesa</div>
    <div className="col-span-2">Acompanhantes</div>
    <div className="col-span-2">Horário</div>
    <div className="col-span-2 text-center">Ação</div>
  </div>

  {confirmedSorted.map((guest) => {
    const tableHighlight = guest.mesa || getTableHighlight(guest.observacoes);

    return (
      <div
        key={guest._id}
        className="grid grid-cols-12 px-4 py-3 border-t border-emerald-100 dark:border-emerald-900/30 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 items-center"
      >
        <div className="col-span-4">
          <p className="font-semibold text-emerald-900 dark:text-emerald-400">
            {guest.nome}
          </p>
        </div>

        <div className="col-span-2">
          {tableHighlight ? `Mesa ${tableHighlight}` : '-'}
        </div>

        <div className="col-span-2">
          {guest.acompanhantes > 0
            ? `+${guest.acompanhantes}`
            : 'Nenhum'}
        </div>

        <div className="col-span-2 text-xs">
          {formatCheckInTime(guest.checkedInAt)}
        </div>

        <div className="col-span-2 text-center">
          <button
            onClick={() => handleCheckInToggle(guest._id, true)}
            className="text-red-500 hover:text-red-700 font-semibold"
          >
            Desfazer
          </button>
        </div>

        {guest.observacoes && (
          <div className="col-span-12 mt-2 text-xs text-slate-500 italic">
            Obs: {guest.observacoes}
          </div>
        )}
      </div>
    );
  })}
</div>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-100 p-12 text-center rounded-2xl dark:bg-dark-200 dark:border-dark-100 transition-colors">
          <Search className="h-12 w-12 text-rose-300 dark:text-gold-450 mx-auto mb-3 animate-bounce" />
          <p className="text-base font-bold text-slate-700 dark:text-slate-300">Aguardando Seleção de Evento</p>
          <p className="text-sm text-slate-400 dark:text-slate-500 mt-1.5">Escolha um dos casamentos ou recepções agendados no menu acima para começar a buscar.</p>
        </div>
      )}
    </div>
  );
};

export default Reception;
