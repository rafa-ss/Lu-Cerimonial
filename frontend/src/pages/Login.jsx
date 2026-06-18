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
    <div className="min-h-screen flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden bg-[#FAF6EE] font-sans">
      
      {/* 
        INLINE STYLES FOR PREMIUM WEDDING CEREMONIAL BACKGROUND ANIMATIONS
        Includes slow, velvety transitions, candle twinkle, floating wreaths, and star glows.
      */}
      <style>{`
        @keyframes pulse-warm {
          0% { transform: scale(1); opacity: 0.12; }
          50% { transform: scale(1.1); opacity: 0.22; }
          100% { transform: scale(1); opacity: 0.12; }
        }
        @keyframes float-gentle-left {
          0% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-8px) rotate(2deg); }
          100% { transform: translateY(0px) rotate(0deg); }
        }
        @keyframes float-gentle-right {
          0% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-10px) rotate(-2deg); }
          100% { transform: translateY(0px) rotate(0deg); }
        }
        @keyframes float-stars {
          0% { transform: translate(0px, 0px) scale(0.95); opacity: 0.1; }
          50% { transform: translate(6px, -4px) scale(1.05); opacity: 0.22; }
          100% { transform: translate(0px, 0px) scale(0.95); opacity: 0.1; }
        }
        @keyframes spin-slow {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .anim-pulse-warm {
          animation: pulse-warm 8s ease-in-out infinite;
        }
        .anim-float-left {
          animation: float-gentle-left 6s ease-in-out infinite;
        }
        .anim-float-right {
          animation: float-gentle-right 7s ease-in-out infinite;
        }
        .anim-stars {
          animation: float-stars 5s ease-in-out infinite;
        }
        .anim-spin-slow {
          animation: spin-slow 25s linear infinite;
        }
      `}</style>

      {/* 
        PREMIUM CELEBRATORY WALLPAPER BACKGROUND WITH ANIMATIONS
        Vectors representing Weddings, Birthdays, and Graduations
      */}
      <div className="absolute inset-0 pointer-events-none z-0">
        
        {/* Soft elegant warm candlelight glow that pulses slowly */}
        <div className="absolute top-[20%] left-[25%] w-[60%] h-[60%] rounded-full bg-rose-350 bg-rose-400/10 blur-[130px] anim-pulse-warm" />
        <div className="absolute bottom-[10%] right-[10%] w-[50%] h-[50%] rounded-full bg-gold-400/5 blur-[120px] anim-pulse-warm" style={{ animationDelay: '2s' }} />

        {/* 1. CASAMENTO (Vines & Interlocking Rings) - Animated floating */}
        <div className="absolute top-8 left-8 text-gold-500/10 w-40 h-40 hidden md:block anim-float-left">
          <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1" className="w-full h-full">
            <path d="M10,80 C30,70 40,40 50,15 C52,25 45,35 35,42 C25,50 15,75 10,80 Z" />
            <path d="M50,15 C60,40 70,70 90,80 C85,75 75,50 65,42 C55,35 50,20 50,15z" />
            <circle cx="10" cy="12" r="3.5" strokeWidth="1.5" />
            <circle cx="14" cy="11" r="3.5" strokeWidth="1.5" />
          </svg>
        </div>

        {/* 2. FORMATURAS (Laurel Wreath & Cap) - Animated floating */}
        <div className="absolute top-8 right-8 text-gold-500/10 w-36 h-46 hidden md:block anim-float-right">
          <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.2" className="w-full h-full">
            <path d="M50,85 C25,85 20,45 35,20 C32,28 35,38 42,42" />
            <path d="M50,85 C75,85 80,45 65,20 C68,28 65,38 58,42" />
            <polygon points="50,12 75,22 50,32 25,22" fill="none" strokeWidth="1.5" />
            <path d="M35,26 L35,45 C35,50 65,50 65,45 L65,26" strokeWidth="1.5" />
            <path d="M70,24 L75,38 C75,40 73,42 71,42" />
          </svg>
        </div>

        {/* 3. ANIVERSARIOS (Floating stars & sparkles) - Animated pulsing */}
        <div className="absolute bottom-8 left-8 text-rose-500/10 w-36 h-36 hidden md:block anim-stars">
          <svg viewBox="0 0 100 100" fill="currentColor" className="w-full h-full">
            <path d="M20,30 L22,40 L30,42 L22,44 L20,54 L18,44 L10,42 L18,40 Z" />
            <path d="M60,60 L61,68 L68,69 L61,70 L60,78 L59,70 L52,69 L59,68 Z" />
            <path d="M80,20 L81,25 L86,26 L81,27 L80,32 L79,27 L74,26 L79,25 Z" />
          </svg>
        </div>

        {/* 4. CELEBRATION COMPASS - Slow rotating */}
        <div className="absolute bottom-8 right-8 text-gold-500/10 w-40 h-40 hidden md:block anim-spin-slow">
          <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1" className="w-full h-full">
            <circle cx="50" cy="50" r="25" strokeDasharray="3 3" />
            <path d="M50,10 L50,90 M10,50 L90,50" />
            <polygon points="50,35 55,50 50,65 45,50" />
          </svg>
        </div>

        {/* Subtle decorative gold line frame */}
        <div className="absolute inset-4 border border-gold-400/8 rounded-3xl pointer-events-none" />
        <div className="absolute inset-6 border border-rose-400/6 rounded-[22px] pointer-events-none" />
      </div>

      {/* 
        MAIN LOGIN CARD - Elegant Soft Deep Cocoa & Warm Espresso Blend
        Creates an incredibly soft, romantic, luxury wedding invitation look
      */}
      <div className="max-w-md w-full space-y-6 bg-[#FCFAF5] p-8 rounded-2xl shadow-2xl border-2 border-gold-400/40 relative z-10 transition-transform hover:scale-[1.01] duration-300">
        
        {/* Corner Floral SVG Ornaments */}
        <div className="absolute top-2 left-2 text-gold-500/20 w-8 h-8 pointer-events-none">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
            <path d="M12 2a15 3 0 0 0-3 10c0 4 3 10 3 10s3-6 3-10a15 3 0 0 0-3-10z" />
            <path d="M2 12a15 3 0 0 0 10 3c4 0 10-3 10-3s-6-3-10-3a15 3 0 0 0-10 3z" />
          </svg>
        </div>
        <div className="absolute bottom-2 right-2 text-gold-500/20 w-8 h-8 rotate-180 pointer-events-none">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
            <path d="M12 2a15 3 0 0 0-3 10c0 4 3 10 3 10s3-6 3-10a15 3 0 0 0-3-10z" />
            <path d="M2 12a15 3 0 0 0 10 3c4 0 10-3 10-3s-6-3-10-3a15 3 0 0 0-10 3z" />
          </svg>
        </div>

        <div className="relative z-10 space-y-6">
          {/* Logo Header */}
          <div className="flex flex-col items-center">
            {/* Elegant circular Rose Gold badge */}
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-rose-400 to-gold-300 text-white font-black shadow-md shadow-rose-950/30 mb-3">
              <Sparkles className="h-5.5 w-5.5 text-white animate-pulse" />
            </div>
            
            {/* Elegant Title */}
            <h2 className="text-3xl font-bold tracking-wide text-[#261C1B] text-center" style={{ fontFamily: 'Georgia, serif' }}>
              Lu <span className="text-gold-500 font-medium">Cerimonial</span>
            </h2>
            <div className="w-16 h-0.5 bg-gradient-to-r from-rose-400/50 via-gold-400/60 to-rose-400/50 mt-2.5" />
            <p className="mt-2 text-[10px] text-slate-400 font-bold tracking-widest uppercase">
              {mode === 'login' ? 'Assessoria de Eventos & Cerimoniais' : 'Recuperação de Acesso'}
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
          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">E-mail de Acesso</label>
              <div className="relative">
                <input
                  id="email"
                  type="email"
                  placeholder="seuemail@lucerimonial.com"
                  className="w-full px-3.5 py-2.5 border border-slate-200 bg-white rounded-lg text-sm text-[#261C1B] placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-rose-450 focus:border-rose-450 transition-colors shadow-sm"
                  {...registerField('email', { 
                    required: 'E-mail é obrigatório',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Endereço de e-mail inválido'
                    }
                  })}
                />
                {errors.email && <p className="mt-1 text-xs text-red-500 font-bold">{errors.email.message}</p>}
              </div>
            </div>

            {mode === 'login' && (
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Senha de Acesso</label>
                <div className="relative">
                  <input
                    id="password"
                    type="password"
                    placeholder="Sua senha de acesso"
                    className="w-full px-3.5 py-2.5 border border-slate-200 bg-white rounded-lg text-sm text-[#261C1B] placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-rose-450 focus:border-rose-450 transition-colors shadow-sm"
                    {...registerField('password', { 
                      required: 'Senha é obrigatória',
                      minLength: {
                        value: 6,
                        message: 'A senha deve possuir pelo menos 6 caracteres'
                      }
                    })}
                  />
                  {errors.password && <p className="mt-1 text-xs text-red-500 font-bold">{errors.password.message}</p>}
                </div>
              </div>
            )}

            {/* Forgot Password Link */}
            {mode === 'login' && (
              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => switchMode('recovery')}
                  className="text-xs font-bold text-rose-500 hover:text-rose-600 transition-colors"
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
                className="w-full py-3 shadow-md bg-rose-500 hover:bg-rose-600 text-white font-bold tracking-wide border-0"
                size="lg"
              >
                {mode === 'login' ? 'Entrar no Cerimonial' : 'Recuperar Acesso'}
              </Button>
            </div>
          </form>

          {/* Form Footer */}
          <div className="border-t border-slate-100 pt-5 text-center">
            {mode === 'recovery' && (
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-700 transition-colors"
              >
                <ArrowLeft className="h-4.5 w-4.5" />
                <span>Voltar para o login</span>
              </button>
            )}

            {mode === 'login' && (
              <p className="text-[10px] text-slate-400 font-semibold leading-relaxed">
                Acesso Restrito — Lu Cerimonial. 
                <br />As contas corporativas são gerenciadas pelo administrador.
              </p>
            )}
          </div>
        </div>

      </div>

      
    </div>
  );
};

export default Login;
