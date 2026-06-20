import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCaseStore } from '@/store/useCaseStore'
import { useMarkStore } from '@/store/useMarkStore'
import { useRiskStore } from '@/store/useRiskStore'
import type { Patient } from '@/types'
import { cn } from '@/lib/utils'
import { ArrowLeft, User, Calendar, FileText, Phone, Stethoscope, Heart, ShieldAlert, Sparkles, Check } from 'lucide-react'
import ToothDiagram from '@/components/case/ToothDiagram'
import { genId } from '@/utils/id'

const UPPER_RIGHT = [18, 17, 16, 15, 14, 13, 12, 11]
const UPPER_LEFT = [21, 22, 23, 24, 25, 26, 27, 28]
const LOWER_LEFT = [31, 32, 33, 34, 35, 36, 37, 38]
const LOWER_RIGHT = [48, 47, 46, 45, 44, 43, 42, 41]

interface FormState {
  name: string
  gender: 'male' | 'female'
  age: string
  medicalRecordNo: string
  phone: string
  chiefComplaint: string
  pastMedicalHistory: string
  allergyHistory: string
  missingTeeth: number[]
}

const initialForm: FormState = {
  name: '',
  gender: 'male',
  age: '',
  medicalRecordNo: '',
  phone: '',
  chiefComplaint: '',
  pastMedicalHistory: '',
  allergyHistory: '',
  missingTeeth: [],
}

export default function CaseCreatePage() {
  const navigate = useNavigate()
  const { createCase, setCurrentCase } = useCaseStore()
  const { loadMarks: loadMarksForCase } = useMarkStore()
  const { resetRisks } = useRiskStore()
  const [form, setForm] = useState<FormState>(initialForm)
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})

  const updateField = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const toggleTooth = (toothNum: number) => {
    setForm((prev) => {
      const exists = prev.missingTeeth.includes(toothNum)
      return {
        ...prev,
        missingTeeth: exists
          ? prev.missingTeeth.filter((t) => t !== toothNum)
          : [...prev.missingTeeth, toothNum].sort((a, b) => a - b),
      }
    })
  }

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof FormState, string>> = {}

    if (!form.name.trim()) newErrors.name = '请输入患者姓名'
    if (!form.age.trim()) {
      newErrors.age = '请输入年龄'
    } else if (Number(form.age) <= 0 || Number(form.age) > 120) {
      newErrors.age = '请输入有效年龄'
    }
    if (!form.medicalRecordNo.trim()) newErrors.medicalRecordNo = '请输入病历号'
    if (form.missingTeeth.length === 0) newErrors.missingTeeth = '请至少选择一颗缺牙位置'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    const patient: Patient = {
      id: genId(),
      name: form.name.trim(),
      gender: form.gender,
      age: Number(form.age),
      medicalRecordNo: form.medicalRecordNo.trim(),
      phone: form.phone.trim() || undefined,
      chiefComplaint: form.chiefComplaint.trim(),
      pastMedicalHistory: form.pastMedicalHistory.trim(),
      allergyHistory: form.allergyHistory.trim(),
    }

    const newCase = createCase(patient, form.missingTeeth)
    const newCaseId = newCase.id

    setCurrentCase(newCaseId)
    loadMarksForCase(newCaseId, [])
    resetRisks(newCaseId)

    navigate(`/cases/${newCaseId}`)
  }

  const renderToothButton = (toothNum: number) => {
    const isSelected = form.missingTeeth.includes(toothNum)
    return (
      <button
        key={toothNum}
        type="button"
        onClick={() => toggleTooth(toothNum)}
        className={cn(
          'w-8 h-8 rounded-md text-xs font-medium transition-all duration-150 border',
          isSelected
            ? 'bg-danger-500 text-white border-danger-600 shadow-sm shadow-danger-200 scale-105'
            : 'bg-white text-medical-700 border-medical-200 hover:border-medical-400 hover:bg-medical-50'
        )}
      >
        {isSelected && <Check className="w-3 h-3 mx-auto" />}
        {!isSelected && toothNum}
      </button>
    )
  }

  return (
    <div className="h-full overflow-y-auto bg-medical-50/30">
      <form onSubmit={handleSubmit}>
        <div className="card p-8 max-w-2xl mx-auto my-8 animate-slide-up-fade">
          <div className="flex items-center justify-between mb-7">
            <div>
              <h1 className="text-xl font-bold text-medical-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-surgical-500" />
                新建种植病例
              </h1>
              <p className="text-sm text-medical-500 mt-1">填写患者基础信息与缺牙情况</p>
            </div>
          </div>

          <div className="space-y-6">
            <section>
              <h2 className="text-sm font-semibold text-medical-800 mb-3 flex items-center gap-1.5">
                <User className="w-4 h-4 text-medical-500" />
                患者基本信息
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">患者姓名 <span className="text-danger-500">*</span></label>
                  <input
                    type="text"
                    className={cn('input', errors.name && 'border-danger-400 focus:ring-danger-400')}
                    placeholder="请输入姓名"
                    value={form.name}
                    onChange={(e) => updateField('name', e.target.value)}
                  />
                  {errors.name && <p className="text-xs text-danger-500 mt-1">{errors.name}</p>}
                </div>

                <div>
                  <label className="label">性别 <span className="text-danger-500">*</span></label>
                  <div className="flex gap-3 pt-1">
                    {(['male', 'female'] as const).map((g) => (
                      <label
                        key={g}
                        className={cn(
                          'flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md border cursor-pointer transition-all duration-200',
                          form.gender === g
                            ? 'bg-medical-800 text-white border-medical-800 shadow-sm'
                            : 'bg-white text-medical-700 border-medical-200 hover:border-medical-400'
                        )}
                      >
                        <input
                          type="radio"
                          name="gender"
                          value={g}
                          checked={form.gender === g}
                          onChange={() => updateField('gender', g)}
                          className="sr-only"
                        />
                        {g === 'male' ? '男' : '女'}
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="label flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> 年龄 <span className="text-danger-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    className={cn('input', errors.age && 'border-danger-400 focus:ring-danger-400')}
                    placeholder="岁"
                    value={form.age}
                    onChange={(e) => updateField('age', e.target.value)}
                  />
                  {errors.age && <p className="text-xs text-danger-500 mt-1">{errors.age}</p>}
                </div>

                <div>
                  <label className="label flex items-center gap-1">
                    <FileText className="w-3 h-3" /> 病历号 <span className="text-danger-500">*</span>
                  </label>
                  <input
                    type="text"
                    className={cn('input', errors.medicalRecordNo && 'border-danger-400 focus:ring-danger-400')}
                    placeholder="如：BL20250001"
                    value={form.medicalRecordNo}
                    onChange={(e) => updateField('medicalRecordNo', e.target.value)}
                  />
                  {errors.medicalRecordNo && <p className="text-xs text-danger-500 mt-1">{errors.medicalRecordNo}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="label flex items-center gap-1">
                    <Phone className="w-3 h-3" /> 联系电话（选填）
                  </label>
                  <input
                    type="tel"
                    className="input"
                    placeholder="请输入联系电话"
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                  />
                </div>
              </div>
            </section>

            <div className="divider" />

            <section>
              <h2 className="text-sm font-semibold text-medical-800 mb-3 flex items-center gap-1.5">
                <Stethoscope className="w-4 h-4 text-medical-500" />
                临床问诊
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="label">主诉</label>
                  <textarea
                    className="textarea"
                    rows={2}
                    placeholder="如：右上后牙缺失3个月，要求修复"
                    value={form.chiefComplaint}
                    onChange={(e) => updateField('chiefComplaint', e.target.value)}
                  />
                </div>

                <div>
                  <label className="label flex items-center gap-1">
                    <Heart className="w-3 h-3" /> 既往史
                  </label>
                  <textarea
                    className="textarea"
                    rows={2}
                    placeholder="如：高血压病史5年，口服降压药，血压控制良好"
                    value={form.pastMedicalHistory}
                    onChange={(e) => updateField('pastMedicalHistory', e.target.value)}
                  />
                </div>

                <div>
                  <label className="label flex items-center gap-1">
                    <ShieldAlert className="w-3 h-3" /> 过敏史
                  </label>
                  <textarea
                    className="textarea"
                    rows={2}
                    placeholder="如：青霉素过敏"
                    value={form.allergyHistory}
                    onChange={(e) => updateField('allergyHistory', e.target.value)}
                  />
                </div>
              </div>
            </section>

            <div className="divider" />

            <section>
              <h2 className="text-sm font-semibold text-medical-800 mb-1 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-danger-500" />
                缺牙位置 <span className="text-danger-500">*</span>
              </h2>
              <p className="text-xs text-medical-500 mb-3">点击下方牙位号标记缺失的牙齿，支持多选</p>

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 items-start">
                <div className="lg:col-span-2 order-2 lg:order-1">
                  <div className="card p-4 flex justify-center bg-medical-50/50">
                    <ToothDiagram missingTeeth={form.missingTeeth} size={200} />
                  </div>
                  {errors.missingTeeth && (
                    <p className="text-xs text-danger-500 mt-2 text-center">{errors.missingTeeth}</p>
                  )}
                  <p className="text-xs text-medical-500 mt-3 text-center">
                    已选 <span className="font-semibold text-danger-600">{form.missingTeeth.length}</span> 颗：
                    {form.missingTeeth.length > 0
                      ? form.missingTeeth.join('、')
                      : '未选择'}
                  </p>
                </div>

                <div className="lg:col-span-3 space-y-3 order-1 lg:order-2">
                  <div className="text-xs text-medical-600 font-medium">右上 (UR)</div>
                  <div className="flex gap-1 flex-wrap">{UPPER_RIGHT.map(renderToothButton)}</div>

                  <div className="text-xs text-medical-600 font-medium pt-1">左上 (UL)</div>
                  <div className="flex gap-1 flex-wrap">{UPPER_LEFT.map(renderToothButton)}</div>

                  <div className="border-t border-medical-100 my-2" />

                  <div className="text-xs text-medical-600 font-medium pt-1">左下 (LL)</div>
                  <div className="flex gap-1 flex-wrap">{LOWER_LEFT.map(renderToothButton)}</div>

                  <div className="text-xs text-medical-600 font-medium pt-1">右下 (LR)</div>
                  <div className="flex gap-1 flex-wrap">{LOWER_RIGHT.map(renderToothButton)}</div>
                </div>
              </div>
            </section>
          </div>

          <div className="flex items-center justify-between pt-7 mt-6 border-t border-medical-100">
            <button
              type="button"
              onClick={() => navigate('/cases')}
              className="btn-secondary"
            >
              <ArrowLeft className="w-4 h-4" />
              返回病例列表
            </button>
            <button
              type="submit"
              className="btn-primary"
            >
              <Sparkles className="w-4 h-4" />
              创建病例并开始评估
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
