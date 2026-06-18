import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Briefcase, 
  Phone, 
  Mail, 
  Instagram, 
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

const Suppliers = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const isAdmin = user?.role === 'super_admin';

  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm();

  // Fetch Suppliers
  const { data: suppliers = [], isLoading } = useQuery({
    queryKey: ['suppliers', search],
    queryFn: async () => {
      const response = await api.get('/suppliers', { params: { search } });
      return response.data;
    }
  });

  // Create or Update Supplier Mutation
  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (!isAdmin) return;
      if (editingSupplier) {
        const response = await api.put(`/suppliers/${editingSupplier._id}`, data);
        return response.data;
      } else {
        const response = await api.post('/suppliers', data);
        return response.data;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suppliers'] });
      setSuccessMessage(editingSupplier ? 'Fornecedor atualizado com sucesso!' : 'Fornecedor cadastrado com sucesso!');
      setTimeout(() => setSuccessMessage(''), 3000);
      handleCloseModal();
    },
    onError: (err) => {
      setErrorMessage(err.response?.data?.message || 'Ocorreu um erro ao salvar o fornecedor.');
      setTimeout(() => setErrorMessage(''), 5000);
    }
  });

  // Delete Supplier Mutation
  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      if (!isAdmin) return;
      const response = await api.delete(`/suppliers/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suppliers'] });
      setSuccessMessage('Fornecedor excluído com sucesso.');
      setTimeout(() => setSuccessMessage(''), 3000);
    },
    onError: (err) => {
      setErrorMessage(err.response?.data?.message || 'Ocorreu um erro ao excluir o fornecedor.');
      setTimeout(() => setErrorMessage(''), 5000);
    }
  });

  const handleOpenAddModal = () => {
    if (!isAdmin) return;
    setEditingSupplier(null);
    reset();
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (supplier) => {
    if (!isAdmin) return;
    setEditingSupplier(supplier);
    reset();
    setValue('nome', supplier.nome);
    setValue('empresa', supplier.empresa);
    setValue('servico', supplier.servico);
    setValue('telefone', supplier.telefone);
    setValue('whatsapp', supplier.whatsapp);
    setValue('email', supplier.email);
    setValue('instagram', supplier.instagram);
    setValue('observacoes', supplier.observacoes);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingSupplier(null);
    reset();
  };

  const handleDelete = (id, name) => {
    if (!isAdmin) return;
    if (window.confirm(`Tem certeza que deseja excluir o fornecedor "${name}"? Ele será desvinculado de quaisquer eventos associados.`)) {
      deleteMutation.mutate(id);
    }
  };

  const onSubmit = (data) => {
    saveMutation.mutate(data);
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white">Gerenciamento de Fornecedores</h2>
            {isAdmin && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-50 text-rose-500 border border-rose-100 dark:bg-rose-950/20 dark:text-gold-400 dark:border-gold-900/30 uppercase tracking-wider">
                <ShieldCheck className="h-3 w-3" /> Super Adm
              </span>
            )}
          </div>
          <p className="text-sm text-slate-400 dark:text-slate-500 font-medium">Cadastre e organize os parceiros de serviços para seus eventos.</p>
        </div>
        {isAdmin ? (
          <Button 
            variant="primary" 
            onClick={handleOpenAddModal}
            icon={Plus}
            className="shadow-sm shrink-0"
          >
            Novo Fornecedor
          </Button>
        ) : (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm dark:bg-dark-200 dark:border-dark-100 dark:text-gold-400">
            <AlertCircle className="h-4.5 w-4.5 text-amber-600 dark:text-gold-400 shrink-0" />
            <span>Modo Leitor: Apenas o Super Adm pode criar/editar fornecedores</span>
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
          placeholder="Pesquisar fornecedor por nome, empresa ou serviço..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-rose-400 focus:border-rose-450 dark:bg-dark-200 dark:border-dark-100 dark:text-slate-100 dark:placeholder-slate-500 shadow-sm"
        />
      </div>

      {/* Table & List View */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden dark:bg-dark-200 dark:border-dark-100 transition-colors">
        {isLoading ? (
          <div className="flex justify-center items-center h-48">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500" />
          </div>
        ) : suppliers.length === 0 ? (
          <div className="p-12 text-center">
            <Briefcase className="h-10 w-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <p className="text-sm text-slate-400 dark:text-slate-500 font-medium">Nenhum fornecedor encontrado.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-xs font-bold uppercase tracking-wider text-slate-400 dark:bg-dark-100 dark:text-slate-400 dark:border-dark-100">
                  <th className="px-6 py-4">Nome / Empresa</th>
                  <th className="px-6 py-4">Serviço Prestado</th>
                  <th className="px-6 py-4">Contatos</th>
                  <th className="px-6 py-4">Instagram</th>
                  {isAdmin && <th className="px-6 py-4 text-right">Ações</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm dark:divide-dark-100">
                {suppliers.map((supplier) => (
                  <tr key={supplier._id} className="hover:bg-slate-50/30 dark:hover:bg-dark-100/30 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-bold text-slate-800 dark:text-slate-200">{supplier.nome}</p>
                        <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold">{supplier.empresa}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-500 dark:bg-rose-950/20 dark:text-gold-400 border dark:border-gold-900/30">
                        {supplier.servico}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-0.5 text-xs text-slate-600 dark:text-slate-400">
                        {supplier.telefone && (
                          <p className="flex items-center gap-1.5">
                            <Phone className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                            <span>{supplier.telefone} {supplier.whatsapp && <span className="text-[10px] bg-green-50 text-green-700 dark:bg-green-950/20 dark:text-green-400 font-semibold px-1 rounded">Whats</span>}</span>
                          </p>
                        )}
                        {supplier.email && (
                          <p className="flex items-center gap-1.5">
                            <Mail className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                            <span className="truncate max-w-[180px]">{supplier.email}</span>
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-500 font-medium">
                      {supplier.instagram ? (
                        <a 
                          href={`https://instagram.com/${supplier.instagram.replace('@', '')}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 hover:text-rose-500 dark:hover:text-gold-300 transition-colors"
                        >
                          <Instagram className="h-4 w-4 shrink-0" />
                          <span>{supplier.instagram.startsWith('@') ? supplier.instagram : `@${supplier.instagram}`}</span>
                        </a>
                      ) : (
                        <span className="text-slate-350 dark:text-slate-600 italic">-</span>
                      )}
                    </td>
                    {isAdmin && (
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex gap-1">
                          <button
                            onClick={() => handleOpenEditModal(supplier)}
                            className="p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-850 dark:text-slate-400 dark:hover:bg-dark-100 dark:hover:text-slate-200 rounded-lg transition-colors"
                            title="Editar"
                          >
                            <Edit className="h-4.5 w-4.5 shrink-0" />
                          </button>
                          <button
                            onClick={() => handleDelete(supplier._id, supplier.nome)}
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
          title={editingSupplier ? 'Editar Fornecedor' : 'Cadastrar Fornecedor'}
          size="lg"
        >
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Nome do Fornecedor *"
                name="nome"
                placeholder="Ex: Carlos DJ"
                error={errors.nome?.message}
                {...register('nome', { required: 'Nome é obrigatório' })}
              />
              <Input
                label="Empresa *"
                name="empresa"
                placeholder="Ex: Carlos Som e Luz"
                error={errors.empresa?.message}
                {...register('empresa', { required: 'Empresa é obrigatória' })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Serviço Prestado *"
                name="servico"
                placeholder="Ex: DJ, Buffet, Fotografia, Decoração..."
                error={errors.servico?.message}
                {...register('servico', { required: 'Serviço prestado é obrigatório' })}
              />
              <Input
                label="Instagram"
                name="instagram"
                placeholder="Ex: @carlossomeluz"
                error={errors.instagram?.message}
                {...register('instagram')}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                label="Telefone"
                name="telefone"
                placeholder="Ex: (11) 98888-8888"
                error={errors.telefone?.message}
                {...register('telefone')}
              />
              <div className="flex flex-col justify-center pt-5">
                <label className="inline-flex items-center gap-2 cursor-pointer mt-1">
                  <input
                    type="checkbox"
                    className="rounded border-slate-300 text-rose-500 focus:ring-rose-400 h-4.5 w-4.5 dark:bg-dark-150 dark:border-dark-50"
                    {...register('whatsapp')}
                  />
                  <span className="text-sm font-semibold text-slate-650 dark:text-slate-350">Este telefone é WhatsApp</span>
                </label>
              </div>
              <Input
                label="E-mail"
                name="email"
                type="email"
                placeholder="fornecedor@email.com"
                error={errors.email?.message}
                {...register('email')}
              />
            </div>

            <Input
              label="Observações / Notas de Negociação"
              name="observacoes"
              type="textarea"
              placeholder="Ex: Incluso pista de dança e gerador. Pagamento parcelado até a data..."
              error={errors.observacoes?.message}
              {...register('observacoes')}
            />

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-dark-100">
              <Button variant="outline" onClick={handleCloseModal}>
                Cancelar
              </Button>
              <Button type="submit" loading={saveMutation.isPending}>
                {editingSupplier ? 'Salvar Alterações' : 'Cadastrar Fornecedor'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Suppliers;
