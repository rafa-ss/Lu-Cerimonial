import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Users, 
  Phone, 
  Mail, 
  Check, 
  X,
  AlertCircle,
  ShieldCheck
} from 'lucide-react';
import api from '../services/api';
import Button from '../components/Button';
import Input from '../components/Input';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';

const Staff = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const isAdmin = user?.role === 'super_admin';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm();

  // Fetch Staff List
  const { data: staffList = [], isLoading } = useQuery({
    queryKey: ['staff', search, statusFilter],
    queryFn: async () => {
      const response = await api.get('/staff', { params: { search, status: statusFilter } });
      return response.data;
    }
  });

  // Create or Update Staff Mutation
  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (!isAdmin) return;
      if (editingStaff) {
        const response = await api.put(`/staff/${editingStaff._id}`, data);
        return response.data;
      } else {
        const response = await api.post('/staff', data);
        return response.data;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      setSuccessMessage(editingStaff ? 'Membro atualizado com sucesso!' : 'Membro cadastrado com sucesso!');
      setTimeout(() => setSuccessMessage(''), 3000);
      handleCloseModal();
    },
    onError: (err) => {
      setErrorMessage(err.response?.data?.message || 'Ocorreu um erro ao salvar o membro da equipe.');
      setTimeout(() => setErrorMessage(''), 5000);
    }
  });

  // Delete Staff Mutation
  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      if (!isAdmin) return;
      const response = await api.delete(`/staff/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      setSuccessMessage('Membro da equipe excluído com sucesso.');
      setTimeout(() => setSuccessMessage(''), 3000);
    },
    onError: (err) => {
      setErrorMessage(err.response?.data?.message || 'Ocorreu um erro ao excluir o membro da equipe.');
      setTimeout(() => setErrorMessage(''), 5000);
    }
  });

  const handleOpenAddModal = () => {
    if (!isAdmin) return;
    setEditingStaff(null);
    reset();
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (member) => {
    if (!isAdmin) return;
    setEditingStaff(member);
    reset();
    setValue('nome', member.nome);
    setValue('funcao', member.funcao);
    setValue('telefone', member.telefone);
    setValue('whatsapp', member.whatsapp === 'true' || member.whatsapp === true);
    setValue('email', member.email);
    setValue('status', member.status);
    setValue('senha', member.senha || '123456');
    setValue('observacoes', member.observacoes);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingStaff(null);
    reset();
  };

  const handleDelete = (id, name) => {
    if (!isAdmin) return;
    if (window.confirm(`Tem certeza que deseja excluir o membro "${name}"? Ele será desvinculado de quaisquer eventos associados.`)) {
      deleteMutation.mutate(id);
    }
  };

  const onSubmit = (data) => {
    saveMutation.mutate(data);
  };

  const funcoesOptions = [
    { value: 'Administrador', label: 'Administrador' },
    { value: 'Mestre de Cerimônia', label: 'Mestre de Cerimônia' },
    { value: 'Cerimonialista', label: 'Cerimonialista' },
    { value: 'Recepcionista', label: 'Recepcionista' },
    { value: 'Dama de Companhia', label: 'Dama de Companhia' },
    { value: 'Portaria', label: 'Portaria' },
    { value: 'Apoio', label: 'Apoio' }
  ];

  const statusOptions = [
    { value: 'Ativo', label: 'Ativo' },
    { value: 'Inativo', label: 'Inativo' }
  ];

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white">Gerenciamento da Equipe</h2>
            {isAdmin && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-50 text-rose-500 border border-rose-100 dark:bg-rose-950/20 dark:text-gold-400 dark:border-gold-900/30 uppercase tracking-wider">
                <ShieldCheck className="h-3 w-3" /> Super Adm
              </span>
            )}
          </div>
          <p className="text-sm text-slate-400 dark:text-slate-500 font-medium">Cadastre, edite e acompanhe os profissionais e assessores do cerimonial.</p>
        </div>
        {isAdmin ? (
          <Button 
            variant="primary" 
            onClick={handleOpenAddModal}
            icon={Plus}
            className="shadow-sm shrink-0"
          >
            Novo Integrante
          </Button>
        ) : (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm dark:bg-dark-200 dark:border-dark-100 dark:text-gold-400">
            <AlertCircle className="h-4.5 w-4.5 text-amber-600 dark:text-gold-400 shrink-0" />
            <span>Modo Leitor: Apenas o Super Adm pode gerenciar membros da equipe</span>
          </div>
        )}
      </div>

      {/* Notifications */}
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

      {/* Search & Filter bar */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Pesquisar por nome ou função do profissional..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-rose-450 dark:bg-dark-200 dark:border-dark-100 dark:text-slate-100 dark:placeholder-slate-500 shadow-sm"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 border border-slate-250 bg-white rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-rose-450 shadow-sm text-slate-700 dark:bg-dark-200 dark:border-dark-100 dark:text-slate-200 dark:focus:ring-gold-400"
        >
          <option value="">Todos os Status</option>
          <option value="Ativo">Ativos</option>
          <option value="Inativo">Inativos</option>
        </select>
      </div>

      {/* Table & List View */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden dark:bg-dark-200 dark:border-dark-100 transition-colors">
        {isLoading ? (
          <div className="flex justify-center items-center h-48">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500" />
          </div>
        ) : staffList.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="h-10 w-10 text-slate-300 dark:text-slate-650 mx-auto mb-3" />
            <p className="text-sm text-slate-400 dark:text-slate-500 font-medium">Nenhum membro da equipe encontrado.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-xs font-bold uppercase tracking-wider text-slate-400 dark:bg-dark-100 dark:text-slate-400 dark:border-dark-100">
                  <th className="px-6 py-4">Nome do Integrante</th>
                  <th className="px-6 py-4">Função Padrão</th>
                  <th className="px-6 py-4">Contatos</th>
                  <th className="px-6 py-4">Status</th>
                  {isAdmin && <th className="px-6 py-4 text-right">Ações</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm dark:divide-dark-100">
                {staffList.map((member) => (
                  <tr key={member._id} className="hover:bg-slate-50/30 dark:hover:bg-dark-100/30 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-200">
                      {member.nome}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-500 dark:bg-rose-950/20 dark:text-gold-400 border dark:border-gold-900/30">
                        {member.funcao}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-0.5 text-xs text-slate-650 dark:text-slate-400">
                        {member.telefone && (
                          <p className="flex items-center gap-1.5">
                            <Phone className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                            <span>{member.telefone} {member.whatsapp && <span className="text-[10px] bg-green-50 text-green-700 dark:bg-green-950/20 dark:text-green-400 font-semibold px-1 rounded">Whats</span>}</span>
                          </p>
                        )}
                        {member.email && (
                          <p className="flex items-center gap-1.5">
                            <Mail className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                            <span className="truncate max-w-[180px]">{member.email}</span>
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        member.status === 'Ativo' 
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400' 
                          : 'bg-slate-100 text-slate-600 dark:bg-dark-100 dark:text-slate-400'
                      }`}>
                        {member.status}
                      </span>
                    </td>
                    {isAdmin && (
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex gap-1">
                          <button
                            onClick={() => handleOpenEditModal(member)}
                            className="p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-850 dark:text-slate-400 dark:hover:bg-dark-100 dark:hover:text-slate-200 rounded-lg transition-colors"
                            title="Editar"
                          >
                            <Edit className="h-4.5 w-4.5 shrink-0" />
                          </button>
                          <button
                            onClick={() => handleDelete(member._id, member.nome)}
                            className="p-1.5 text-red-500 hover:bg-red-50 hover:text-red-750 dark:text-red-400 dark:hover:bg-red-950/20 rounded-lg transition-colors"
                            title="Excluir"
                          >
                            <Trash2 className="h-4.5 w-4.5 shrink-0" />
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

      {/* Create / Edit Modal */}
      {isAdmin && isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          title={editingStaff ? 'Editar Integrante da Equipe' : 'Cadastrar Integrante da Equipe'}
          size="lg"
        >
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Nome Completo *"
                name="nome"
                placeholder="Ex: Amanda Silva"
                error={errors.nome?.message}
                {...register('nome', { required: 'Nome é obrigatório' })}
              />
              <Input
                label="Função Cerimonial *"
                name="funcao"
                type="select"
                placeholder="Selecione a Função"
                options={funcoesOptions}
                error={errors.funcao?.message}
                {...register('funcao', { required: 'Função é obrigatória' })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                label="Telefone"
                name="telefone"
                placeholder="Ex: (11) 97777-7777"
                error={errors.telefone?.message}
                {...register('telefone')}
              />
              <div className="flex flex-col justify-center pt-5">
                <label className="inline-flex items-center gap-2 cursor-pointer mt-1">
                  <input
                    type="checkbox"
                    className="rounded border-slate-300 text-rose-500 focus:ring-rose-450 h-4.5 w-4.5 dark:bg-dark-150 dark:border-dark-50"
                    {...register('whatsapp')}
                  />
                  <span className="text-sm font-semibold text-slate-650 dark:text-slate-350">Este telefone é WhatsApp</span>
                </label>
              </div>
              <Input
                label="E-mail de Acesso *"
                name="email"
                type="email"
                placeholder="equipe@email.com"
                error={errors.email?.message}
                {...register('email', { required: 'E-mail de acesso é obrigatório' })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Status do Integrante *"
                name="status"
                type="select"
                options={statusOptions}
                error={errors.status?.message}
                {...register('status', { required: 'Status é obrigatório' })}
              />
              <Input
                label="Senha de Acesso *"
                name="senha"
                type="text"
                placeholder="Senha para login (Mín. 6 chars)"
                error={errors.senha?.message}
                {...register('senha', { 
                  required: 'Senha é obrigatória para habilitar o acesso',
                  minLength: { value: 6, message: 'Senha deve conter pelo menos 6 caracteres' }
                })}
              />
            </div>

            <Input
              label="Observações / Restrições do Profissional"
              name="observacoes"
              type="textarea"
              placeholder="Ex: Prefere trabalhar no cerimonial de casamentos, possui veículo próprio, indisponível aos domingos..."
              error={errors.observacoes?.message}
              {...register('observacoes')}
            />

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-dark-100">
              <Button variant="outline" onClick={handleCloseModal}>
                Cancelar
              </Button>
              <Button type="submit" loading={saveMutation.isPending}>
                {editingStaff ? 'Salvar Alterações' : 'Cadastrar Membro'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Staff;
