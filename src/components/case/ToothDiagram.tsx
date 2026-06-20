import { useMemo } from 'react';
import { cn } from '@/lib/utils';

export interface ToothDiagramProps {
  missingTeeth?: number[];
  size?: number;
  className?: string;
  showLabels?: boolean;
  onToothClick?: (toothNumber: number) => void;
}

const FDI_UPPER = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
const FDI_LOWER = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];

export default function ToothDiagram({
  missingTeeth = [],
  size = 140,
  className,
  showLabels = true,
  onToothClick,
}: ToothDiagramProps) {
  const missingSet = useMemo(
    () => new Set(missingTeeth),
    [missingTeeth]
  );

  const viewBox = '0 0 400 220';
  const toothWidth = 22;
  const toothHeight = 34;
  const rootHeight = 18;
  const gapX = 1;

  const cols = 16;
  const totalWidth = cols * (toothWidth + gapX) - gapX;
  const startX = (400 - totalWidth) / 2;

  const upperY = 32;
  const lowerY = 130;

  const renderTooth = (
    toothNumber: number,
    index: number,
    y: number,
    isUpper: boolean
  ) => {
    const x = startX + index * (toothWidth + gapX);
    const isMissing = missingSet.has(toothNumber);
    const clickable = !!onToothClick;

    return (
      <g
        key={toothNumber}
        onClick={clickable ? () => onToothClick!(toothNumber) : undefined}
        className={cn(clickable && 'cursor-pointer transition-opacity hover:opacity-80')}
      >
        <path
          d={
            isUpper
              ? `
                M ${x + 2} ${y}
                Q ${x + toothWidth / 2} ${y - 4}, ${x + toothWidth - 2} ${y}
                L ${x + toothWidth - 2} ${y + toothHeight - rootHeight}
                L ${x + toothWidth - 5} ${y + toothHeight}
                L ${x + toothWidth / 2 + 2} ${y + toothHeight - 6}
                L ${x + 5} ${y + toothHeight}
                L ${x + 2} ${y + toothHeight - rootHeight}
                Z
              `
              : `
                M ${x + 2} ${y + rootHeight}
                L ${x + 5} ${y}
                L ${x + toothWidth / 2 - 2} ${y + 6}
                L ${x + toothWidth / 2 + 2} ${y + 6}
                L ${x + toothWidth - 5} ${y}
                L ${x + toothWidth - 2} ${y + rootHeight}
                L ${x + toothWidth - 2} ${y + toothHeight}
                Q ${x + toothWidth / 2} ${y + toothHeight + 4}, ${x + 2} ${y + toothHeight}
                Z
              `
          }
          className={cn(
            'transition-all duration-200',
            isMissing
              ? 'fill-danger-100 stroke-danger-500 stroke-[1.5]'
              : 'fill-surgical-50 stroke-surgical-600 stroke-[1.2]'
          )}
        />

        {isMissing && (
          <line
            x1={x + 3}
            y1={y + (isUpper ? 6 : rootHeight + 6)}
            x2={x + toothWidth - 3}
            y2={y + (isUpper ? toothHeight - 6 : toothHeight - 6)}
            stroke="#DC3419"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        )}

        {showLabels && (
          <text
            x={x + toothWidth / 2}
            y={y + (isUpper ? toothHeight + 14 : rootHeight - 6)}
            textAnchor="middle"
            dominantBaseline="middle"
            className={cn(
              'font-medium select-none',
              isMissing ? 'fill-danger-600' : 'fill-medical-600'
            )}
            style={{ fontSize: '9px' }}
          >
            {toothNumber}
          </text>
        )}
      </g>
    );
  };

  return (
    <svg
      viewBox={viewBox}
      width={size}
      height={(size * 220) / 400}
      className={cn('select-none', className)}
    >
      <defs>
        <linearGradient id="upperGum" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F8B4B4" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#F8B4B4" stopOpacity="0.15" />
        </linearGradient>
        <linearGradient id="lowerGum" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F8B4B4" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#F8B4B4" stopOpacity="0.4" />
        </linearGradient>
      </defs>

      <rect
        x={startX - 8}
        y={upperY - 14}
        width={totalWidth + 16}
        height={26}
        rx={10}
        fill="url(#upperGum)"
        stroke="#E57373"
        strokeOpacity="0.35"
        strokeWidth="1"
      />
      <text
        x="200"
        y={upperY - 2}
        textAnchor="middle"
        fill="#C62828"
        fillOpacity="0.55"
        fontSize="9"
        fontWeight="600"
      >
        上颌
      </text>

      <rect
        x={startX - 8}
        y={lowerY + toothHeight - 10}
        width={totalWidth + 16}
        height={26}
        rx={10}
        fill="url(#lowerGum)"
        stroke="#E57373"
        strokeOpacity="0.35"
        strokeWidth="1"
      />
      <text
        x="200"
        y={lowerY + toothHeight + 12}
        textAnchor="middle"
        fill="#C62828"
        fillOpacity="0.55"
        fontSize="9"
        fontWeight="600"
      >
        下颌
      </text>

      {FDI_UPPER.map((num, i) => renderTooth(num, i, upperY, true))}
      {FDI_LOWER.map((num, i) => renderTooth(num, i, lowerY, false))}

      <line
        x1="200"
        y1={upperY - 14}
        x2="200"
        y2={upperY + toothHeight + 20}
        stroke="#9CB2C5"
        strokeOpacity="0.3"
        strokeDasharray="4 3"
        strokeWidth="1"
      />
      <line
        x1="200"
        y1={lowerY - 20}
        x2="200"
        y2={lowerY + toothHeight + 16}
        stroke="#9CB2C5"
        strokeOpacity="0.3"
        strokeDasharray="4 3"
        strokeWidth="1"
      />
    </svg>
  );
}
