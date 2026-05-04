import { useState, useEffect, useRef } from 'react';
import { Bell, Check, Package } from 'lucide-react';
import { useNotifications, useUnreadCount, useMarkAsRead, useMarkAllAsRead } from '../../hooks/useNotifications';
import { formatDateTime } from '../../utils/formatDate';
import toast from 'react-hot-toast';

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { data: notifications } = useNotifications();
  const { data: unreadCount = 0 } = useUnreadCount();
  const markAsRead = useMarkAsRead();
  const markAllAsRead = useMarkAllAsRead();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => { if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (notifications && notifications.length > 0) {
      const latest = notifications[0];
      const stored = localStorage.getItem('lastNotificationId');
      if (latest.id.toString() !== stored && latest.status === 'UNREAD') { localStorage.setItem('lastNotificationId', latest.id.toString()); toast(latest.message, { icon: <Package size={16} className="text-violet-600" /> }); }
    }
  }, [notifications]);

  return (
    <div className="relative" ref={dropdownRef}>
      <button onClick={() => setOpen(!open)} className="relative flex h-9 w-9 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-700">
        <Bell size={19} />
        {unreadCount > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-violet-600 px-1 text-[10px] font-bold text-white">{unreadCount > 9 ? '9+' : unreadCount}</span>}
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-1.5 w-80 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-neutral-100 px-4 py-3">
            <h3 className="text-sm font-bold text-neutral-900">Notifications</h3>
            {unreadCount > 0 && <button onClick={() => markAllAsRead.mutate()} className="flex items-center gap-1 text-[11px] font-semibold text-violet-600 hover:text-violet-700"><Check size={12} />Mark all read</button>}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {notifications && notifications.length > 0 ? notifications.map((n) => (
              <div key={n.id} onClick={() => { if (n.status === 'UNREAD') markAsRead.mutate(n.id); }} className={['cursor-pointer border-b border-neutral-50 px-4 py-3 transition-colors', n.status === 'UNREAD' ? 'bg-violet-50/40' : 'bg-white hover:bg-neutral-50'].join(' ')}>
                <div className="mb-0.5 flex items-start justify-between"><p className="text-xs font-bold text-neutral-900">{n.title}</p>{n.status === 'UNREAD' && <div className="mt-1 h-2 w-2 rounded-full bg-violet-600" />}</div>
                <p className="text-xs text-neutral-500">{n.message}</p>
                <p className="mt-1 text-[10px] text-neutral-400">{formatDateTime(n.createdAt)}</p>
              </div>
            )) : <div className="px-4 py-10 text-center"><Bell size={28} className="mx-auto mb-2 text-neutral-200" /><p className="text-sm text-neutral-400">No notifications yet</p></div>}
          </div>
        </div>
      )}
    </div>
  );
}