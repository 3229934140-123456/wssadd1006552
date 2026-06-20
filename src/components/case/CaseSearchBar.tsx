import { cn } from '@/lib/utils'
import { Search, Plus } from 'lucide-react'

export type FilterStatus = 'all' | 'draft' | 'planning' | 'completed'

interface CaseSearchBarProps {
  onSearch: (keyword: string) => void
  onFilterChange: (status: FilterStatus) => void
  filterStatus: FilterStatus
  onCreateClick: () => void
}

const FILTER_TABS: Array<{ value: FilterStatus; label: string }> = [
  { value: 'all', label: '全部' },
  { value: 'draft', label: '初诊中' },
  { value: 'planning', label: '会诊中' },
  { value: 'completed', label: '待确认' },
]

export default function CaseSearchBar({
  onSearch,
  onFilterChange,
  filterStatus,
  onCreateClick,
}: CaseSearchBarProps) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center gap-4 p-5 bg-white border-b border-medical-100">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 min-w-0">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-medical-400" />
          <input
            type="text"
            placeholder="输入姓名/病历号搜索"
            onChange={(e) => onSearch(e.target.value)}
            className={cn(
              'w-full pl-10 pr-4 py-2 rounded-lg border border-medical-200 bg-medical-50/50',
              'text-sm text-medical-900 placeholder-medical-400',
              'focus:outline-none focus:ring-2 focus:ring-surgical-400 focus:border-transparent',
              'focus:bg-white transition-all duration-200'
            )}
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {FILTER_TABS.map((tab) => {
            const isActive = filterStatus === tab.value
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => onFilterChange(tab.value)}
                className={cn(
                  'px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200',
                  isActive
                    ? 'bg-medical-800 text-white shadow-sm'
                    : 'bg-medical-50 text-medical-600 border border-medical-100 hover:bg-medical-100 hover:text-medical-800'
                )}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={onCreateClick}
        className="btn-primary whitespace-nowrap"
      >
        <Plus className="w-4 h-4" />
        <span>新建病例</span>
      </button>
    </div>
  )
}
