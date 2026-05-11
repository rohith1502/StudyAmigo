import React from 'react';

/**
 * Badge component variants
 */
type BadgeVariant = 'navy' | 'sky' | 'gold' | 'black' | 'cream';

/**
 * Badge component props
 */
interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

/**
 * Variant styles mapping using Tailwind custom tokens
 */
const variantStyles: Record<BadgeVariant, string> = {
  navy: 'bg-navy text-sky-light',
  sky: 'bg-sky text-white',
  gold: 'bg-gold text-black',
  black: 'bg-black text-cream',
  cream: 'bg-cream-mid border border-cream-dark text-navy',
};

/**
 * Badge component
 * Small pill-shaped indicator
 */
export const Badge: React.FC<BadgeProps> = ({
  variant = 'navy',
  children,
  className = '',
}) => {
  const baseStyles = `
    inline-flex items-center
    font-sora text-[11px] font-semibold uppercase tracking-wide
    px-3 py-1
    rounded-full
  `;

  return (
    <span className={`${baseStyles} ${variantStyles[variant]} ${className}`}>
      {children}
    </span>
  );
};
