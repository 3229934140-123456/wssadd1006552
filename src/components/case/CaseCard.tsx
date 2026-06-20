import { cn } from '@/lib/utils'
import type { CaseItem } from '@/types'
import ToothDiagram from '@/components/case/ToothDiagram'
import { Clock } from 'lucide-react'

interface CaseCardProps {
  caseItem: CaseItem
  onClick?: () => void
  delay?: number
}

const STATUS_CONFIG = {
  draft: { label: '初诊中', chipClass: 'chip-blue' },
  planning: { label: '会诊中', chipClass: 'chip-amber' },
  completed: { label: '待确认', chipClass: 'chip-green' },
} as const

const GENDER_LABEL = {
  male: '男',
  female: '女',
} as const

function formatRelativeTime(isoString: string): string {
  const now = new Date()
  const date = new Date(isoString)
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffMins < 1) return '刚刚'
  if (diffMins < 60) return `${diffMins}分钟前`
  if (diffHours < 24) return `${diffHours}小时前`
  if (diffDays < 7) return `${diffDays}天前`
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}周前`
  return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
}

export default function CaseCard({ caseItem, onClick, delay = 0 }: CaseCardProps) {
  const { patient, missingTeeth, status, updatedAt } = caseItem
  const firstChar = patient.name.charAt(0)
  const isMale = patient.gender === 'male'
  const statusConfig = STATUS_CONFIG[status]

  const avatarBgClass = isMale
    ? 'bg-gradient-to-br from-medical-400 to-medical-600'
    : 'bg-gradient-to-br from-surgical-400 to-surgical-600'

  return (
    <div
      className={cn('card-hover p-5 animate-stagger-in')}
      onClick={onClick}
      style={{ animationDelay: `${delay}s` }}
    >
      <div className="flex items-start gap-3 mb-4">
        <div className={cn(
          'w-11 h-11 rounded-full flex items-center justify-center text-white font-semibold text-sm shadow-md flex-shrink-0',
          avatarBgClass
        )}>
          {firstChar}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="font-semibold text-medical-900 truncate">{patient.name}</span>
            <span className="text-xs text-medical-500 flex-shrink-0">
              {GENDER_LABEL[patient.gender]} · {patient.age}岁
            </span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] text-medical-400 font-mono truncate">
              病历号: {caseItem.id.slice(-8).toUpperCase()}
            </span>
            {missingTeeth.length > 0 && (
              <span className="chip chip-red text-[10px]">
                缺牙 {missingTeeth.length}颗
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-center py-2 mb-4 bg-medical-50/50 rounded-lg border border-medical-50">
        <ToothDiagram missingTeeth={missingTeeth} size={90} />
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 text-xs text-medical-400">
          <Clock className="w-3.5 h-3.5" />
          <span>{formatRelativeTime(updatedAt)}</span>
        </div>
        <span className={cn(statusConfig.chipClass)}>
          {statusConfig.label}
        </span>
      </div>
    </div>
  )
}
