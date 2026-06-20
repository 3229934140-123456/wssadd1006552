import type { ReactNode } from 'react';
import { type LucideIcon, Inbox } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  iconClassName?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const sizeConfig = {
  sm: {
    iconWrap: 'w-14 h-14',
    icon: 'w-7 h-7',
    title: 'text-base',
    desc: 'text-xs',
  },
  md: {
    iconWrap: 'w-20 h-20',
    icon: 'w-10 h-10',
    title: 'text-lg',
    desc: 'text-sm',
  },
  lg: {
    iconWrap: 'w-28 h-28',
    icon: 'w-14 h-14',
    title: 'text-xl',
    desc: 'text-base',
  },
};

export default function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  iconClassName,
  className,
  size = 'md',
}: EmptyStateProps) {
  const cfg = sizeConfig[size];

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center py-10 px-6 w-full',
        className
      )}
    >
      <div
        className={cn(
          'rounded-2xl bg-medical-50 flex items-center justify-center mb-4',
          'border border-medical-100',
          cfg.iconWrap
        )}
      >
        <Icon
          className={cn(
            'text-medical-400',
            cfg.icon,
            iconClassName
          )}
        />
      </div>

      <h3
        className={cn(
          'font-semibold text-medical-800 mb-1.5',
          cfg.title
        )}
      >
        {title}
      </h3>

      {description && (
        <p
          className={cn(
            'text-medical-500 max-w-sm leading-relaxed',
            cfg.desc
          )}
        >
          {description}
        </p>
      )}

      {action && (
        <div className="mt-5 shrink-0">{action}</div>
      )}
    </div>
  );
}
