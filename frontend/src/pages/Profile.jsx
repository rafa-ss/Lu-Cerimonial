import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Mail, Check, AlertCircle } from 'lucide-react';
import api from '../services/api';
import Button from '../components/Button';
import Input from '../components/Input';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { register, handleSubmit, setValue, formState: { errors } } = useForm();

  const [successMsg, setSuccessMsg] = React.useState('');
  const [errorMsg, setErrorMsg] = React.useState('');

  // Fetch Current User Profile from MongoDB
  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const response = await api.get('/users/profile');
      const data = response.data;
      
      // Seed form values
      setValue('nome', data.nome);
      setValue('telefone', data.telefone);
      setValue('empresa', data.empresa);
      
      return data;
    }
  });

  // Update Profile Mutation
  const updateMutation = useMutation({
    mutationFn: async (data) => {
      const response = await api.put('/users/profile', data);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['profile'], data);
      setSuccessMsg('Perfil atualizado com sucesso!');
      setTimeout(() => setSuccessMsg(''), 3000);
    },
    onError: (err) => {
      setErrorMsg(err.response?.data?.message || 'Erro ao atualizar o perfil.');
      setTimeout(() => setErrorMsg(''), 5000);
    }
  });

  const onSubmit = (data) => {
    updateMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Meu Perfil</h2>
        <p className="text-sm text-slate-400 dark:text-slate-500">Gerencie suas credenciais de cerimonialista e informações da sua empresa.</p>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="bg-emerald-50 border-l-4 border-emerald-500 p-3 rounded-lg text-xs font-semibold text-emerald-700 flex items-center gap-1.5 animate-fadeIn">
          <Check className="h-4.5 w-4.5 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="bg-red-50 border-l-4 border-red-500 p-3 rounded-lg text-xs font-semibold text-red-700 flex items-center gap-1.5">
          <AlertCircle className="h-4.5 w-4.5 text-red-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Profile Card */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden dark:bg-dark-200 dark:border-dark-100 transition-colors">
        {/* Banner */}
        <div className="h-24 bg-gradient-to-r from-rose-500 to-rose-600 relative flex items-center px-6">
          <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 w-32 h-32 bg-white/5 rounded-full pointer-events-none" />
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-white flex items-center justify-center font-extrabold text-rose-500 border-2 border-rose-100 text-xl shadow-md dark:bg-dark-50 dark:border-dark-100 dark:text-gold-400">
              {profile?.nome?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="text-white">
              <h3 className="font-bold text-base leading-tight dark:text-gold-400">{profile?.nome}</h3>
              <p className="text-xs text-rose-100 dark:text-slate-400 mt-0.5">{profile?.email}</p>
            </div>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Nome do Cerimonialista *"
              name="nome"
              placeholder="Ex: Amanda Santos"
              error={errors.nome?.message}
              {...register('nome', { required: 'O nome é obrigatório' })}
            />
            <div className="mb-4">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-gold-400/80 mb-1.5">E-mail de Cadastro</label>
              <div className="flex items-center gap-2 px-3 py-2 border border-slate-200 bg-slate-50 text-slate-400 rounded-lg text-sm select-none dark:bg-dark-100 dark:border-dark-50 dark:text-slate-400">
                <Mail className="h-4.5 w-4.5 text-slate-400 dark:text-slate-500" />
                <span>{profile?.email}</span>
              </div>
              <p className="text-[10px] text-slate-400 dark:text-slate-550 mt-1">O e-mail é gerido exclusivamente pelo sistema de autenticação.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Telefone Comercial"
              name="telefone"
              placeholder="Ex: (11) 98888-8888"
              error={errors.telefone?.message}
              {...register('telefone')}
            />
            <Input
              label="Nome do Cerimonial / Empresa"
              name="empresa"
              placeholder="Ex: Amanda Cerimonial e Decorações"
              error={errors.empresa?.message}
              {...register('empresa')}
            />
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-dark-100">
            <Button type="submit" loading={updateMutation.isPending}>
              Salvar Alterações
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;
