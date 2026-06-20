import { type ReactNode, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  width?: string | number;
  maskClosable?: boolean;
  escClosable?: boolean;
  className?: string;
  bodyClassName?: string;
}

const widthMap: Record<string, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  '3xl': 'max-w-3xl',
  '4xl': 'max-w-4xl',
};

export default function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  width = 'md',
  maskClosable = true,
  escClosable = true,
  className,
  bodyClassName,
}: ModalProps) {
  useEffect(() => {
    if (!open || !escClosable) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, escClosable, onClose]);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const widthClass =
    typeof width === 'number'
      ? undefined
      : widthMap[width] || widthMap.md;

  const widthStyle =
    typeof width === 'number' ? { maxWidth: `${width}px` } : undefined;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center">
          <motion.div
            key="mask"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="absolute inset-0 bg-medical-950/50 backdrop-blur-sm"
            onClick={() => maskClosable && onClose()}
          />

          <motion.div
            key="panel"
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              'relative z-10 w-full mx-4 rounded-2xl bg-white shadow-card border border-medical-100',
              'flex flex-col max-h-[88vh] overflow-hidden',
              widthClass,
              className
            )}
            style={widthStyle}
            onClick={(e) => e.stopPropagation()}
          >
            {title && (
              <div className="flex items-center justify-between px-6 py-4 border-b border-medical-100 shrink-0">
                <div className="text-lg font-semibold text-medical-900 pr-8">
                  {title}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="absolute top-3.5 right-4 w-8 h-8 flex items-center justify-center rounded-lg text-medical-500 hover:text-medical-800 hover:bg-medical-100 transition-colors"
                  aria-label="关闭"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}

            <div
              className={cn(
                'flex-1 overflow-y-auto px-6 py-4',
                bodyClassName
              )}
            >
              {children}
            </div>

            {footer && (
              <div className="px-6 py-4 border-t border-medical-100 bg-medical-50/40 shrink-0 flex items-center justify-end gap-2">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
