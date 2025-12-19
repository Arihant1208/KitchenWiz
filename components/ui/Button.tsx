import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  isLoading, 
  className = '', 
  disabled,
  ...props 
}) => {
  const baseStyles = "inline-flex items-center justify-center rounded-2xl font-bold tracking-wide transition-all duration-200 active:scale-[0.96] focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 select-none touch-manipulation";
  
  const variants = {
    primary: "bg-emerald-600 text-white shadow-lg shadow-emerald-200/50 hover:bg-emerald-700 active:shadow-sm",
    secondary: "bg-slate-800 text-white shadow-lg shadow-slate-200/50 hover:bg-slate-900 active:shadow-sm",
    outline: "border-2 border-slate-200 text-slate-700 bg-white hover:bg-slate-50 hover:border-slate-300",
    danger: "bg-rose-500 text-white shadow-lg shadow-rose-200/50 hover:bg-rose-600 active:shadow-sm",
    ghost: "bg-transparent text-slate-600 hover:bg-slate-100 active:bg-slate-200",
  };

  const sizes = {
    sm: "px-3 py-2 text-xs",
    md: "px-5 py-3.5 text-sm",
    lg: "px-8 py-4 text-base",
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      ) : null}
      {children}
    </button>
  );
};