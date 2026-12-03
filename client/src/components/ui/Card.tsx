import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-[#E4DDD0] bg-white shadow-[0_1px_3px_rgba(15,76,92,0.06)] ${className}`}
    >
      {children}
    </div>
  );
}

interface CardHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function CardHeader({ title, subtitle, action }: CardHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EFEAE0] px-5 py-4">
      <div>
        <h2 className="text-base font-semibold tracking-tight text-[#15282B]">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-[#52676B]">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
