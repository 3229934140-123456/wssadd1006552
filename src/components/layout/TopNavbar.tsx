import { useState } from 'react';
import { Stethoscope, Bell, Search, User } from 'lucide-react';
import { useLocation, Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

export default function TopNavbar() {
  const location = useLocation();
  const [searchValue, setSearchValue] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);

  const isCaseList = location.pathname === '/cases';

  const notifications = [
    { id: 1, title: '张伟的病例已完成风险评估', time: '10分钟前', unread: true },
    { id: 2, title: '系统提示：CBCT影像处理完成', time: '1小时前', unread: true },
    { id: 3, title: '王建国的报告需要您审阅', time: '3小时前', unread: false },
  ];
  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <header
      className="h-14 shrink-0 flex items-center px-6 text-white z-50 relative"
      style={{ backgroundColor: '#0F4C5C' }}
    >
      <div className="flex items-center gap-3 w-64 shrink-0">
        <Link to="/cases" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-lg bg-white/15 group-hover:bg-white/25 flex items-center justify-center transition-colors">
            <Stethoscope className="w-5 h-5 text-white" />
          </div>
          <span className="text-[15px] font-semibold tracking-wide whitespace-nowrap">
            种植影像报告工作台
          </span>
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center px-6">
        {isCaseList && (
          <div className="w-full max-w-md relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-medical-800/50" />
            <input
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="搜索患者姓名、病历号..."
              className="w-full h-9 pl-10 pr-4 rounded-lg bg-white/95 backdrop-blur text-sm text-medical-900 placeholder-medical-400 outline-none focus:ring-2 focus:ring-white/60 transition-all shadow-sm"
            />
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 w-64 shrink-0 justify-end">
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowNotifications((v) => !v)}
            className={cn(
              'w-9 h-9 rounded-lg flex items-center justify-center transition-colors relative',
              showNotifications ? 'bg-white/20' : 'hover:bg-white/10'
            )}
            aria-label="消息通知"
          >
            <Bell className="w-[18px] h-[18px] text-white/90" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-danger-500 text-[10px] font-bold text-white flex items-center justify-center shadow-sm">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div
              className="absolute top-12 right-0 w-80 bg-white rounded-xl shadow-card border border-medical-100 overflow-hidden z-50 animate-[slide-up-fade_0.2s_ease-out]"
              onMouseLeave={() => setTimeout(() => setShowNotifications(false), 300)}
            >
              <div className="px-4 py-3 border-b border-medical-100 flex items-center justify-between bg-medical-50/60">
                <span className="font-semibold text-sm text-medical-900">消息通知</span>
                <span className="text-xs text-surgical-600 hover:text-surgical-700 cursor-pointer">全部标为已读</span>
              </div>
              <div className="max-h-72 overflow-y-auto">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={cn(
                      'px-4 py-3 border-b border-medical-50 last:border-none cursor-pointer hover:bg-medical-50 transition-colors',
                      n.unread && 'bg-surgical-50/40'
                    )}
                  >
                    <div className="flex items-start gap-2">
                      {n.unread && <span className="w-2 h-2 rounded-full bg-surgical-500 mt-1.5 shrink-0" />}
                      <div className={cn('flex-1', n.unread ? '' : 'pl-0.5')}>
                        <div className="text-sm text-medical-800 leading-snug">{n.title}</div>
                        <div className="text-xs text-medical-400 mt-1">{n.time}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="px-4 py-2.5 text-center text-xs text-surgical-600 font-medium hover:bg-medical-50 cursor-pointer border-t border-medical-100 transition-colors">
                查看全部消息
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 pl-2 ml-1 border-l border-white/15">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-surgical-400 to-medical-700 flex items-center justify-center shadow-sm ring-2 ring-white/10">
            <User className="w-4 h-4 text-white" />
          </div>
          <div className="leading-tight">
            <div className="text-[13px] font-semibold text-white">李医生</div>
            <div className="text-[11px] text-white/60">主治医师</div>
          </div>
        </div>
      </div>
    </header>
  );
}
