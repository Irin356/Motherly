import type { UrgencyLevel } from '@motherly/shared';
import { formatUrgencyLabel } from '../../utils/formatters';

interface BadgeProps {
  variant?: 'teal' | 'sage' | 'ivory' | 'coral' | 'amber' | 'neutral';
  children: string;
}

const VARIANT_CLASSES: Record<NonNullable<BadgeProps['variant']>, string> = {
  teal: 'bg-[#E6F1F3] text-[#0F4C5C] border-[#C5DFE4]',
  sage: 'bg-[#E7F0EC] text-[#2F5D4E] border-[#C6DDD3]',
  ivory: 'bg-[#F4EFE6] text-[#4E4639] border-[#E4DDD0]',
  coral: 'bg-[#FDF0EE] text-[#A83223] border-[#F6C8C1]',
  amber: 'bg-[#FEF6E6] text-[#8F5A0B] border-[#F4DDA9]',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
};

export function Badge({ variant = 'neutral', children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${VARIANT_CLASSES[variant]}`}
    >
      {children}
    </span>
  );
}

export function UrgencyBadge({ urgency }: { urgency: UrgencyLevel }) {
  const variantMap: Record<UrgencyLevel, NonNullable<BadgeProps['variant']>> = {
    emergency_immediate: 'coral',
    urgent_same_day: 'amber',
    human_review_required: 'teal',
    routine_monitoring: 'sage',
  };
  return <Badge variant={variantMap[urgency]}>{formatUrgencyLabel(urgency)}</Badge>;
}
