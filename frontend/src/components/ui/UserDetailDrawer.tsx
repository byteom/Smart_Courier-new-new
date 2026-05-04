import { X, Mail, Phone, Shield, Calendar, User } from 'lucide-react';
import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { authApi } from '../../api/auth.api';
import { Spinner } from '../common/Spinner';
import { formatDate } from '../../utils/formatDate';

interface UserDetailDrawerProps { userId: number | null; onClose: () => void; }

export function UserDetailDrawer({ userId, onClose }: UserDetailDrawerProps) {
  const { data: user, isLoading } = useQuery({ queryKey: ['user', userId], queryFn: () => authApi.getUserById(userId!), enabled: !!userId });
  useEffect(() => { const handleEscape = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', handleEscape); return () => window.removeEventListener('keydown', handleEscape); }, [onClose]);
  if (!userId) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-neutral-900/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md bg-white shadow-2xl transition-transform">
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-4"><h2 className="text-lg font-bold text-neutral-900 font-space">User Details</h2><button onClick={onClose} className="rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700"><X size={18} /></button></div>
          <div className="flex-1 overflow-y-auto p-6">
            {isLoading && <div className="flex h-40 items-center justify-center"><Spinner size={32} /></div>}
            {user && (
              <div className="space-y-6">
                <div className="flex flex-col items-center text-center">
                  <div className="mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-violet-50"><User size={36} className="text-violet-500" /></div>
                  <h3 className="text-xl font-bold text-neutral-900 font-space">{user.fullName}</h3>
                  <div className="mt-1.5 flex gap-1.5">{user.roles.map((role) => (<span key={role} className="inline-flex items-center gap-1 rounded-md bg-neutral-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-neutral-600"><Shield size={10} />{role.replace('ROLE_', '')}</span>))}</div>
                </div>
                <div className="space-y-2.5">
                  {[
                    { icon: Mail, label: 'Email', value: user.email },
                    { icon: Phone, label: 'Phone', value: user.phoneNumber || '—' },
                    { icon: Calendar, label: 'Member Since', value: formatDate(user.createdAt) },
                    { icon: Shield, label: 'User ID', value: String(user.id) },
                  ].map(({ icon: Icon, label, value }) => (
                    <div key={label} className="rounded-xl border border-neutral-200 p-4">
                      <div className="mb-1 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-neutral-400"><Icon size={13} />{label}</div>
                      <p className="text-sm font-medium text-neutral-900">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}