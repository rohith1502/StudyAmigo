import React from 'react';

/**
 * Input component props
 */
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

/**
 * Input component
 * White bg, cream-dark border 1.5px, navy text, DM Sans
 * Focus: sky border
 */
export const Input: React.FC<InputProps> = ({
  label,
  error,
  className = '',
  ...props
}) => {
  const inputStyles = `
    w-full
    bg-white
    border-[1.5px] border-cream-dark
    text-navy
    font-dm text-sm
    px-4 py-3
    rounded-lg
    placeholder:text-cream-dark
    transition-colors duration-200
    focus:outline-none focus:border-sky focus:ring-1 focus:ring-sky/20
    disabled:bg-cream-mid disabled:cursor-not-allowed
  `;

  return (
    <div className="w-full">
      {label && (
        <label className="block font-sora text-xs font-semibold text-navy-light uppercase tracking-wide mb-2">
          {label}
        </label>
      )}
      <input className={`${inputStyles} ${className}`} {...props} />
      {error && (
        <p className="mt-1.5 text-sm text-sky">{error}</p>
      )}
    </div>
  );
};
