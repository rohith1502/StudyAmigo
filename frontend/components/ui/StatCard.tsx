import React from 'react';

/**
 * StatCard component props
 */
interface StatCardProps {
  value: number | string;
  label: string;
  className?: string;
}

/**
 * StatCard component
 * Navy-mid bg, sky-light number (Sora 700 24px),
 * Sky-pale label (11px uppercase tracking)
 */
export const StatCard: React.FC<StatCardProps> = ({
  value,
  label,
  className = '',
}) => {
  return (
    <div className={`bg-navy-mid rounded-[14px] p-5 ${className}`}>
      <div className="font-sora text-[24px] font-bold text-sky-light">
        {value}
      </div>
      <div className="mt-1 font-sora text-[11px] font-semibold text-sky-pale uppercase tracking-wider">
        {label}
      </div>
    </div>
  );
};
