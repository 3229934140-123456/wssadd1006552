import { Scan, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CBCTBadgeProps {
  scanName?: string;
  onClick?: () => void;
  className?: string;
}

export default function CBCTBadge({ scanName, onClick, className }: CBCTBadgeProps) {
  const hasScan = !!scanName;

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
        'border',
        hasScan
          ? 'bg-surgical-50 text-surgical-700 border-surgical-200 hover:bg-surgical-100 hover:border-surgical-300'
          : 'bg-warning-50 text-warning-700 border-warning-200 hover:bg-warning-100 hover:border-warning-300',
        className
      )}
    >
      <Scan className="w-4 h-4 shrink-0" />
      <span className="truncate max-w-[180px]">
        {hasScan ? scanName : '请选择CBCT检查'}
      </span>
      <ChevronDown className="w-3.5 h-3.5 shrink-0 opacity-70" />
    </button>
  );
}
