import React from 'react';

const Button = ({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  onClick,
  className = '',
  icon: Icon
}) => {
  const baseStyle = 'inline-flex items-center justify-center font-semibold rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm';

  const variants = {
    primary: 'bg-rose-500 text-white hover:bg-rose-600 focus:ring-rose-400 dark:bg-rose-600 dark:hover:bg-rose-700 dark:focus:ring-rose-500',
    secondary: 'bg-slate-100 text-slate-700 hover:bg-slate-200 focus:ring-slate-400 dark:bg-dark-50 dark:text-slate-300 dark:hover:bg-dark-100 dark:focus:ring-dark-50 shadow-none',
    gold: 'bg-gold-400 text-white hover:bg-gold-500 focus:ring-gold-300 dark:bg-gold-500 dark:hover:bg-gold-600 dark:focus:ring-gold-400',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
    outline: 'border border-slate-300 text-slate-700 bg-white hover:bg-slate-50 focus:ring-rose-400 dark:border-dark-100 dark:text-slate-300 dark:bg-dark-200 dark:hover:bg-dark-100 dark:focus:ring-dark-100',
    link: 'text-rose-500 hover:text-rose-600 bg-transparent hover:underline shadow-none focus:ring-0 p-0 dark:text-gold-400 dark:hover:text-gold-300'
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-base'
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {loading && (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      )}
      {!loading && Icon && <Icon className="w-4 h-4 mr-1.5 shrink-0" />}
      {children}
    </button>
  );
};

export default Button;
