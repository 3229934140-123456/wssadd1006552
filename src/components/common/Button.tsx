import { type ButtonHTMLAttributes, forwardRef } from 'react';
import { type LucideIcon, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'warning';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: LucideIcon;
  iconClassName?: string;
  loading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-medical-800 text-white hover:bg-medical-700 active:bg-medical-900 shadow-sm hover:shadow focus:ring-medical-400',
  secondary:
    'bg-white text-medical-800 border border-medical-200 hover:bg-medical-50 hover:border-medical-300 shadow-sm focus:ring-medical-300',
  ghost:
    'text-medical-700 hover:bg-medical-100/60 active:bg-medical-100 focus:ring-medical-200',
  danger:
    'bg-danger-600 text-white hover:bg-danger-700 active:bg-danger-800 shadow-sm focus:ring-danger-400',
  warning:
    'bg-warning-500 text-white hover:bg-warning-600 active:bg-warning-700 shadow-sm focus:ring-warning-400',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs rounded-md gap-1.5',
  md: 'h-10 px-4 text-sm rounded-lg gap-2',
  lg: 'h-12 px-6 text-base rounded-lg gap-2.5',
};

const iconSizeClasses: Record<ButtonSize, string> = {
  sm: 'w-3.5 h-3.5',
  md: 'w-4 h-4',
  lg: 'w-5 h-5',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      icon: Icon,
      iconClassName,
      className,
      disabled,
      loading = false,
      children,
      onClick,
      type = 'button',
      ...rest
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        type={type}
        onClick={onClick}
        disabled={isDisabled}
        className={cn(
          'inline-flex items-center justify-center font-medium transition-all duration-200',
          'focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-offset-white',
          'disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed',
          'select-none whitespace-nowrap',
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...rest}
      >
        {loading ? (
          <Loader2
            className={cn(iconSizeClasses[size], 'shrink-0 animate-spin')}
          />
        ) : (
          Icon && (
            <Icon
              className={cn(iconSizeClasses[size], 'shrink-0', iconClassName)}
            />
          )
        )}
        {children && <span className="leading-none">{children}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
