import { useNavigate } from 'react-router-dom'
import { Compass, Home } from 'lucide-react'

export default function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <div className="h-full flex items-center justify-center bg-medical-50/30 p-6">
      <div className="text-center animate-slide-up-fade">
        <div className="relative inline-block mb-8">
          <div className="w-36 h-36 rounded-full bg-gradient-to-br from-medical-100 to-surgical-100 flex items-center justify-center">
            <Compass className="w-18 h-18 text-medical-400" strokeWidth={1.2} style={{ width: 72, height: 72 }} />
          </div>
          <div className="absolute -top-2 -right-2 w-14 h-14 rounded-full bg-gradient-to-br from-warning-400 to-warning-500 text-white flex items-center justify-center font-bold text-lg shadow-lg">
            404
          </div>
        </div>

        <h1 className="text-2xl font-bold text-medical-900 mb-2">页面走丢了</h1>
        <p className="text-medical-500 mb-8 max-w-sm mx-auto">
          您访问的页面不存在，可能已被移动或删除。请检查地址是否正确，或返回首页继续浏览。
        </p>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="btn-primary"
          >
            <Home className="w-4 h-4" />
            返回首页
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn-secondary"
          >
            返回上一页
          </button>
        </div>
      </div>
    </div>
  )
}
