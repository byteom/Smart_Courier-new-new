import { useState, useMemo } from 'react';
import { Search, Users, User, Shield, Eye } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Sidebar } from '../../components/layout/Sidebar';
import { Spinner } from '../../components/common/Spinner';
import { Pagination } from '../../components/common/Pagination';
import { UserDetailDrawer } from '../../components/ui/UserDetailDrawer';
import { useAdminUsers } from '../../hooks/useAdmin';
import { formatDate } from '../../utils/formatDate';

const PAGE_SIZE = 10;

export default function AdminUsersPage() {
  const { data: users, isLoading } = useAdminUsers();
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const filtered = useMemo(() => {
    if (!users) return [];
    if (!search) return users;
    const q = search.toLowerCase();
    return users.filter((u) => u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || (u.phoneNumber && u.phoneNumber.includes(q)));
  }, [users, search]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div className="flex flex-1">
      <Sidebar />
      <PageWrapper>
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-violet-600">Management</p>
            <h1 className="text-3xl font-extrabold text-neutral-900 font-space tracking-tight">Users</h1>
          </div>
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input type="text" placeholder="Search name, email, or phone..." value={search} onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }} className="h-10 w-72 rounded-xl border border-neutral-200 bg-white pl-10 pr-4 text-sm text-neutral-900 placeholder-neutral-400 outline-none transition-all focus:border-violet-400 focus:ring-2 focus:ring-violet-50" />
          </div>
        </div>

        {isLoading && <Spinner size={32} />}

        {!isLoading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-200 bg-neutral-50/50 py-24 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-neutral-100"><Users size={32} className="text-neutral-300" /></div>
            <p className="text-lg font-bold text-neutral-900 font-space">No users found</p>
            <p className="mt-1 text-sm text-neutral-500">Try adjusting your search</p>
          </div>
        )}

        {!isLoading && filtered.length > 0 && (
          <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-100 bg-neutral-50">
                <tr>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-widest text-neutral-400">Name</th>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-widest text-neutral-400">Email</th>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-widest text-neutral-400">Phone</th>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-widest text-neutral-400">Roles</th>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-widest text-neutral-400">Joined</th>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-widest text-neutral-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((u) => (
                  <tr key={u.id} className="border-t border-neutral-50 transition-colors hover:bg-neutral-50/60">
                    <td className="px-5 py-3.5 font-semibold text-neutral-900">{u.fullName}</td>
                    <td className="px-5 py-3.5 text-neutral-600">{u.email}</td>
                    <td className="px-5 py-3.5 text-neutral-600">{u.phoneNumber || '--'}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex gap-1">
                        {u.roles.map((r) => (<span key={r} className="inline-flex items-center gap-1 rounded-md bg-neutral-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-neutral-600">{r.includes('ADMIN') ? <Shield size={10} /> : <User size={10} />}{r.replace('ROLE_', '')}</span>))}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-neutral-500">{formatDate(u.createdAt)}</td>
                    <td className="px-5 py-3.5">
                      <button onClick={() => setSelectedUserId(u.id)} className="inline-flex items-center gap-1.5 rounded-md bg-neutral-900 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-neutral-800"><Eye size={12} />View</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
          </div>
        )}
      </PageWrapper>
      <UserDetailDrawer userId={selectedUserId} onClose={() => setSelectedUserId(null)} />
    </div>
  );
}