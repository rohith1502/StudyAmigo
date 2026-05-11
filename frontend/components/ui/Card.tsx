import React from 'react';

/**
 * Card component variants
 */
type CardVariant = 'navy' | 'cream' | 'sky' | 'dark';

/**
 * Card component props
 */
interface CardProps {
  variant?: CardVariant;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Variant styles mapping using Tailwind custom tokens
 */
const variantStyles: Record<CardVariant, string> = {
  navy: 'bg-navy text-white',
  cream: 'bg-cream-mid border border-cream-dark text-navy',
  sky: 'bg-sky-pale border border-sky-light text-navy',
  dark: 'bg-black text-cream',
};

/**
 * Card component
 * Border-radius: 14px, padding: 20px
 */
export const Card: React.FC<CardProps> = ({
  variant = 'cream',
  children,
  className = '',
  style,
}) => {
  const baseStyles = `
    rounded-[14px] p-5
    transition-all duration-200
  `;

  return (
    <div className={`${baseStyles} ${variantStyles[variant]} ${className}`} style={style}>
      {children}
    </div>
  );
};
