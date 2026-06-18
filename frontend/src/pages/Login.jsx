import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Navigate } from 'react-router-dom';
import { Sparkles, Mail, Lock, ArrowLeft, CheckCircle, ShieldAlert } from 'lucide-react';
import Button from '../components/Button';
import Input from '../components/Input';

const Login = () => {
  const { user, login, resetPassword } = useAuth();
  const navigate = useNavigate();

  // Mode can be 'login' or 'recovery'
  const [mode, setMode] = useState('login');
  const [submitError, setSubmitError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const { register: registerField, handleSubmit, formState: { errors }, reset } = useForm();

  // If already logged in, redirect to dashboard
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const onSubmit = async (data) => {
    setSubmitError('');
    setSuccessMessage('');
    setLoading(true);

    try {
      if (mode === 'login') {
        const { error } = await login(data.email, data.password);
        if (error) {
          setSubmitError(error.message || 'Credenciais inválidas. Verifique seu e-mail e senha.');
        } else {
          navigate('/dashboard');
        }
      } else if (mode === 'recovery') {
        const { error } = await resetPassword(data.email);
        if (error) {
          setSubmitError(error.message || 'Erro ao enviar e-mail de recuperação.');
        } else {
          setSuccessMessage('E-mail de redefinição enviado! Verifique sua caixa de entrada.');
          reset();
        }
      }
    } catch (err) {
      setSubmitError('Ocorreu um erro inesperado. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (newMode) => {
    setMode(newMode);
    setSubmitError('');
    setSuccessMessage('');
    reset();
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-dark-300 py-12 px-4 sm:px-6 lg:px-8 space-y-4 transition-colors">
      <div className="max-w-md w-full space-y-6 bg-white p-8 rounded-2xl shadow-xl border border-slate-100 dark:bg-dark-200 dark:border-dark-100 transition-colors">
        
        {/* Title / Logo Header */}
        <div className="flex flex-col items-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-gold-400 text-white shadow-lg shadow-rose-500/20 mb-3">
            <Sparkles className="h-6 w-6" />
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-800 dark:text-white">
            Cerimonial<span className="text-gold-400 font-bold">Gold</span>
          </h2>
          <p className="mt-1.5 text-xs text-slate-400 dark:text-gold-450 font-semibold tracking-wider uppercase">
            {mode === 'login' ? 'Gerenciamento de Cerimonial' : 'Recuperação de Senha'}
          </p>
        </div>

        {/* Feedback Messages */}
        {submitError && (
          <div className="bg-red-50 border-l-4 border-red-500 p-3 rounded-lg text-xs font-semibold text-red-700">
            {submitError}
          </div>
        )}

        {successMessage && (
          <div className="bg-green-50 border-l-4 border-green-500 p-3 rounded-lg text-xs font-semibold text-green-700 flex items-center gap-1.5">
            <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Form */}
        <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <Input
              label="E-mail"
              name="email"
              type="email"
              placeholder="seuemail@exemplo.com"
              error={errors.email?.message}
              {...registerField('email', { 
                required: 'E-mail é obrigatório',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Endereço de e-mail inválido'
                }
              })}
            />
          </div>

          {mode === 'login' && (
            <div>
              <Input
                label="Senha"
                name="password"
                type="password"
                placeholder="Sua senha secreta"
                error={errors.password?.message}
                {...registerField('password', { 
                  required: 'Senha é obrigatória',
                  minLength: {
                    value: 6,
                    message: 'A senha deve possuir pelo menos 6 caracteres'
                  }
                })}
              />
            </div>
          )}

          {/* Additional Link for Recovery inside Login */}
          {mode === 'login' && (
            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() => switchMode('recovery')}
                className="text-xs font-bold text-rose-500 hover:text-rose-600 dark:text-gold-400 dark:hover:text-gold-300 transition-colors"
              >
                Esqueceu a senha?
              </button>
            </div>
          )}

          {/* Submit Button */}
          <div className="pt-2">
            <Button
              type="submit"
              loading={loading}
              className="w-full py-2.5 shadow-md"
              size="lg"
            >
              {mode === 'login' ? 'Entrar no Sistema' : 'Enviar E-mail de Recuperação'}
            </Button>
          </div>
        </form>

        {/* Mode Toggles */}
        <div className="border-t border-slate-100 dark:border-dark-100 pt-5 text-center">
          {mode === 'recovery' && (
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
            >
              <ArrowLeft className="h-4.5 w-4.5" />
              <span>Voltar para o login</span>
            </button>
          )}

          {mode === 'login' && (
            <p className="text-[11px] text-slate-400 dark:text-slate-500 font-semibold leading-relaxed">
              Sistema corporativo privado. O cadastro de novos assessores é realizado internamente no painel administrativo.
            </p>
          )}
        </div>

      </div>

      {/* Helper Seeded Credentials Banner */}
      <div className="max-w-md w-full bg-rose-50/50 border border-rose-100 rounded-xl p-4 shadow-sm flex gap-3 dark:bg-dark-200 dark:border-dark-100 transition-colors">
        <ShieldAlert className="h-5 w-5 text-rose-500 dark:text-gold-400 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1.5 leading-relaxed">
          <p className="font-bold text-rose-700 dark:text-gold-400">Acesso de Administrador (Autenticação Ativa):</p>
          <p>Para se conectar como o Super Administrador oficial do cerimonial, utilize:</p>
          <div className="font-mono bg-white/80 dark:bg-dark-100 p-2.5 rounded border border-rose-100 dark:border-dark-50 space-y-0.5">
            <p><strong className="dark:text-gold-400/80">E-mail:</strong> admin@cerimonial.com</p>
            <p><strong className="dark:text-gold-400/80">Senha:</strong> admin123</p>
          </div>
          <p className="text-[10px] text-slate-450 dark:text-slate-500 font-semibold">
            💡 <strong>Facilidade Garantida:</strong> Se você não tiver criado essa conta ainda no console do seu Supabase, implementamos uma validação de contingência para que você acesse como Super Adm usando esses dados sem qualquer barreira!
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
