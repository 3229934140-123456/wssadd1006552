import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCaseStore } from '@/store/useCaseStore'
import { useMarkStore } from '@/store/useMarkStore'
import { useRiskStore } from '@/store/useRiskStore'
import CaseSearchBar, { type FilterStatus } from '@/components/case/CaseSearchBar'
import CaseCard from '@/components/case/CaseCard'
import EmptyState from '@/components/common/EmptyState'
import { FileX, Plus } from 'lucide-react'

export default function CaseListPage() {
  const navigate = useNavigate()
  const { cases, setCurrentCase, getCase } = useCaseStore()
  const { getMarks } = useMarkStore()
  const { getRisks } = useRiskStore()

  const [searchKeyword, setSearchKeyword] = useState('')
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all')

  const filteredCases = useMemo(() => {
    let result = cases

    if (filterStatus !== 'all') {
      result = result.filter((c) => c.status === filterStatus)
    }

    if (searchKeyword.trim()) {
      const keyword = searchKeyword.trim().toLowerCase()
      result = result.filter(
        (c) =>
          c.patient.name.toLowerCase().includes(keyword) ||
          c.id.toLowerCase().includes(keyword)
      )
    }

    return result
  }, [cases, filterStatus, searchKeyword])

  const handleCardClick = (caseId: string) => {
    const caseItem = getCase(caseId)
    if (!caseItem) return

    setCurrentCase(caseId)
    getMarks(caseId)
    getRisks(caseId)
    navigate(`/cases/${caseId}`)
  }

  const handleCreateClick = () => {
    navigate('/cases/new')
  }

  return (
    <div className="h-full flex flex-col bg-medical-50/30 overflow-hidden">
      <CaseSearchBar
        onSearch={setSearchKeyword}
        onFilterChange={setFilterStatus}
        filterStatus={filterStatus}
        onCreateClick={handleCreateClick}
      />

      <div className="flex-1 overflow-y-auto">
        {filteredCases.length === 0 ? (
          <EmptyState
            icon={FileX}
            title="暂无病例"
            description="点击右上角新建您的第一个种植病例"
            action={
              <button
                type="button"
                onClick={handleCreateClick}
                className="btn-primary"
              >
                <Plus className="w-4 h-4" />
                <span>新建病例</span>
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 p-6">
            {filteredCases.map((caseItem, index) => (
              <CaseCard
                key={caseItem.id}
                caseItem={caseItem}
                onClick={() => handleCardClick(caseItem.id)}
                delay={index * 0.05}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
