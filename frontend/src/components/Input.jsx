import React, { forwardRef } from 'react';

const Input = forwardRef(({
  label,
  name,
  type = 'text',
  placeholder,
  error,
  options = [], // for 'select' type
  className = '',
  rows = 3, // for 'textarea' type
  ...rest
}, ref) => {
  const isTextarea = type === 'textarea';
  const isSelect = type === 'select';

  const inputStyle = `
    w-full px-3 py-2 border rounded-lg shadow-sm text-sm transition-all focus:outline-none focus:ring-1
    ${error 
      ? 'border-red-500 focus:border-red-500 focus:ring-red-500' 
      : 'border-slate-300 focus:border-rose-400 focus:ring-rose-400 dark:border-dark-100 dark:focus:border-gold-400 dark:focus:ring-gold-400'
    }
    bg-white text-slate-800 placeholder-slate-400
    dark:bg-dark-200 dark:text-slate-100 dark:placeholder-slate-500
  `;

  return (
    <div className={`mb-4 ${className}`}>
      {label && (
        <label 
          htmlFor={name} 
          className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-gold-400/80 mb-1.5 transition-colors"
        >
          {label}
        </label>
      )}

      {isTextarea ? (
        <textarea
          id={name}
          name={name}
          placeholder={placeholder}
          rows={rows}
          ref={ref}
          className={inputStyle}
          {...rest}
        />
      ) : isSelect ? (
        <select
          id={name}
          name={name}
          ref={ref}
          className={inputStyle}
          {...rest}
        >
          {placeholder && <option value="" className="dark:bg-dark-200">{placeholder}</option>}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} className="dark:bg-dark-200">
              {opt.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={name}
          name={name}
          type={type}
          placeholder={placeholder}
          ref={ref}
          className={inputStyle}
          {...rest}
        />
      )}

      {error && (
        <p className="mt-1 text-xs text-red-500 font-bold">{error}</p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
