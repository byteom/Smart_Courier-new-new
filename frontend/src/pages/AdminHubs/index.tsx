import { useState } from 'react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Sidebar } from '../../components/layout/Sidebar';
import { Spinner } from '../../components/common/Spinner';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Input } from '../../components/common/Input';
import { useAdminHubs, useCreateHub } from '../../hooks/useAdmin';
import { Warehouse, Plus, MapPin } from 'lucide-react';

export default function AdminHubsPage() {
  const { data: hubs, isLoading } = useAdminHubs();
  const createHub = useCreateHub();
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({ hubCode: '', city: '', state: '', country: '', managerName: '' });

  const handleCreate = async () => { await createHub.mutateAsync(form); setIsOpen(false); setForm({ hubCode: '', city: '', state: '', country: '', managerName: '' }); };

  return (
    <div className="flex flex-1">
      <Sidebar />
      <PageWrapper>
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-violet-600">Management</p>
            <h1 className="text-3xl font-extrabold text-neutral-900 font-space tracking-tight">Hubs</h1>
          </div>
          <Button variant="secondary" size="sm" onClick={() => setIsOpen(true)}><Plus size={16} className="mr-1.5" />Add Hub</Button>
        </div>

        {isLoading && <Spinner size={32} />}

        {!isLoading && hubs && (
          <>
            {hubs.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-200 bg-neutral-50/50 py-24 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-neutral-100"><Warehouse size={32} className="text-neutral-300" /></div>
                <p className="text-lg font-bold text-neutral-900 font-space">No hubs found</p>
                <p className="mt-1 text-sm text-neutral-500">Add a hub to get started</p>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {hubs.map((hub) => (
                  <div key={hub.id} className="rounded-2xl border border-neutral-200 bg-white p-5">
                    <div className="mb-4 flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50"><MapPin size={20} className="text-violet-600" /></div>
                      <div>
                        <p className="font-bold text-neutral-900">{hub.hubCode}</p>
                        <p className="text-xs text-neutral-500">{hub.city}, {hub.state}</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="rounded-xl border border-neutral-200 px-4 py-2.5">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Country</p>
                        <p className="text-sm font-medium text-neutral-900">{hub.country}</p>
                      </div>
                      <div className="rounded-xl border border-neutral-200 px-4 py-2.5">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Manager</p>
                        <p className="text-sm font-medium text-neutral-900">{hub.managerName}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Create Hub">
          <div className="space-y-4">
            <Input label="Hub Code" placeholder="e.g. HUB-PUNE-01" value={form.hubCode} onChange={(e) => setForm((f) => ({ ...f, hubCode: e.target.value }))} />
            <Input label="City" placeholder="City" value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} />
            <Input label="State" placeholder="State" value={form.state} onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))} />
            <Input label="Country" placeholder="Country" value={form.country} onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))} />
            <Input label="Manager Name" placeholder="Manager Name" value={form.managerName} onChange={(e) => setForm((f) => ({ ...f, managerName: e.target.value }))} />
            <div className="flex justify-end gap-2 pt-2"><Button variant="ghost" onClick={() => setIsOpen(false)}>Cancel</Button><Button variant="secondary" onClick={handleCreate} isLoading={createHub.isPending}>Create</Button></div>
          </div>
        </Modal>
      </PageWrapper>
    </div>
  );
}