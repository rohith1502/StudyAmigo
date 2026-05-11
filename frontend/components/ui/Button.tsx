import React from 'react';

/**
 * Button component variants
 */
type ButtonVariant = 'primary' | 'accent' | 'outline';

/**
 * Button component props
 */
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  children: React.ReactNode;
}

/**
 * Variant styles mapping using Tailwind custom tokens
 */
const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-navy text-sky-light hover:bg-navy-light',
  accent: 'bg-sky text-white hover:bg-sky-light',
  outline: 'bg-transparent border border-navy text-navy hover:bg-navy/5',
};

/**
 * Button component
 * Font: Sora, 13px, tracking-wide, font-weight 600
 */
export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  children,
  className = '',
  disabled = false,
  ...props
}) => {
  const baseStyles = `
    font-sora text-[13px] font-semibold tracking-wide
    px-5 py-2.5 rounded-lg
    transition-all duration-200 ease-in-out
    focus:outline-none focus:ring-2 focus:ring-sky/30
    disabled:opacity-50 disabled:cursor-not-allowed
  `;

  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};
